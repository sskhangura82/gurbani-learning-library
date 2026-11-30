/* Synthetic fixtures only: never mutate a published source or use its signing key. */
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {execFileSync,spawnSync} from "node:child_process";
import {webcrypto,createHash} from "node:crypto";
import {latestVerifiedHukamnama} from "../tools/preview/latest-hukamnama.mjs";

if(!globalThis.crypto)globalThis.crypto=webcrypto;
const now=new Date("2026-11-28T18:31:00.000Z"); // 29 November in Amritsar.
const digest=value=>createHash("sha256").update(value).digest("hex");
const bytes=value=>Buffer.from(JSON.stringify(value));
const keys=await crypto.subtle.generateKey({name:"ECDSA",namedCurve:"P-256"},true,["sign","verify"]);
const publicKey=await crypto.subtle.exportKey("jwk",keys.publicKey),keyId="synthetic-preview-latest-key";
const verify={now,publicKey,keyId};

// Same repeated-line, cross-Ang fixture shape as hukamnama-delivery.mjs.
const original=["ਗੂਜਰੀ ਮਹਲਾ ੧ ॥","ਸਾਸਿ ਸਾਸਿ ਸਿਮਰਹੁ ਗੋਬਿੰਦ ॥","ਸਾਸਿ ਸਾਸਿ ਸਿਮਰਹੁ ਗੋਬਿੰਦ ॥"];
const textSha256=digest(original.join(" ")),id="sggs.text."+textSha256;
const repeats=new Map();
const source={schema:"glp.hukamnama.source.v1",id,edition:"opengranth-34d2a7c",textSha256,angStart:504,angEnd:505,
  occurrences:original.map((text,index)=>{
    const sha256=digest(text),count=(repeats.get(sha256)||0)+1;repeats.set(sha256,count);
    return {id:id+".line."+sha256+"."+count,text,sha256,kind:index===0?"heading":index===1?"rahao":"verse",ang:index<2?504:505};
  }),
  provenance:{repository:"opengranth/open-granth",commit:"34d2a7cab032c8ea24d21ff20f64653bd03766f4",
    pages:[504,505].map(ang=>({ang,url:"https://raw.githubusercontent.com/opengranth/open-granth/34d2a7cab032c8ea24d21ff20f64653bd03766f4/corpus/ang-"+String(ang).padStart(4,"0")+".md",sha256:digest("synthetic page "+ang)})),
    comparison:"COMPLETE_ORDERED_TEXT_EQUALITY",
    comparisonScope:"Unique full ordered sequence among entries beginning at the official starting Ang; adjacent pages establish continuation and boundaries. Global corpus uniqueness is not asserted.",
    precedingSha256:digest("synthetic previous"),followingSha256:digest("synthetic following")}
};

function event(date,sourceBytes=bytes(source)){
  return {schema:"glp.hukamnama.event.v1",id:"harmandir-morning."+date,date,timezone:"Asia/Kolkata",venue:"sri-harmandir-sahib",ritual:"morning-mukhwak",
    sourceUrl:"https://hs.sgpc.net/",archiveUrl:"https://hs.sgpc.net/archiveView.php",officialPublishedDate:date,officialDisplayedTime:null,
    checkedAtUtc:"2026-11-26T07:00:00.000Z",officialOriginalSha256:textSha256,officialReceiptSha256:digest("synthetic original-only receipt"),
    source:{id,edition:source.edition,textSha256,sha256:digest(sourceBytes),path:"./sources/"+textSha256+".json"},
    verification:"COMPLETE_ORDERED_TEXT_EQUALITY",status:"DIGITAL_TEXT_VERIFIED_PREVIEW",publicationApproved:false,revision:1,lessons:{simple:null,detailed:null,learning:null}};
}

async function signed(value){
  const payload=bytes(value),signature=await crypto.subtle.sign({name:"ECDSA",hash:"SHA-256"},keys.privateKey,payload);
  return bytes({schema:"glp.hukamnama.envelope.v1",keyId,payload:payload.toString("base64"),signature:Buffer.from(signature).toString("base64")});
}

async function fixture(dates,run){
  const root=await fs.mkdtemp(path.join(os.tmpdir(),"glp-preview-latest-"));
  const events=path.join(root,"hukamnama","events"),sources=path.join(root,"hukamnama","sources");
  try{
    await fs.mkdir(events,{recursive:true});await fs.mkdir(sources);
    if(dates.length)await fs.writeFile(path.join(sources,textSha256+".json"),bytes(source));
    for(const date of dates)await fs.writeFile(path.join(events,date+".json"),await signed(event(date)));
    await run({root,events,sources,read:extra=>latestVerifiedHukamnama({sourceRoot:root,...verify,...extra})});
  }finally{await fs.rm(root,{recursive:true,force:true});}
}

let passed=0,failed=0;
async function check(name,run){
  try{await run();passed++;console.log("PASS "+name);}
  catch(error){failed++;console.error("FAIL "+name+"\n"+error.stack);}
}

await check("latest is the greatest fully verified date, honestly labelled in Amritsar",()=>fixture(["2026-11-27","2026-11-29","2026-11-26"],async({read})=>{
  assert.deepEqual(await read(),{schema:"glp.preview-latest-hukamnama.v1",todayInAmritsar:"2026-11-29",latest:"2026-11-29",displayLabel:"29 November 2026",dates:["2026-11-26","2026-11-27","2026-11-29"]});
}));

await check("historical latest stays explicitly historical while today has no record",()=>fixture(["2026-11-27"],async({read})=>{
  const result=await read();assert.equal(result.todayInAmritsar,"2026-11-29");assert.equal(result.latest,"2026-11-27");assert.equal(result.displayLabel,"27 November 2026");
}));

await check("future staging fails closed across Amritsar midnight, with no older fallback",()=>fixture(["2026-11-27","2026-11-29"],async({read})=>{
  await assert.rejects(()=>read({now:new Date("2026-11-28T18:29:59.999Z")}),error=>error.code==="FUTURE_DATE");
  assert.equal((await read({now:new Date("2026-11-28T18:30:00.000Z")})).latest,"2026-11-29");
}));

await check("tampered newer signature refuses the whole result instead of choosing an older record",()=>fixture(["2026-11-26","2026-11-27"],async({events,read})=>{
  const file=path.join(events,"2026-11-27.json"),envelope=JSON.parse(await fs.readFile(file,"utf8"));
  const signature=Buffer.from(envelope.signature,"base64");signature[0]^=1;envelope.signature=signature.toString("base64");await fs.writeFile(file,bytes(envelope));
  await assert.rejects(read,/signature/);
}));

await check("a signed event renamed to another date is refused",()=>fixture(["2026-11-27"],async({events,read})=>{
  await fs.rename(path.join(events,"2026-11-27.json"),path.join(events,"2026-11-28.json"));await assert.rejects(read,/date does not match/);
}));

await check("source-byte tampering refuses a valid signed event",()=>fixture(["2026-11-27"],async({sources,read})=>{
  await fs.appendFile(path.join(sources,textSha256+".json")," ");await assert.rejects(read,/source bytes/);
}));

await check("even a resealed source requires the complete continuation and witnesses",()=>fixture(["2026-11-27"],async({events,sources,read})=>{
  const truncated=structuredClone(source);truncated.occurrences.pop();const changed=bytes(truncated);
  await fs.writeFile(path.join(sources,textSha256+".json"),changed);
  await fs.writeFile(path.join(events,"2026-11-27.json"),await signed(event("2026-11-27",changed)));
  await assert.rejects(read,/boundaries|complete/);
}));

await check("missing source and orphan source are refused",async()=>{
  await fixture(["2026-11-27"],async({sources,read})=>{await fs.rm(path.join(sources,textSha256+".json"));await assert.rejects(read,/source is missing/);});
  await fixture(["2026-11-27"],async({sources,read})=>{await fs.writeFile(path.join(sources,"a".repeat(64)+".json"),bytes(source));await assert.rejects(read,/unreferenced/);});
});

await check("invalid calendar dates and ambiguous alternate filenames are refused",async()=>{
  // A different valid sibling prevents .JSON from aliasing an existing .json
  // entry on case-insensitive filesystems. Every malformed name must actually
  // exist as written; none of the rejection cases is skipped.
  for(const name of ["2026-02-30.json","2026-11-27-copy.json","2026-11-27.JSON","2026-11-27.payload.json"]){
    await fixture(["2026-11-26"],async({events,read})=>{
      await fs.writeFile(path.join(events,name),await signed(event("2026-11-27")));
      assert.deepEqual((await fs.readdir(events)).sort(),["2026-11-26.json",name].sort(),name+" fixture has its exact malformed entry");
      await assert.rejects(read,/calendar date|ambiguous/,name);
    });
  }
});

await check("symlinked event, source and directories cannot supply a staged record",async()=>{
  for(const kind of ["event","source","directory"]){
    await fixture(["2026-11-27"],async({root,events,sources,read})=>{
      const target=kind==="event"?path.join(events,"2026-11-27.json"):kind==="source"?path.join(sources,textSha256+".json"):sources;
      const outside=path.join(root,"outside-"+kind);await fs.rename(target,outside);await fs.symlink(outside,target,kind==="directory"?"dir":"file");
      await assert.rejects(read,/ambiguous|regular Hukamnama directory/);
    });
  }
});

await check("empty sets are explicit and do not synthesize today's reading",()=>fixture([],async({read})=>{
  assert.deepEqual(await read(),{schema:"glp.preview-latest-hukamnama.v1",todayInAmritsar:"2026-11-29",latest:null,displayLabel:null,dates:[]});
  await assert.rejects(()=>read({now:"invalid"}),/date could not be checked/);
}));

await check("verification has no network access and captures its clock once",()=>fixture(["2026-11-27"],async({read})=>{
  const previousFetch=globalThis.fetch;let calls=0,clockReads=0;
  globalThis.fetch=async()=>{calls++;throw Error("Unexpected network request");};
  try{assert.equal((await read({now:()=>{clockReads++;return now;}})).latest,"2026-11-27");assert.equal(calls,0);assert.equal(clockReads,1);}
  finally{globalThis.fetch=previousFetch;}
}));

await check("CLI emits only pinned-key JSON and offers no date or key bypass",async()=>{
  const cli=fileURLToPath(new URL("../tools/preview/latest-hukamnama.mjs",import.meta.url));
  await fixture([],async({root})=>{
    const result=JSON.parse(execFileSync(process.execPath,[cli,"--source",root],{encoding:"utf8"}));assert.equal(result.schema,"glp.preview-latest-hukamnama.v1");assert.deepEqual(result.dates,[]);
    for(const extra of [["--now","2026-11-29"],["--key-id",keyId]]){
      const rejected=spawnSync(process.execPath,[cli,"--source",root,...extra],{encoding:"utf8"});assert.equal(rejected.status,1);assert.equal(rejected.stdout,"");assert.match(rejected.stderr,/Usage:/);
    }
  });
  await fixture(["2026-11-27"],async({root})=>{
    const rejected=spawnSync(process.execPath,[cli,"--source",root],{encoding:"utf8"});assert.equal(rejected.status,1);assert.equal(rejected.stdout,"");assert.match(rejected.stderr,/envelope is not recognized/);
  });
});

console.log(`Preview latest Hukamnama: ${passed} passed, ${failed} failed.`);
if(failed)process.exitCode=1;
