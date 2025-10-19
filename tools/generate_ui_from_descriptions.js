#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DATA_FILE = path.join(ROOT, 'backend', 'generated_all.json');
const OUT_DIR = path.join(ROOT, 'src', 'generated_from_desc');

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function sanitize(s) {
  if (!s) return '';
  return String(s).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}

function sampleArray(arr, n) {
  const out = [];
  const copy = arr.slice();
  while (out.length < n && copy.length) {
    const i = Math.floor(Math.random() * copy.length);
    out.push(copy.splice(i, 1)[0]);
  }
  return out;
}

function writeScreen(task) {
  const id = task.taskId || task._id || ('TASK-' + Math.random().toString(36).slice(2, 8));
  const fileName = id.replace(/[\/:]/g, '_') + '.js';
  const filePath = path.join(OUT_DIR, fileName);
  const title = sanitize(task.title || id);
  const desc = sanitize(task.description || 'No description');
  const meta = {
    taskId: id,
    title,
    description: desc,
    moduleName: task.moduleName || '',
  };

  const content = `import React from 'react';
import { View, ScrollView } from 'react-native';
import { Text, Title, Subheading, Surface } from 'react-native-paper';

export const meta = ${JSON.stringify(meta, null, 2)};

export default function ${id.replace(/[^a-zA-Z0-9_]/g, '_')}(props) {
  return (
    <ScrollView contentContainerStyle={{ padding: 16 }}>
      <Surface style={{ padding: 16 }}>
        <Title>{meta.title}</Title>
        <Subheading style={{ marginTop: 8, marginBottom: 8 }}>{meta.moduleName}</Subheading>
        <Text>{meta.description}</Text>
        <View style={{ height: 12 }} />
        <Text>Story points: ${String(task.storyPoints || '')}</Text>
        <Text>Status: ${String(task.status || '')}</Text>
      </Surface>
    </ScrollView>
  );
}
`;

  fs.writeFileSync(filePath, content, 'utf8');
  return { meta, fileName };
}

function writeIndex(items) {
  const idxPath = path.join(OUT_DIR, 'index.js');
  const exports = items.map((it) => {
    const id = it.meta.taskId.replace(/[^a-zA-Z0-9_]/g, '_');
    return `export { default as ${id} } from './${it.fileName.replace(/\\.js$/, '')}';`;
  }).join('\n');
  const metaList = `export const screens = ${JSON.stringify(items.map(i=>i.meta), null, 2)};\n`;
  fs.writeFileSync(idxPath, `${exports}\n\n${metaList}`, 'utf8');
}

function main() {
  const args = process.argv.slice(2);
  const countArgIndex = args.findIndex(a => a === '--count' || a === '-n');
  const count = countArgIndex >= 0 ? Number(args[countArgIndex + 1]) || 10 : 10;

  if (!fs.existsSync(DATA_FILE)) {
    console.error('Data file not found:', DATA_FILE);
    process.exit(2);
  }

  ensureDir(OUT_DIR);

  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  let arr = [];
  try { arr = JSON.parse(raw); } catch (e) { console.error('Failed to parse JSON:', e.message); process.exit(3); }

  console.log(`Read ${arr.length} tasks. Generating ${count} screen(s)...`);

  const picked = sampleArray(arr, count);
  const items = picked.map(writeScreen);
  writeIndex(items);

  console.log('Wrote', items.length, 'screens to', OUT_DIR);
}

if (require.main === module) main();
