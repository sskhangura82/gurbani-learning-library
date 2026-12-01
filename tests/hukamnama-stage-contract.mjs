/* Focused builder regression checks, not an independent-review verdict.
   Initial read-only probe PID7117 accepted six malformed variants through the
   old signer: contradictory observation date, an unknown observation-original
   field, witness count 999, contradictory witness boundary digest, missing
   policy pins, and an unknown payload field. Only synthetic marker strings and
   an ephemeral in-memory key were used; no artifact was written or published. */
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import {createHash} from "node:crypto";
import {validateStage,EXACT_COMPARISON,MARK_SPACING_COMPARISON,MARK_SPACING_NORMALIZATION,markSpacingKey} from "../tools/hukamnama-stage-contract.mjs";
const directory=new URL("../evidence/daily-hukamnama/capture-2026-11-27/",import.meta.url);
const manifest=JSON.parse(await fs.readFile(new URL("manifest.json",directory),"utf8"));
const [payload,source,receipt]=await Promise.all(["payload","source","receipt"].map(async kind=>JSON.parse(await fs.readFile(new URL(manifest[kind].path,directory),"utf8"))));
const fixture={payload,source,receipt},copy=()=>structuredClone(fixture);
let passed=0,failed=0;
function check(name,run){try{run();passed++;console.log("PASS "+name);}catch(error){failed++;console.error("FAIL "+name+"\n"+error.stack);}}
function rejects(mutate,pattern){const changed=copy();mutate(changed);assert.throws(()=>validateStage(changed),pattern);}
check("unchanged original-only 27 November capture passes the parsed-stage contract",()=>{
 assert.equal(validateStage(fixture),true);
});
check("unknown content fields refuse at every event/source/receipt nesting boundary",()=>{
 const paths=[
  x=>x.payload,x=>x.payload.source,x=>x.payload.lessons,
  x=>x.source,x=>x.source.occurrences[0],x=>x.source.provenance,x=>x.source.provenance.pages[0],
  x=>x.receipt,x=>x.receipt.original,x=>x.receipt.observations[0],x=>x.receipt.observations[0].original,
  x=>x.receipt.observations[1],x=>x.receipt.observations[1].original,x=>x.receipt.observations[0].transport,
  x=>x.receipt.witness,x=>x.receipt.witness.provenance,x=>x.receipt.policyPins[0]
 ];
 for(const target of paths)rejects(x=>target(x).translation="SYNTHETIC_UNAPPROVED_FIELD",/unapproved|Explanation|explanatory|provenance|transport/i);
});
check("contradictory observation date refuses even when the top-level date stays valid",()=>{
 rejects(x=>x.receipt.observations[0].original.date="2026-11-26",/date/);
 rejects(x=>x.receipt.observations[1].requestedDate="2026-11-26",/date/);
});
check("every captured original field must agree across observations",()=>{
 for(const index of [0,1])for(const field of ["gheading1","gheading2","ghukamnama","gfooter1"])rejects(x=>{const original=x.receipt.observations[index].original;original[field]=original[field]?original[field]+" ਕਲਪਿਤ":"ਕਲਪਿਤ";},/differs/);
 rejects(x=>x.receipt.observations[0].original.hukamnama_time="06:00:00",/time/);
});
check("receipt official Ang, Ang footer, publication time and source span agree",()=>{
 rejects(x=>x.receipt.original.ang="718",/Ang/);
 rejects(x=>x.receipt.original.gfooter2="(ਅੰਗ: ੭੧੮)",/Ang/);
 rejects(x=>x.receipt.original.hukamnama_time="06:00:00",/time/);
 rejects(x=>x.payload.officialDisplayedTime="99:00:00",/metadata/);
});
check("observation sources, methods, clocks and complete required observation set are checked",()=>{
 rejects(x=>x.receipt.observations[0].url="https://other.example/",/source/);
 rejects(x=>x.receipt.observations[1].method="GET",/method/);
 rejects(x=>x.receipt.observations[1].retrievedAtUtc="2026-02-30T00:00:00Z",/time/);
 rejects(x=>x.receipt.checkedAtUtc=x.payload.checkedAtUtc="2026-11-27T00:00:00Z",/latest/);
 rejects(x=>x.receipt.observations.pop(),/sources/);
 rejects(x=>x.receipt.observations[1]=structuredClone(x.receipt.observations[0]),/repeated/);
 rejects(x=>x.receipt.observations[0].transport["Content-Type"]="application/json",/content type/);
});
check("archive-only schema preserves absent provider time without inventing one",()=>{
 const x=copy();x.payload.officialDisplayedTime=null;x.receipt.original.hukamnama_time=null;
 x.receipt.observations=x.receipt.observations.filter(o=>o.kind==="archive");
 assert.equal(validateStage(x),true);
 rejects(x=>{x.payload.officialDisplayedTime=null;x.receipt.original.hukamnama_time=null;},/time/);
});
check("receipt and source witness provenance/counts/boundary text cannot disagree",()=>{
 rejects(x=>x.receipt.witness.originalEntries=999,/counts/);
 rejects(x=>x.receipt.witness.headingEntries=2,/heading/);
 rejects(x=>x.receipt.witness.provenance.followingSha256="0".repeat(64),/provenance/);
 rejects(x=>x.receipt.witness.precedingOriginal="SYNTHETIC_BOUNDARY",/boundary/);
 rejects(x=>x.receipt.witness.followingOriginal="SYNTHETIC_BOUNDARY",/boundary/);
 rejects(x=>x.receipt.witness.normalization="silent repair",/normalization/);
});
check("source identity, complete sequence, occurrence digest and page provenance remain pinned",()=>{
 rejects(x=>x.source.occurrences.pop(),/digest|boundaries/);
 rejects(x=>x.source.occurrences[1].text+=" ",/original/);
 rejects(x=>x.source.occurrences[1].sha256="0".repeat(64),/identity/);
 rejects(x=>x.source.provenance.pages[1].ang=718,/page/);
 rejects(x=>x.source.provenance.pages.pop(),/context|continuation/);
 rejects(x=>x.source.provenance.comparisonScope="Globally unique",/scope/);
 rejects(x=>x.source.occurrences[2].kind="verse",/kind/);
});
check("all required original-text rights/provenance notice pins and limitations are retained",()=>{
 rejects(x=>x.receipt.policyPins=[],/policy/);
 rejects(x=>x.receipt.policyPins[0].sha256="0".repeat(64),/policy/);
 rejects(x=>x.receipt.policyPins.reverse(),/policy/);
 rejects(x=>x.receipt.limitations=[],/limitations/);
 rejects(x=>x.receipt.limitations.push("SYNTHETIC_UNAPPROVED_FIELD"),/limitations/);
});
check("stage publisher refuses explanations and any release-approval promotion",()=>{
 rejects(x=>x.payload.lessons.simple={en:{text:"SYNTHETIC_UNAPPROVED_FIELD"}},/explanatory/);
 rejects(x=>x.payload.publicationApproved=true,/unapproved/);
});

// --- Mark-spacing class. Built from the same real capture by changing only how the official page spaced its dandas. ---
const sha=value=>createHash("sha256").update(value).digest("hex");
const officialText=o=>[o.gheading1,o.gheading2,o.ghukamnama].filter(Boolean).join(" ");
function markSpacing(change=o=>{o.ghukamnama=o.ghukamnama.replaceAll(" ॥","॥");}){
 const x=copy();
 change(x.receipt.original);for(const observation of x.receipt.observations)change(observation.original);
 x.payload.verification=MARK_SPACING_COMPARISON;x.source.provenance.comparison=MARK_SPACING_COMPARISON;x.receipt.witness.provenance.comparison=MARK_SPACING_COMPARISON;
 x.payload.officialOriginalSha256=x.receipt.officialOriginalSha256=sha(officialText(x.receipt.original));
 x.payload.source.path="./sources/"+x.source.textSha256+".mark-spacing.json";
 x.receipt.witness.normalization=MARK_SPACING_NORMALIZATION;
 return x;
}
const refuses=(record,pattern)=>assert.throws(()=>validateStage(record),pattern);
check("a record whose official page differs only in spacing beside ॥ passes as its own class, pinned text untouched",()=>{
 const x=markSpacing();
 assert.notEqual(officialText(x.receipt.original),x.source.occurrences.map(line=>line.text).join(" "));
 assert.deepEqual(x.source.occurrences,fixture.source.occurrences);
 assert.equal(validateStage(x),true);
});
check("extra or missing spaces directly beside ॥, in a heading or in the text, are the same class",()=>{
 assert.match(fixture.receipt.original.gheading1,/ ॥$/u);
 assert.equal(validateStage(markSpacing(o=>{o.gheading1=o.gheading1.replace(/ ॥$/u,"॥");})),true);
 assert.equal(validateStage(markSpacing(o=>{o.ghukamnama=o.ghukamnama.replace("॥੧॥","॥ ੧ ॥  ");})),true);
});
check("a heading without its closing ॥ and a repeated space between words are refused under the mark-spacing label",()=>{
 refuses(markSpacing(o=>{o.gheading1=o.gheading1.replace(/ ॥$/u,"");}),/beyond danda spacing/);
 const words=fixture.receipt.original.ghukamnama.split(" ").slice(0,2);
 assert.ok(!/[॥।]/u.test(words.join("")),"the fixture's first two words are not beside a danda");
 refuses(markSpacing(o=>{o.ghukamnama=o.ghukamnama.replace(words.join(" "),words.join("  "));}),/beyond danda spacing/);
 refuses(markSpacing(o=>{o.ghukamnama=" "+o.ghukamnama;}),/beyond danda spacing|invalid|original/i);
});
check("the stated comparison may not contradict the bytes in either direction",()=>{
 const spaced=markSpacing();spaced.payload.verification=EXACT_COMPARISON;refuses(spaced,/different comparisons|contradicts|identity/);
 const relabelled=markSpacing();relabelled.payload.verification=relabelled.source.provenance.comparison=relabelled.receipt.witness.provenance.comparison=EXACT_COMPARISON;
 relabelled.payload.source.path="./sources/"+relabelled.source.textSha256+".json";refuses(relabelled,/contradicts/);
 const same=markSpacing(()=>{});refuses(same,/contradicts/);
 const unknown=markSpacing();unknown.payload.verification=unknown.source.provenance.comparison=unknown.receipt.witness.provenance.comparison="LETTERS_ROUGHLY_EQUAL";refuses(unknown,/development event|comparison/);
});
check("a different word division, sign, numeral, missing danda or non-ASCII space refuses under the mark-spacing label",()=>{
 const first=fixture.receipt.original.ghukamnama.split(" ").slice(0,2);
 for(const change of [
  o=>{o.ghukamnama=o.ghukamnama.replace(first.join(" "),first.join(""));},
  o=>{o.ghukamnama=o.ghukamnama.replaceAll(" ॥","॥").replace("ੁ","");},
  o=>{o.ghukamnama=o.ghukamnama.replaceAll(" ॥","॥").replace("॥੧॥","॥੨॥");},
  o=>{o.ghukamnama=o.ghukamnama.replace(" ॥","");},
  o=>{o.ghukamnama=o.ghukamnama.replace(" ॥"," ॥");},
  o=>{o.gheading1=o.gheading1.replace("੪","੫");}
 ])refuses(markSpacing(change),/beyond danda spacing|invalid|unapproved|original/i);
});
check("the mark-spacing record keeps its own file name, digest and stated normalization",()=>{
 const path=markSpacing();path.payload.source.path="./sources/"+path.source.textSha256+".json";refuses(path,/source identity/i);
 const digest=markSpacing();digest.payload.officialOriginalSha256=digest.source.textSha256;refuses(digest,/contradicts|digest/);
 const receipt=markSpacing();receipt.receipt.officialOriginalSha256=receipt.source.textSha256;refuses(receipt,/digest/);
 const stated=markSpacing();stated.receipt.witness.normalization=fixture.receipt.witness.normalization;refuses(stated,/normalization/);
 const text=markSpacing();text.source.occurrences[1].text=text.source.occurrences[1].text.replace(" ॥","॥");refuses(text,/identity|digest/);
});
check("the key function sets aside only ASCII spaces directly beside a danda, as the importer does",()=>{
 assert.equal(markSpacingKey("ਕ ਖ ॥ ੧ ॥  ਗ"),"ਕ ਖ॥੧॥ਗ");
 assert.equal(markSpacingKey(" ਕ  ਖ ।ਗ ")," ਕ  ਖ।ਗ ");
 assert.notEqual(markSpacingKey("ਕ  ਖ"),markSpacingKey("ਕ ਖ"));
 assert.notEqual(markSpacingKey("ਕਖ"),markSpacingKey("ਕ ਖ"));
 assert.notEqual(markSpacingKey("ਕ ॥"),markSpacingKey("ਕ ॥"));
 assert.notEqual(markSpacingKey("ਮਹਲਾ ੫"),markSpacingKey("ਮਹਲਾ੫"));
 assert.notEqual(markSpacingKey("ਬੈਰਾੜੀ ਮਹਲਾ ੪ ॥"),markSpacingKey("ਬੈਰਾੜੀ ਮਹਲਾ ੪"));
 assert.equal(markSpacingKey("ਬੈਰਾੜੀ ਮਹਲਾ ੪ ॥"),markSpacingKey("ਬੈਰਾੜੀ ਮਹਲਾ ੪॥"));
});
console.log("Stage contract checks: "+passed+" passed; "+failed+" failed. No provider requests or output publication.");
if(failed)process.exitCode=1;
