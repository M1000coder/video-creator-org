
const fs=require('fs'),path=require('path'),assert=require('assert');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const m=html.match(/<script id="engine">([\s\S]*?)<\/script>/);assert(m,'engine found');
const mod={exports:{}};new Function('module','exports',m[1])(mod,mod.exports);const E=mod.exports;
const org=JSON.parse(fs.readFileSync(path.join(__dirname,'..','agents.json'),'utf8'));
let n=0;const t=(name,fn)=>{fn();n++;console.log('ok -',name)};
assert(!/<script[^>]+src=/i.test(html),'no CDN');assert(/localStorage/.test(html));assert(/viewport/.test(html));assert(/aria-live/.test(html));
t('org valid, 19 agents, hierarchy',()=>{assert.deepStrictEqual(E.validateOrg(org),[]);assert.strictEqual(org.agents.length,19);assert.strictEqual(org.agents.filter(a=>a.level==='Specialist').length,12)});
t('routing finds specialists',()=>{const r=E.routeMission(org,org.missionExample);assert(r.length>=1);assert(r[0].score>0)});
t('plan waves chief->verifier->chief',()=>{const p=E.buildPlan(org,org.missionExample);assert.strictEqual(p.steps[0].agentId,'chief');assert(p.steps.some(s=>s.agentId==='verifier'));assert.strictEqual(p.steps[p.steps.length-1].agentId,'chief');assert(p.estTokens>0)});
t('evals mostly pass',()=>{const r=E.runEvals(org);assert(r.filter(x=>x.pass).length>=Math.ceil(r.length*0.75),JSON.stringify(r))});
t('claude subagent format',()=>{const s=E.exportClaudeAgent(org,org.agents[2]);assert(/^---\nname: [a-z0-9-]+\ndescription: /.test(s))});
t('cursor rule format',()=>{const s=E.exportCursorRule(org,org.agents[2]);assert(/alwaysApply: false/.test(s))});
t('mcp tools annotated',()=>{const x=E.exportMCPTools(org);assert.strictEqual(x.tools.length,19);assert(x.tools.every(t=>t.annotations.readOnlyHint===true))});
t('crew yaml + org prompt',()=>{assert(/agents:/.test(E.exportCrewYAML(org)));assert(org.agents.every(a=>E.orgPrompt(org).includes(a.name)))});
t('exports on disk',()=>{const ex=path.join(__dirname,'..','exports');assert(fs.existsSync(path.join(ex,'grok','AGENTS.md')));assert(fs.readdirSync(path.join(ex,'claude','.claude','agents')).length===19);assert(fs.readdirSync(path.join(ex,'cursor','.cursor','rules')).length===19);assert(fs.existsSync(path.join(ex,'mcp','server.mjs')));JSON.parse(fs.readFileSync(path.join(ex,'mcp','mcp.json'),'utf8'))});
console.log('\nPASS '+n+' tests');
