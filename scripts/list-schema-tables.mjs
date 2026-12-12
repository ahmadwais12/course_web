import fs from 'fs';
const s = fs.readFileSync('new_schema.sql', 'utf8');
const tables = [...s.matchAll(/CREATE TABLE public\.(\w+)/g)].map((m) => m[1]);
console.log(JSON.stringify({ count: tables.length, tables }, null, 2));
