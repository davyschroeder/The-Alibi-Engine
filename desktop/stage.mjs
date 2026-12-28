// Usage: node desktop/stage.mjs unpacked-electron-win32-x64 empty-output-directory
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const R=await import('resedit');
const PE=await import('pe-library');
const source=path.resolve(process.argv[2]),out=path.resolve(process.argv[3]);
const here=path.dirname(fileURLToPath(import.meta.url));
const file='The Alibi Engine.exe';
if(!fs.existsSync(path.join(source,'electron.exe'))||fs.existsSync(out))throw Error('Provide an unpacked Windows distribution and a new directory');
fs.cpSync(source,out,{recursive:true,filter:f=>{
  if(path.basename(f)==='default_app.asar')return false;
  return path.basename(path.dirname(f))!=='locales'||['en-US.pak','nl.pak'].includes(path.basename(f));
}});
const old=path.join(out,'electron.exe');
const exe=PE.NtExecutable.from(fs.readFileSync(old));
const res=PE.NtExecutableResource.from(exe);
const icon=R.Data.IconFile.from(fs.readFileSync(path.join(here,'alibi.ico')));
for(const entry of R.Resource.IconGroupEntry.fromEntries(res.entries)){
  R.Resource.IconGroupEntry.replaceIconsForResource(res.entries,entry.id,entry.lang,icon.icons.map(item=>item.data));
}
const pkg=require('./package.json');
for(const info of R.Resource.VersionInfo.fromEntries(res.entries)){
  const [a,b,c]=pkg.version.split('.').map(Number);
  info.setProductVersion(a,b,c,0,1033);
  info.setFileVersion(a,b,c,0,1033);
  info.setStringValues({lang:1033,codepage:1200},{
    FileDescription:pkg.productName,ProductName:pkg.productName,
    OriginalFilename:file,InternalName:pkg.productName,CompanyName:'Invict Game Studio'
  });
  info.outputToResourceEntries(res.entries);
}
res.outputResource(exe);
fs.writeFileSync(path.join(out,file),Buffer.from(exe.generate()));
fs.unlinkSync(old);
const app=path.join(out,'resources','app');
fs.mkdirSync(app,{recursive:true});
const {devDependencies,...runtime}=pkg;
fs.writeFileSync(path.join(app,'package.json'),JSON.stringify(runtime));
for(const f of ['main.cjs','preload.cjs','alibi.ico'])fs.copyFileSync(path.join(here,f),path.join(app,f));
execFileSync(process.execPath,[path.join(here,'..','portable.cjs'),path.join(app,'game.html')]);
// Generate a precise uninstall list. Never remove unknown files in the install directory.
const lines=[];
function collect(dir){
  for(const name of fs.readdirSync(dir).sort()){
    const f=path.join(dir,name);
    const subdir=fs.statSync(f).isDirectory();
    if(subdir)collect(f);
    lines.push((subdir?'RMDir':'Delete')+' "$INSTDIR\\'+path.relative(out,f).split(path.sep).join('\\')+'"');
  }
}
collect(out);
fs.writeFileSync(out+'.nsh',lines.join('\n')+'\n');
