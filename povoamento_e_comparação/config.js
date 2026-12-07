// Modelo do Integrante 1 + nomes de colunas e contagens dos scripts SQL do grupo.
globalThis.CONFIG = {
  banco: "scaci",
  pastaDados: "./dados",
  apagarAntes: false, // true = apaga e recria as coleções
  colecoes: [
    {
      nome: "Clientes", arquivo: "clientes.json", esperado: 19, chaveUnica: "id_cliente",
      obrigatorios: ["id_cliente", "nome", "cpf_cnpj", "data_nascimento", "telefone", "estado_civil"],
      datas: ["data_nascimento", "comprador.prazo_compra", "proprietario.prazo_venda", "conjuges.data_nascimento", "conjuges.data_casamento", "conjuges.data_fim_casamento"],
      decimais: ["comprador.renda_mensal", "comprador.faixa_valor_min", "comprador.faixa_valor_max", "comprador.area_minima_desejada"],
      embutidos: [{ campo: "comprador", esperado: 9 }, { campo: "proprietario", esperado: 10 }, { campo: "conjuges", esperado: 4 }],
      referencias: [], somas: []
    },
    {
      nome: "Corretores", arquivo: "corretores.json", esperado: 3, chaveUnica: "id_corretor",
      obrigatorios: ["id_corretor", "tipo", "creci_corretor", "nome", "cpf_cnpj", "telefone", "email"],
      datas: ["data_nascimento"], decimais: [], embutidos: [], referencias: [], somas: []
    },
    {
      nome: "Imoveis", arquivo: "imoveis.json", esperado: 12, chaveUnica: "id_imovel",
      obrigatorios: ["id_imovel", "matricula_imovel", "valor_venda", "bairro", "tipo_imovel", "id_proprietario"],
      datas: ["data_disponibilidade", "detalhes_tipo.data_ultimo_iptu"],
      decimais: ["valor_venda", "valor_minimo_venda", "area_total", "cotacao_imovel", "detalhes_tipo.valor_iptu_anual", "detalhes_tipo.valor_condominio"],
      embutidos: [{ campo: "detalhes_tipo.zona", esperado: 4 }, { campo: "detalhes_tipo.valor_iptu_anual", esperado: 8 }],
      referencias: [{ campo: "id_proprietario", colecao: "Clientes", campoAlvo: "id_cliente", papel: "proprietario" }], somas: []
    },
    {
      nome: "Vendas", arquivo: "vendas.json", esperado: 12, chaveUnica: "id_venda",
      obrigatorios: ["id_venda", "id_comprador", "id_proprietario", "id_imovel", "id_funcionario"],
      datas: ["data_proposta", "data_escritura", "data_entrega_chave", "data_assinatura_contrato"],
      decimais: ["comissao_venda", "valor_final", "valor_entrada", "saldo_devedor", "corretores.comissao_corretor"],
      embutidos: [{ campo: "corretores", esperado: 13 }],
      referencias: [
        { campo: "id_comprador", colecao: "Clientes", campoAlvo: "id_cliente", papel: "comprador" },
        { campo: "id_proprietario", colecao: "Clientes", campoAlvo: "id_cliente", papel: "proprietario" },
        { campo: "id_imovel", colecao: "Imoveis", campoAlvo: "id_imovel" },
        { campo: "id_funcionario", colecao: "Funcionarios", campoAlvo: "id_funcionario" },
        { campo: "corretores.id_corretor", colecao: "Corretores", campoAlvo: "id_corretor" }],
      somas: [{ campo: "valor_final", esperado: 6180000 }, { campo: "comissao_venda", esperado: 370800 }, { campo: "corretores.comissao_corretor", esperado: 354000 }]
    },
    {
      nome: "Funcionarios", arquivo: "funcionarios.json", esperado: 2, chaveUnica: "id_funcionario",
      obrigatorios: ["id_funcionario", "nome", "cpf", "salario", "email", "telefone"],
      datas: [], decimais: ["salario"], embutidos: [], referencias: [], somas: [{ campo: "salario", esperado: 5000 }]
    },
    {
      nome: "Agenda_Visitas", arquivo: "agenda_visitas.json", esperado: 5, chaveUnica: "id_visita",
      obrigatorios: ["id_visita", "data_visita", "horario_visita", "status_visita"],
      datas: ["data_visita"], decimais: [], embutidos: [],
      referencias: [
        { campo: "id_comprador", colecao: "Clientes", campoAlvo: "id_cliente", papel: "comprador" },
        { campo: "id_imovel", colecao: "Imoveis", campoAlvo: "id_imovel" },
        { campo: "id_funcionario", colecao: "Funcionarios", campoAlvo: "id_funcionario" }], somas: []
    }
  ]
};
