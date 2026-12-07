// mongosh --quiet --file 03_validar.js > evidencias/relatorio_validacao.txt
load("config.js");
const alvo = db.getSiblingDB(CONFIG.banco);
let falhas = 0;
function check(ok, msg) { if (!ok) falhas++; print(`[${ok ? "OK" : "FALHA"}] ${msg}`); }
// valores de um caminho "a.b.c", atravessando arrays
function valores(o, caminho) {
  let v = [o];
  for (const p of caminho.split(".")) v = v.flatMap(x => x == null ? [undefined] : [x[p]].flat());
  return v;
}
const vazio = v => v === undefined || v === null || v === "";
const chave = v => String(v);

for (const c of CONFIG.colecoes) {
  print(`\n=== ${c.nome} ===`);
  const docs = alvo.getCollection(c.nome).find().toArray();
  check(docs.length > 0, `documentos: ${docs.length}`);
  if (c.esperado === null) print("[PENDENTE] total esperado do MySQL não informado");
  else check(docs.length === c.esperado, `MySQL ${c.esperado} x MongoDB ${docs.length}`);

  if (c.chaveUnica) {
    const ids = docs.flatMap(d => valores(d, c.chaveUnica));
    check(!ids.some(vazio), `chave ${c.chaveUnica} preenchida`);
    check(new Set(ids.map(chave)).size === ids.length, `chave ${c.chaveUnica} sem duplicatas`);
  }
  for (const f of c.obrigatorios) {
    const n = docs.filter(d => valores(d, f).some(vazio)).length;
    check(n === 0, `obrigatório ${f}: ${n} documentos sem valor`);
  }
  for (const f of c.datas) {
    const n = docs.flatMap(d => valores(d, f)).filter(v => !vazio(v) && !(v instanceof Date && !isNaN(v))).length;
    check(n === 0, `data ${f}: ${n} valores que não são Date`);
  }
  for (const f of c.decimais) {
    const n = docs.flatMap(d => valores(d, f)).filter(v => !vazio(v) && v?._bsontype !== "Decimal128").length;
    check(n === 0, `decimal ${f}: ${n} valores que não são Decimal128`);
  }
  for (const e of c.embutidos) {
    const total = docs.flatMap(d => valores(d, e.campo)).filter(v => !vazio(v)).length;
    check(total === e.esperado, `embutido ${e.campo}: MySQL ${e.esperado} x MongoDB ${total}`);
  }
  for (const r of c.referencias) {
    const alvos = new Set(alvo.getCollection(r.colecao).find().toArray()
      .filter(d => !r.papel || d[r.papel])
      .flatMap(d => valores(d, r.campoAlvo)).map(chave));
    const orfaos = docs.flatMap(d => valores(d, r.campo)).filter(v => !vazio(v) && !alvos.has(chave(v)));
    check(orfaos.length === 0, `referência ${r.campo} -> ${r.colecao}.${r.campoAlvo}: ${orfaos.length} órfãs`);
  }
  for (const s of c.somas) {
    const t = docs.flatMap(d => valores(d, s.campo)).reduce((a, v) => a + (vazio(v) ? 0 : Number(v.toString())), 0);
    check(Math.abs(t - s.esperado) < 0.005, `soma ${s.campo}: MySQL ${s.esperado} x MongoDB ${t}`);
  }
  print("Amostra:");
  printjson(docs.slice(0, 2));
}
print(`\nTotal de falhas: ${falhas}`);
