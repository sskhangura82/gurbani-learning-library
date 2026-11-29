/* Read-only preview metadata. A library signature is not an SGPC signature. */
import fs from "node:fs/promises";
import {constants} from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {webcrypto} from "node:crypto";
import {amritsarDate,validDate} from "../../hukamnama/core.mjs";
import {decodeEvent,decodeSource} from "../../hukamnama/delivery.mjs";

if(!globalThis.crypto)globalThis.crypto=webcrypto;

const EVENT_NAME=/^\d{4}-\d{2}-\d{2}\.json$/;
const SOURCE_NAME=/^[a-f0-9]{64}\.json$/;
const EVENT_LIMIT=524288,SOURCE_LIMIT=1048576;
const exactBuffer=bytes=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);

function insist(condition,message){
  if(!condition){const error=new Error(message);error.code="PREVIEW_HUKAMNAMA_REFUSED";throw error;}
}

async function directory(file){
  const stat=await fs.lstat(file);
  insist(stat.isDirectory()&&!stat.isSymbolicLink(),"Expected a regular Hukamnama directory.");
}

async function inventory(file,pattern){
  await directory(file);
  const entries=await fs.readdir(file,{withFileTypes:true});
  for(const entry of entries){
    insist(entry.isFile()&&pattern.test(entry.name),"Unexpected or ambiguous staged Hukamnama file.");
  }
  return entries.map(entry=>entry.name).sort();
}

async function readBounded(file,limit){
  // The inventory rejects links; O_NOFOLLOW also guards the final file when opened.
  const handle=await fs.open(file,constants.O_RDONLY|constants.O_NOFOLLOW);
  try{
    const stat=await handle.stat();
    insist(stat.isFile()&&stat.size>0&&stat.size<=limit,"Expected a bounded regular Hukamnama file.");
    const bytes=await handle.readFile();
    insist(bytes.length===stat.size,"A staged Hukamnama file changed while it was read.");
    return exactBuffer(bytes);
  }finally{await handle.close();}
}

/**
 * Validate the complete staged set before choosing a date. No network, signing
 * key, browser cache, or today's-reading substitution is involved. Test callers
 * may inject an in-memory verification key and clock; the CLI cannot override
 * the pinned public key or real clock.
 */
export async function latestVerifiedHukamnama({sourceRoot,now=new Date(),publicKey,keyId}={}){
  insist(typeof sourceRoot==="string"&&sourceRoot.length>0,"A source checkout is required.");
  const instant=new Date(typeof now==="function"?now():now);
  insist(Number.isFinite(+instant),"The Amritsar date could not be checked.");
  const todayInAmritsar=amritsarDate(instant);
  const root=await fs.realpath(sourceRoot),daily=path.join(root,"hukamnama");
  await directory(daily);
  const eventDirectory=path.join(daily,"events"),sourceDirectory=path.join(daily,"sources");
  const eventNames=await inventory(eventDirectory,EVENT_NAME);
  const sourceNames=new Set(await inventory(sourceDirectory,SOURCE_NAME));
  const usedSources=new Set(),dates=[];

  for(const name of eventNames){
    const date=name.slice(0,-5);
    insist(validDate(date),"A staged Hukamnama filename is not a calendar date.");
    // decodeEvent rejects future Amritsar dates as well as unauthenticated or
    // mismatched records. Never silently skip a broken newer staged record.
    const event=await decodeEvent(await readBounded(path.join(eventDirectory,name),EVENT_LIMIT),date,{now:instant,publicKey,keyId});
    insist(date<=todayInAmritsar,"A staged Hukamnama date has not arrived in Amritsar.");
    const sourceName=event.source.textSha256+".json";
    insist(sourceNames.has(sourceName),"The authenticated Hukamnama source is missing.");
    // decodeEvent has already restricted source.path to this exact hash name.
    await decodeSource(await readBounded(path.join(sourceDirectory,sourceName),SOURCE_LIMIT),event);
    usedSources.add(sourceName);
    dates.push(date);
  }
  insist(usedSources.size===sourceNames.size,"An unreferenced staged Hukamnama source cannot be verified.");

  const latest=dates.at(-1)??null;
  const displayLabel=latest===null?null:new Intl.DateTimeFormat("en-GB",{
    timeZone:"UTC",day:"numeric",month:"long",year:"numeric",calendar:"gregory",numberingSystem:"latn"
  }).format(new Date(latest+"T12:00:00Z"));
  return {schema:"glp.preview-latest-hukamnama.v1",todayInAmritsar,latest,displayLabel,dates};
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{
    const args=process.argv.slice(2);
    insist(args.length===2&&args[0]==="--source"&&args[1]&&!args[1].startsWith("--"),"Usage: node tools/preview/latest-hukamnama.mjs --source <source-checkout>");
    const result=await latestVerifiedHukamnama({sourceRoot:args[1]});
    process.stdout.write(JSON.stringify(result)+"\n");
  }catch(error){
    process.stderr.write("Latest verified Hukamnama refused: "+error.message+"\n");
    process.exitCode=1;
  }
}
