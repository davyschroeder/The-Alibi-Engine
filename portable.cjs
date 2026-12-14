// Bundle a self-contained offline copy. No network access or packages required.
const fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const files=fs.readdirSync(path.join(__dirname,'assets')).filter(f=>f.endsWith('.webp'));
const data=Object.fromEntries(files.map(f=>[f.slice(0,-5),'data:image/webp;base64,'+fs.readFileSync(path.join(__dirname,'assets',f)).toString('base64')]));
const html=read('index.html').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css')+'</style>').replace(/<script src="(\w+\.js)"><\/script>/g,(_,file)=>{
  let code=read(file);
  if(file==='art.js')code='const bundled='+JSON.stringify(data)+';\n'+code.replace("return 'assets/'+id+'.webp'","return bundled[id]");
  return '<script>\n'+code+'\n</script>';
});
if(html.includes("return 'assets/'")||html.includes('script src='))throw Error('Missing inline resource');
fs.writeFileSync(process.argv[2]||'The-Alibi-Engine.html',html);
console.log('Bundled '+files.length+' assets in '+Buffer.byteLength(html)+' bytes.');
