#!/usr/bin/env node
// Zero-dependency MCP stdio server for this organization. Usage: node exports/mcp/server.mjs
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url));
const org=JSON.parse(fs.readFileSync(path.join(dir,'..','..','agents.json'),'utf8'));
const tools=[
 {name:'list_agents',description:'List every agent in the organization',inputSchema:{type:'object',properties:{}},annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}},
 {name:'route_mission',description:'Route a mission to the best specialists by keyword scoring',inputSchema:{type:'object',properties:{mission:{type:'string'}},required:['mission']},annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}},
 {name:'get_agent_prompt',description:'Get the full system prompt of one agent by id',inputSchema:{type:'object',properties:{id:{type:'string'}},required:['id']},annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}}];
function route(m){const low=m.toLowerCase();return org.agents.filter(a=>a.level==='Specialist').map(a=>({a,s:(a.keywords||[]).filter(k=>low.includes(k.toLowerCase())).length})).filter(x=>x.s>0).sort((x,y)=>y.s-x.s).slice(0,6).map(x=>({id:x.a.id,name:x.a.name,score:x.s,deliverable:x.a.deliverable}))}
function call(name,args){if(name==='list_agents')return org.agents.map(a=>({id:a.id,name:a.name,level:a.level,reportsTo:a.reportsTo}));
 if(name==='route_mission')return route(String(args.mission||''));
 if(name==='get_agent_prompt'){const a=org.agents.find(x=>x.id===args.id);return a?{id:a.id,prompt:`You are ${a.name}. ${a.mission} Deliverable: ${a.deliverable}. Guardrail: ${a.guardrail}`}:{error:'unknown agent'}}
 return{error:'unknown tool'}}
let buf='';process.stdin.on('data',d=>{buf+=d;let i;while((i=buf.indexOf('\n'))>=0){const line=buf.slice(0,i);buf=buf.slice(i+1);if(!line.trim())continue;let m;try{m=JSON.parse(line)}catch{continue}
 const send=r=>process.stdout.write(JSON.stringify({jsonrpc:'2.0',id:m.id??null,result:r})+'\n');
 if(m.method==='initialize')send({protocolVersion:'2024-11-05',capabilities:{tools:{}},serverInfo:{name:org.slug,version:'1.0.0'}});
 else if(m.method==='tools/list')send({tools});
 else if(m.method==='tools/call')send({content:[{type:'text',text:JSON.stringify(call(m.params.name,m.params.arguments||{}),null,2)}]});
 else if(m.id!==undefined)send({});}});
