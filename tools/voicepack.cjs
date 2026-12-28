// Edit a dialogue take without a TTS installation or re-encoding other lines.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const crypto=require('node:crypto'),assert=require('node:assert/strict');
const [mode,folder,output]=process.argv.slice(2);
if(!['extract','build'].includes(mode)||!folder||(mode==='build'&&!output))
  throw Error('Use extract <empty folder> or build <clip folder> <new output folder>');
const root=path.join(__dirname,'..'),rows=require('./cues.json');
const {recordings,takeKey}=vm.runInNewContext(fs.readFileSync(path.join(root,'recordings.js'),'utf8')+';({recordings,takeKey})');
const digest=data=>crypto.createHash('sha256').update(data).digest('hex');
const filename=id=>{
  assert.match(id,/^[a-z0-9_-]+$/);
  return path.join(folder,id+'.mp3')
};
if(mode==='extract'){
  fs.mkdirSync(folder,{recursive:true});
  const banks=recordings.files.map(([name,size,hash])=>{
    const data=fs.readFileSync(path.join(root,'sound',name));
    assert.equal(digest(data),hash);
    return data
  });
  for(const [id,speaker,line] of rows){
    const [n,start,bytes]=recordings.index[takeKey(speaker,line)];
    fs.writeFileSync(filename(id),banks[n].subarray(start,start+bytes),{flag:'wx'})
  }
  console.log('Extracted',rows.length,'takes.');
}else{
  const target=path.join(output,'sound');
  fs.mkdirSync(target,{recursive:true});
  const files=[],index={},previews=Array(18).fill(null),ids=new Set();
  let block=[],size=0;
  function flush(){
    const data=Buffer.concat(block),hash=digest(data);
    const name='cast-'+hash.slice(0,14)+'.bin';
    fs.writeFileSync(path.join(target,name),data,{flag:'wx'});
    files.push([name,size,hash]);size=0;block=[]
  }
  for(const [id,speaker,line,preview] of rows){
    assert.ok(!ids.has(id)&&Number.isInteger(speaker)&&speaker>=0&&speaker<previews.length&&line);
    ids.add(id);
    const mp3=fs.readFileSync(filename(id));
    assert.ok(mp3.length<=705000&&mp3.toString('ascii',0,3)==='ID3',id);
    if(mp3.length+size>705000)flush();
    const key=takeKey(speaker,line);
    assert.ok(!index[key],'Duplicate or colliding take '+id);
    if(preview){assert.equal(previews[speaker],null);previews[speaker]=line}
    index[key]=[files.length,size,mp3.length];
    block.push(mp3);size+=mp3.length
  }
  flush();
  assert.ok(previews.every(Boolean));
  const result='// Indexed MP3 byte ranges. Keys include the speaker and the exact game line.\n'+takeKey.toString()+'\nconst recordings='+JSON.stringify({files,index,previews})+';\n';
  fs.writeFileSync(path.join(output,'recordings.js'),result,{flag:'wx'});
  console.log('Built',files.length,'banks for',rows.length,'takes.')
}
