// Deterministic authoring build. Run before regenerating the root offline manifest.
import fs from 'node:fs';
import crypto from 'node:crypto';
import {validateMusic,musicCoverage} from './music-content.mjs';
const root=new URL('../',import.meta.url),directory=new URL('music/data/',root);
const read=name=>JSON.parse(fs.readFileSync(new URL(name+'.json',directory),'utf8'));
const data={meta:read('meta'),sources:[...read('core-sources'),...read('extended-sources'),...read('listening-sources')],lessons:[...read('foundation-lessons'),...read('extended-lessons')]};
for(const name of ['raags','vaars','dhunis','instruments','listening','glossary','timeline','journeys','roadmap'])data[name]=read(name);
validateMusic(data);data.coverage=musicCoverage(data);
const json=JSON.stringify(data,null,2)+'\n';
const manifest={schemaVersion:1,content:'data/library.json',sha256:crypto.createHash('sha256').update(json).digest('hex'),updated:data.meta.updated,status:data.meta.status,publicationAllowed:false};
const files=[['music/data/library.json',json],['music/manifest.json',JSON.stringify(manifest,null,2)+'\n']];
for(const [name,content] of files){const file=new URL(name,root);if(process.argv.includes('--check')){if(!fs.existsSync(file)||fs.readFileSync(file,'utf8')!==content)throw new Error(`${name} is stale; run node tools/build-music.mjs`);}else fs.writeFileSync(file,content);}
console.log(JSON.stringify({status:'PASS',mode:process.argv.includes('--check')?'checked':'built',...data.coverage}));
