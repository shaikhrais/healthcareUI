const fs = require('fs');
const path = require('path');

// projectRoot points to the expo-jane app folder
const projectRoot = path.resolve(__dirname, '..');
const genDir = path.join(projectRoot, 'src', 'generated_from_desc');
const manifestPath = path.join(genDir, 'generated-manifest.json');
const indexPath = path.join(genDir, 'index.js');

function safeRouteName(taskId){ return String(taskId || '').replace(/[^a-zA-Z0-9_]/g, '_'); }

if(!fs.existsSync(manifestPath)){
  console.error('manifest not found at', manifestPath);
  process.exit(2);
}
if(!fs.existsSync(indexPath)){
  console.error('index.js not found at', indexPath);
  process.exit(2);
}

const manifestRaw = fs.readFileSync(manifestPath, 'utf8');
let manifest;
try{ manifest = JSON.parse(manifestRaw); }catch(e){
  console.error('failed to parse manifest JSON', e);
  process.exit(2);
}

const indexRaw = fs.readFileSync(indexPath, 'utf8');
// get exported names from index.js
const exportRegex = /export \{\s*default as\s*(TASK_[0-9_]+)\s*\}\s*from\s*['\"]\.\/([^'\"]+)['\"]/g;
const exportsSet = new Set();
let m;
while((m = exportRegex.exec(indexRaw)) !== null){
  exportsSet.add(m[1]);
}

// parse screens array from index.js if present
let screensList = [];
const screensRegex = /export const screens\s*=\s*(\[[\s\S]*?\]);/m;
const sr = screensRegex.exec(indexRaw);
if(sr){
  try{
    // eval the array safely by replacing single quotes to double and removing trailing commas
    const arrText = sr[1]
      .replace(/([\"'])?([a-zA-Z0-9_-]+)\1\s*:/g, '"$2":')
      .replace(/([\w]+)\s*:/g, '"$1":') // best-effort key quoting
      .replace(/\,\s*\]/g, ']');
    // eslint-disable-next-line no-eval
    screensList = eval(arrText);
  }catch(e){
    // if parsing fails, try a simpler string scan for taskIds
    const tidRegex = /"?TASK-[0-9.]+"?/g;
    const found = indexRaw.match(tidRegex) || [];
    screensList = found.map(t => ({ taskId: t.replace(/\"/g,'') }));
  }
}

const results = [];
let missingFile = 0, missingExport = 0, missingScreen = 0;
manifest.forEach((it) =>{
  const fileRel = it.frontendPath || `src/generated_from_desc/${it.taskId}.js`;
  // frontendPath in manifest is relative to the expo-jane src/ folder; resolve from projectRoot
  const fileFull = path.join(projectRoot, fileRel);
  const exists = fs.existsSync(fileFull);
  const route = safeRouteName(it.taskId);
  const exportName = route; // index uses TASK_1_1 style
  const exported = exportsSet.has(exportName);
  const inScreens = screensList.some(s => (s && (s.taskId === it.taskId || s.taskId === String(it.taskId))));

  if(!exists) missingFile++;
  if(!exported) missingExport++;
  if(!inScreens) missingScreen++;

  results.push({ taskId: it.taskId, title: it.title, file: fileFull, exists, exportName, exported, inScreens, endpoint: it.endpoint, frontendPath: it.frontendPath });
});

const summary = { total: manifest.length, missingFile, missingExport, missingScreen };
const outDir = path.join(projectRoot, '..', 'audit-report');
if(!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
const outJson = path.join(outDir, 'frontend_generated_audit.json');
const outCsv = path.join(outDir, 'frontend_generated_audit_issues.csv');
fs.writeFileSync(outJson, JSON.stringify({ summary, results }, null, 2));

// write CSV only for issues
const issues = results.filter(r => !r.exists || !r.exported || !r.inScreens);
const header = 'taskId,title,exists,exported,inScreens,frontendPath,endpoint,file\n';
const lines = issues.map(r => `${r.taskId},"${(r.title||'').replace(/"/g,'""')}",${r.exists},${r.exported},${r.inScreens},"${r.frontendPath}","${r.endpoint}","${r.file}"`).join('\n');
fs.writeFileSync(outCsv, header + lines);

console.log('Audit complete. Summary:');
console.log(summary);
console.log('Issues count:', issues.length, '-> JSON:', outJson, 'CSV:', outCsv);
process.exit(0);
