// mongosh --file 02_importar.js   (aceita array JSON ou um documento por linha)
// Interpreta Extended JSON ($date, $numberDecimal, $oid).
load("config.js");
const fs = require("fs");
const path = require("path");
const alvo = db.getSiblingDB(CONFIG.banco);
// Converte "AAAA-MM-DD" em Date e números em Decimal128 nos campos listados no config
function converter(o, partes, fn) {
  if (Array.isArray(o)) return o.forEach(x => converter(x, partes, fn));
  if (!o) return;
  const [p, ...resto] = partes;
  if (resto.length) converter(o[p], resto, fn);
  else if (o[p] !== undefined && o[p] !== null) o[p] = fn(o[p]);
}
const paraData = v => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? new Date(v) : v;
const paraDecimal = v => typeof v === "number" ? NumberDecimal(v.toFixed(2)) : v;
for (const c of CONFIG.colecoes) {
  try {
    const txt = fs.readFileSync(path.join(CONFIG.pastaDados, c.arquivo), "utf8").replace(/^﻿/, "").trim();
    const docs = txt.startsWith("[")
      ? EJSON.parse(txt)
      : txt.split(/\r?\n/).filter(l => l.trim()).map(l => EJSON.parse(l));
    for (const d of docs) {
      c.datas.forEach(f => converter(d, f.split("."), paraData));
      c.decimais.forEach(f => converter(d, f.split("."), paraDecimal));
    }
    const col = alvo.getCollection(c.nome);
    const antes = col.countDocuments();
    if (antes > 0) { print(`PULADA ${c.nome}: já tem ${antes} documentos`); continue; }
    if (docs.length) col.insertMany(docs, { ordered: false });
    print(`${c.nome}: ${docs.length} no arquivo, ${col.countDocuments()} no banco`);
  } catch (e) {
    print(`ERRO em ${c.nome}: ${e.message}`);
  }
}
