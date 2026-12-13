/**
 * Coreverda: local JSON fidelity check (stand-alone example)
 * No dependencies, network requests, file writes or MCP client access.
 * Run with Node.js 20+:
 *   node examples/json-fidelity-check.mjs --self-test
 *   node examples/json-fidelity-check.mjs --demo
 *   node examples/json-fidelity-check.mjs original.json returned.json
 *
 * Use FICTIONAL, non-sensitive JSON fixtures. Results show JSON Pointer paths,
 * not values, but property names can still be sensitive. Do not share output
 * from real confidential data. Exit: 0 equal/test pass, 1 differences, 2 error.
 * This compares parsed JavaScript JSON values, not exact bytes, duplicate keys,
 * whitespace, numeric representations or arbitrary-precision numbers.
 * Object key order is ignored; arrays are positional. A matching result is
 * not proof of end-to-end MCP correctness, security or client compatibility.
 * Do not use as a guarantee of lossless compaction. Test each actual workflow.
 * The free Lite and paid Context Diet products are separate; reviewed paid
 * v1.0.0 compaction may remove null/empty entries. See the current README.
 */
import { readFileSync, statSync } from "node:fs";

function compareJSON(before, after, {limit=100,maxDepth=100}={}) {
  const findings=[]; let total=0;
  const kind = v => v === null ? "null" : Array.isArray(v) ? "array" : typeof v;
  const pointer = (p,k) => p + "/" + String(k).replace(/~/g,"~0").replace(/\//g,"~1");
  const add = (path,kind) => { total++; if (findings.length < limit) findings.push({path,kind}); };
  function visit(a,b,p,depth) {
    if(depth>maxDepth) throw new Error("Depth limit exceeded; compare a smaller fixture.");
    const ak=kind(a), bk=kind(b);
    if(ak!==bk){add(p,"type-changed");return;}
    if(ak==="array"){
      if(a.length!==b.length) add(p,"array-length-changed");
      for(let i=0;i<Math.max(a.length,b.length);i++){
        const q=pointer(p,i);
        if(i>=a.length) add(q,"added");
        else if(i>=b.length) add(q,"removed");
        else visit(a[i],b[i],q,depth+1);
      }
      return;
    }
    if(ak==="object"){
      const keys=[...new Set([...Object.keys(a),...Object.keys(b)])].sort();
      for(const key of keys){
        const q=pointer(p,key);
        if(!Object.hasOwn(a,key)) add(q,"added");
        else if(!Object.hasOwn(b,key)) add(q,"removed");
        else visit(a[key],b[key],q,depth+1);
      }
      return;
    }
    if(!Object.is(a,b)) add(p,"value-changed");
  }
  visit(before,after,"",0);
  return {equal:total===0,differenceEvents:total,shown:findings.length,findings,truncated:total>findings.length};
}

function runTests() {
  const cases=[
    ["identical", {a:1,b:[null,false,""]}, {b:[null,false,""],a:1}, []],
    ["null removed", {a:null}, {}, [{path:"/a",kind:"removed"}]],
    ["empty preserved", {a:"",b:[],c:{}}, {a:"",b:[],c:{}}, []],
    ["array shifted", [null,"X"], ["X"], [{path:"",kind:"array-length-changed"},{path:"/0",kind:"type-changed"},{path:"/1",kind:"removed"}]],
    ["number vs text", {a:1},{a:"1"},[{path:"/a",kind:"type-changed"}]],
    ["value changed", {a:false},{a:true},[{path:"/a",kind:"value-changed"}]],
    ["added",{},{"a/b~c":1},[{path:"/a~1b~0c",kind:"added"}]],
    ["root type",null,[],[{path:"",kind:"type-changed"}]],
    ["array order",["A","B"],["B","A"],[{path:"/0",kind:"value-changed"},{path:"/1",kind:"value-changed"}]],
    ["prototype key",JSON.parse('{"__proto__":7}'),{},[{path:"/__proto__",kind:"removed"}]],
    ["nested array",{x:[{a:1}]},{x:[{a:2}]},[{path:"/x/0/a",kind:"value-changed"}]],
    ["missing vs null",{},{"a":null},[{path:"/a",kind:"added"}]]
  ];
  for(const [name,a,b,expected] of cases){
    const r=compareJSON(a,b);
    if(JSON.stringify(r.findings)!==JSON.stringify(expected) || r.equal!==(expected.length===0) || r.differenceEvents!==expected.length) throw new Error("Test failed: "+name);
  }
  const t=compareJSON({a:1,b:2},{a:3,b:4},{limit:1});
  if(t.differenceEvents!==2||t.shown!==1||!t.truncated) throw new Error("Test failed: truncation");
  let depthFailed=false; try{compareJSON({a:{b:1}},{a:{b:1}},{maxDepth:0});}catch{depthFailed=true;}
  if(!depthFailed)throw new Error("Test failed: depth");
  const privateValue="FICTIONAL_VALUE_DO_NOT_PRINT";
  if(JSON.stringify(compareJSON({a:privateValue},{a:"other"})).includes(privateValue))throw new Error("Test failed: value privacy");
  return cases.length+3;
}

const usage = "Usage: node examples/json-fidelity-check.mjs --self-test | --demo | original.json returned.json";
const load = path => {
  const stat = statSync(path);
  if(!stat.isFile() || stat.size>1048576) throw new Error("Use a regular JSON fixture of at most 1 MiB.");
  const raw = readFileSync(path);
  if(raw.length>1048576) throw new Error("Fixture exceeds 1 MiB.");
  return JSON.parse(raw.toString("utf8"));
};
try {
  const args=process.argv.slice(2);
  if(args.length===1&&args[0]==="--help") console.log(usage);
  else if(args.length===1&&args[0]==="--self-test") console.log(JSON.stringify({passed:runTests()}));
  else if(args.length===1&&args[0]==="--demo"){
    const before={status:"review",notes:null,items:[null,"demo"],count:2};
    const after={status:"review",items:["demo"],count:"2"};
    const r=compareJSON(before,after);
    console.log(JSON.stringify(r,null,2));process.exitCode=r.equal?0:1;
  }else if(args.length===2&&!args.some(a=>a.startsWith("--"))){
    const r=compareJSON(load(args[0]),load(args[1]));
    console.log(JSON.stringify(r,null,2));process.exitCode=r.equal?0:1;
  }else{console.error(usage);process.exitCode=2;}
}catch{
  // Avoid printing parser excerpts or file paths, which may contain private data.
  console.error("Check failed: invalid/unreadable fixture, input size/depth limit, or self-test error.");
  process.exitCode=2;
}
