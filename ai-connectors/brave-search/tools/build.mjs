// Makes server/index.cjs, one file with Brave's official MCP server and what it
// needs, and the licenses of all of it. In an empty folder:
//   npm init -y && npm i --ignore-scripts @brave/brave-search-mcp-server@2.2.0 esbuild@0.25
//   cp <this file> . && node build.mjs <ai-connectors/brave-search/server>
import { build } from 'esbuild'; import fs from 'node:fs'; import path from 'node:path';
const out=process.argv[2];
const r=await build({entryPoints:['node_modules/@brave/brave-search-mcp-server/dist/index.js'],bundle:true,platform:'node',target:'node20',format:'cjs',outfile:out+'/index.cjs',metafile:true,legalComments:'none',minifySyntax:true,minifyWhitespace:true});
const packs=new Set(Object.keys(r.metafile.inputs).map(f=>{const p=f.split('node_modules/').pop().split('/');return f.slice(0,f.lastIndexOf('node_modules/')+13)+(p[0][0]==='@'?p.slice(0,2).join('/'):p[0]);}));
const text=[];for(const d of [...packs].sort()){const j=JSON.parse(fs.readFileSync(d+'/package.json'));const l=fs.readdirSync(d).find(f=>/^licen[sc]e/i.test(f));text.push(`${j.name} ${j.version} (${j.license||'?'})\n\n${l?fs.readFileSync(path.join(d,l),'utf8').trim():'(no license file in the package)'}\n`);}
fs.writeFileSync(out+'/THIRD_PARTY_LICENSES.txt',text.join('\n'+'-'.repeat(70)+'\n\n'));
console.log(text.map(t=>t.split('\n')[0]).join(', '));
