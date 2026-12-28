// Bundle a self-contained offline copy. No network access or packages required.
const fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const data={};
for(const dir of ['assets','artwork']){
  for(const name of fs.readdirSync(path.join(__dirname,dir)).filter(f=>f.endsWith('.webp'))){
    const id=(dir==='assets'?'':'artwork/')+name.slice(0,-5);
    data[id]='data:image/webp;base64,'+fs.readFileSync(path.join(__dirname,dir,name)).toString('base64')
  }
}
const sounds=Object.fromEntries(fs.readdirSync(path.join(__dirname,'sound')).filter(name=>/\.(mp3|bin)$/.test(name))
  .map(name=>[name,fs.readFileSync(path.join(__dirname,'sound',name)).toString('base64')]));
const html=read('index.html').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css')+'</style>').replace(/<script src="(\w+\.js)"><\/script>/g,(_,file)=>{
  let code=read(file);
  if(file==='audio.js')code='const bundledSounds='+JSON.stringify(sounds)+';\n'+code;
  if(file==='art.js')code='const bundled='+JSON.stringify(data)+';\n'+code;
  return '<script>\n'+code+'\n</script>';
});
if(!html.includes('const bundled=')||html.includes('script src='))throw Error('Missing inline resource');
fs.writeFileSync(process.argv[2]||'The-Alibi-Engine.html',html);
console.log('Bundled '+Object.keys(data).length+' assets in '+Buffer.byteLength(html)+' bytes.');
