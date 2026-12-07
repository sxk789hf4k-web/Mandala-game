const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
function setup(){
 const node=()=>({style:{},classList:{add(){},remove(){}},append(){},replaceChildren(){},setAttribute(){}});
 const elements=new Map();
 const ctx=vm.createContext({document:{createElementNS:node,createElement:node,getElementById(id){if(!elements.has(id))elements.set(id,node());return elements.get(id);}},setTimeout(){}});
 vm.runInContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],ctx);
 return code=>vm.runInContext(code,ctx);
}
test('occupied start blocks purchase',()=>{const run=setup();assert.equal(run('pieces[5].pos=gates[0];special(pieces[0],6)'),false)});
test('blocked portal exit prevents move',()=>{const run=setup();assert.equal(run('pieces[0].pos=4;pieces[5].pos=portalMap.get(5);move(pieces[0],1)'),null)});
test('any intermediate piece blocks movement',()=>{const run=setup();assert.equal(run('pieces[0].pos=1;pieces[5].pos=2;move(pieces[0],2)'),null)});
test('two-piece double cannot continue after one move each',()=>{const run=setup();assert.equal(run('extraRoll=true;record(pieces[0]);record(pieces[1]);allowed(pieces[0])'),false)});
test('fourfold double cannot switch after second move',()=>{const run=setup();assert.equal(run('extraRoll=true;record(pieces[0]);record(pieces[0]);allowed(pieces[1])'),false)});
test('fourfold double allows same piece',()=>{const run=setup();assert.equal(run('extraRoll=true;record(pieces[0]);record(pieces[0]);allowed(pieces[0])'),true)});
