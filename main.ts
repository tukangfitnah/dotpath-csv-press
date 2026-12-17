// SPDX-License-Identifier: 0BSD
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';

// Dotpath CSV press: flatten a JSON array of objects into a dotted CSV table.
//
// One JSON.parse, then a single recursive walk per row. Column names are
// interned in a null-prototype object (so keys like __proto__ and
// constructor are ordinary names) in first-seen order, and each row keeps
// a flat list of [columnIndex, cellText] pairs. After the walk the names
// are sorted with JavaScript's default string order (UTF-16 code units),
// a remap from first-seen index to sorted position is built, and each row
// is laid into a pre-filled array of empty cells at its sorted positions
// and joined. Cells are converted once, during the walk: strings as they
// are, numbers and booleans in their JSON form, arrays as compact JSON
// text, null as an empty cell that still names its column. A field is
// quoted exactly when it holds a comma, a double quote, an LF or a CR,
// with inner quotes doubled; the header names go through the same rule.

const NEEDS_QUOTES = /[",\n\r]/;

function field(text) {
  if (!NEEDS_QUOTES.test(text)) return text;
  return text.includes('"')
    ? '"' + text.replaceAll('"', '""') + '"'
    : '"' + text + '"';
}

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const inputName = readdirSync(inputDir).find((name) => name.endsWith('.in'));
const rows = JSON.parse(readFileSync(inputDir + '/' + inputName, 'utf8'));

const columnIndex = Object.create(null);
const columnNames = [];
const rowPairs = new Array(rows.length);

function walk(object, prefix, pairs) {
  for (const key in object) {
    const value = object[key];
    const name = prefix === '' ? key : prefix + '.' + key;
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      walk(value, name, pairs);
      continue;
    }
    let index = columnIndex[name];
    if (index === undefined) {
      index = columnNames.length;
      columnIndex[name] = index;
      columnNames.push(name);
    }
    let cell;
    if (typeof value === 'string') cell = field(value);
    else if (typeof value === 'number') cell = String(value);
    else if (typeof value === 'boolean') cell = value ? 'true' : 'false';
    else if (value === null) cell = '';
    else cell = field(JSON.stringify(value));
    pairs.push(index, cell);
  }
}

for (let r = 0; r < rows.length; r++) {
  const pairs = [];
  walk(rows[r], '', pairs);
  rowPairs[r] = pairs;
}

columnNames.sort();
const columnCount = columnNames.length;
const remap = new Int32Array(columnCount);
for (let i = 0; i < columnCount; i++) remap[columnIndex[columnNames[i]]] = i;

const lines = new Array(rows.length + 1);
lines[0] = columnNames.map(field).join(',');
for (let r = 0; r < rows.length; r++) {
  const cells = new Array(columnCount).fill('');
  const pairs = rowPairs[r];
  for (let p = 0; p < pairs.length; p += 2) cells[remap[pairs[p]]] = pairs[p + 1];
  lines[r + 1] = cells.join(',');
}

// The harness hands over an existing output directory, so write straight
// away and only create the directory if that first write fails.
const outputPath = outputDir + '/' + inputName.slice(0, -3) + '.out';
const outputText = lines.join('\n') + '\n';
try {
  writeFileSync(outputPath, outputText);
} catch {
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(outputPath, outputText);
}
