import{readdirSync,readFileSync,writeFileSync}from'node:fs';
import{join,relative}from'node:path';
const root='dist',assets=[];
function walk(dir){for(const e of readdirSync(dir,{withFileTypes:true})){const p=join(dir,e.name);if(e.isDirectory())walk(p);else if(/\.(js|css)$/.test(e.name))assets.push('/'+relative(root,p).replaceAll('\\','/'));}}
walk(root);const file=join(root,'sw.js');let source=readFileSync(file,'utf8');source=source.replace('/* BUILD_ASSETS */',assets.map(s=>JSON.stringify(s)).join(','));writeFileSync(file,source);
console.log(`SW precache: ${assets.length} Vite bundles`);
