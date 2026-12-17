# dotpath-csv-press

[![make.fun · u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/tukangfitnah/dotpath-csv-press/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/tukangfitnah/dotpath-csv-press/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

Entry for the make.fun "Fastest Nested JSON Flattener to Dotted CSV" bounty.

`main.ts` (run as `node main.ts`, Node.js standard library only) reads the
single JSON file in the input directory — an array of objects — and writes
a CSV table to the output directory: nested plain objects flatten into
dotted column names (`a.b.c`), arrays stay compact JSON text, null and
missing fields are empty cells, the header is every column name sorted in
JavaScript's default string order, rows keep input order, and a field is
quoted exactly when it holds a comma, a double quote, an LF or a CR, with
inner quotes doubled. Every line ends with one LF.

Approach: one `JSON.parse`, then a single recursive walk per row. Column
names are interned in a null-prototype object (so `__proto__` and
`constructor` are ordinary names) in first-seen order while each row
records flat `[columnIndex, cellText]` pairs with cells converted once
during the walk. The names are then sorted, a remap to sorted positions
is built, and each row is laid into a pre-filled array of empty cells and
joined, so sparse rows cost one array fill and one join rather than a
sort of their own pairs.
