// Record only the separately bounded teaching extension; never overwrite reader-scope.json.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {FARID_TEACHING_SCOPE_PATH,makePendingFaridTeachingScopeRecord,makeFaridTeachingScopeRecord,faridTeachingScope} from '../tests/helpers/farid-teaching-scope.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
try{
 const args=process.argv.slice(2);
 if(args.length>1||args.some(arg=>!['--check','--write','--prepare'].includes(arg)))throw Error('Use --check (default), --prepare (before pins only), or --write (verified after pins)');
 if(args[0]==='--prepare'){
  const record=await makePendingFaridTeachingScopeRecord();
  await fs.writeFile(path.join(root,FARID_TEACHING_SCOPE_PATH),JSON.stringify(record,null,2)+'\n');
  console.log(JSON.stringify({status:record.status,mode:'prepare',base:record.base,modifiedFiles:record.files.length,frozenInputs:record.frozenInputs.length,ledger:FARID_TEACHING_SCOPE_PATH}));
 }else{
  if(args[0]==='--write'){
   const record=await makeFaridTeachingScopeRecord();
   await fs.writeFile(path.join(root,FARID_TEACHING_SCOPE_PATH),JSON.stringify(record,null,2)+'\n');
  }
  const scope=await faridTeachingScope();
  console.log(JSON.stringify({status:'PASS',mode:args[0]==='--write'?'write':'check',modifiedFiles:scope.size,addedFiles:1,ledger:FARID_TEACHING_SCOPE_PATH}));
 }
}catch(error){console.error(error.message);process.exitCode=1;}
