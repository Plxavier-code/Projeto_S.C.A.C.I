# Como rodar (dentro desta pasta, com o MongoDB ligado)
    mongosh --file 01_criar_banco.js
    mongosh --file 02_importar.js
    mongosh --quiet --file 03_validar.js > evidencias/relatorio_validacao.txt
Esperado: "Total de falhas: 0".

`dados/` contém JSON **provisórios**, gerados do script-insert.sql do GitHub do grupo.
Quando o Integrante 2 enviar os dele, substitua os arquivos (mesmos nomes), mude
`apagarAntes` para true em config.js, rode os três comandos e volte para false.
As contagens esperadas vêm do script-insert.sql; se o MySQL do grupo tiver outros dados, atualize.
