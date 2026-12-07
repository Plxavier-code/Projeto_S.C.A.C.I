// mongosh --file 01_criar_banco.js
load("config.js");
const alvo = db.getSiblingDB(CONFIG.banco);
const existentes = alvo.getCollectionNames();
for (const c of CONFIG.colecoes) {
  if (existentes.includes(c.nome) && CONFIG.apagarAntes) alvo.getCollection(c.nome).drop();
  if (!existentes.includes(c.nome) || CONFIG.apagarAntes) {
    alvo.createCollection(c.nome);
    print("criada: " + c.nome);
  } else print("já existe: " + c.nome);
  if (c.chaveUnica) alvo.getCollection(c.nome).createIndex({ [c.chaveUnica]: 1 }, { unique: true });
}
printjson(alvo.getCollectionNames());
