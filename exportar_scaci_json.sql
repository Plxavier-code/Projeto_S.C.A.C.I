USE scaci;


SELECT JSON_ARRAYAGG(
  JSON_OBJECT(
    'id_cliente', c.id_cliente,
    'nome', c.nome,
    'cpf_cnpj', c.cpf_cnpj,
    'data_nascimento', DATE_FORMAT(c.data_nascimento, '%Y-%m-%d'),
    'telefone', c.telefone,
    'email', c.email,
    'url_comprovante_residencia', c.url_comprovante_residencia,
    'logradouro', c.logradouro,
    'numero', c.numero,
    'bairro', c.bairro,
    'complemento', c.complemento,
    'cidade', c.cidade,
    'uf', c.uf,
    'cep', c.cep,
    'estado_civil', c.estado_civil,
    'comprador', IF(
      comp.id_cliente IS NULL,
      NULL,
      JSON_OBJECT(
        'renda_mensal', comp.renda_mensal,
        'profissao', comp.profissao,
        'forma_pagamento', comp.forma_pagamento,
        'tipo_imovel_desejado', comp.tipo_imovel_desejado,
        'faixa_valor_min', comp.faixa_valor_min,
        'faixa_valor_max', comp.faixa_valor_max,
        'prazo_compra', DATE_FORMAT(comp.prazo_compra, '%Y-%m-%d'),
        'descricao_desejada', comp.descricao_desejada,
        'area_minima_desejada', comp.area_minima_desejada,
        'localizacao_desejada', comp.localizacao_desejada,
        'url_comprovante_renda', REPLACE(REPLACE(comp.url_comprovante_renda, '\r', ''), '\n', '')
      )
    ),
    'proprietario', IF(
      prop.id_cliente IS NULL,
      NULL,
      JSON_OBJECT(
        'prazo_venda', DATE_FORMAT(prop.prazo_venda, '%Y-%m-%d'),
        'observacao', prop.observacao
      )
    ),
    'conjuges', COALESCE(
      (
        SELECT JSON_ARRAYAGG(
          JSON_OBJECT(
            'cpf', cj.cpf,
            'nome', cj.nome,
            'regime_bens', cj.regime_bens,
            'data_nascimento', DATE_FORMAT(cj.data_nascimento, '%Y-%m-%d'),
            'url_comprovante_uniao', cj.url_comprovante_uniao,
            'data_casamento', DATE_FORMAT(cj.data_casamento, '%Y-%m-%d'),
            'casamento_ativo', cj.casamento_ativo,
            'data_fim_casamento', DATE_FORMAT(cj.data_fim_casamento, '%Y-%m-%d')
          )
        )
        FROM conjuge cj
        WHERE cj.id_cliente = c.id_cliente
      ),
      JSON_ARRAY()
    )
  )
) AS clientes_json
FROM cliente c
LEFT JOIN comprador comp ON comp.id_cliente = c.id_cliente
LEFT JOIN proprietario prop ON prop.id_cliente = c.id_cliente;


SELECT JSON_ARRAYAGG(
  JSON_OBJECT(
    'id_corretor', id_corretor,
    'tipo', tipo,
    'creci_corretor', creci_corretor,
    'nome', nome,
    'cpf_cnpj', cpf_cnpj,
    'data_nascimento', DATE_FORMAT(data_nascimento, '%Y-%m-%d'),
    'telefone', telefone,
    'email', email,
    'logradouro', logradouro,
    'numero', numero,
    'bairro', bairro,
    'complemento', complemento,
    'cidade', cidade,
    'uf', uf,
    'cep', cep
  )
) AS corretores_json
FROM corretor;


SELECT JSON_ARRAYAGG(
  JSON_OBJECT(
    'id_imovel', i.id_imovel,
    'matricula_imovel', i.matricula_imovel,
    'situacao_legal', i.situacao_legal,
    'url_comprovante_posse', i.url_comprovante_posse,
    'url_certidao_matricula', i.url_certidao_matricula,
    'data_disponibilidade', DATE_FORMAT(i.data_disponibilidade, '%Y-%m-%d'),
    'valor_venda', i.valor_venda,
    'valor_minimo_venda', i.valor_minimo_venda,
    'observacao', i.observacao,
    'area_total', i.area_total,
    'descricao_imovel', i.descricao_imovel,
    'cotacao_imovel', i.cotacao_imovel,
    'inscricao_iptu', i.inscricao_iptu,
    'logradouro', i.logradouro,
    'numero', i.numero,
    'bairro', i.bairro,
    'complemento', i.complemento,
    'cidade', i.cidade,
    'uf', i.uf,
    'cep', i.cep,
    'tipo_imovel', i.tipo_imovel,
    'id_proprietario', i.id_proprietario,
    'detalhes_tipo', CASE
      WHEN i.tipo_imovel = 'casa_ape' THEN JSON_OBJECT(
        'valor_iptu_anual', ca.valor_iptu_anual,
        'data_ultimo_iptu', DATE_FORMAT(ca.data_ultimo_iptu, '%Y-%m-%d'),
        'valor_condominio', ca.valor_condominio
      )
      WHEN i.tipo_imovel = 'terreno' THEN JSON_OBJECT(
        'zona', t.zona,
        'tipo_terreno', t.tipo_terreno
      )
      ELSE NULL
    END
  )
) AS imoveis_json
FROM imovel i
LEFT JOIN casa_ape ca ON ca.id_imovel = i.id_imovel
LEFT JOIN terreno t ON t.id_imovel = i.id_imovel;


SELECT JSON_ARRAYAGG(
  JSON_OBJECT(
    'id_venda', v.id_venda,
    'comissao_venda', v.comissao_venda,
    'data_proposta', DATE_FORMAT(v.data_proposta, '%Y-%m-%d'),
    'valor_final', v.valor_final,
    'forma_pagamento', v.forma_pagamento,
    'url_contrato', v.url_contrato,
    'data_escritura', DATE_FORMAT(v.data_escritura, '%Y-%m-%d'),
    'data_entrega_chave', DATE_FORMAT(v.data_entrega_chave, '%Y-%m-%d'),
    'livro_folha_cartorio', v.livro_folha_cartorio,
    'status_venda', v.status_venda,
    'valor_entrada', v.valor_entrada,
    'saldo_devedor', v.saldo_devedor,
    'observacoes', v.observacoes,
    'data_assinatura_contrato', DATE_FORMAT(v.data_assinatura_contrato, '%Y-%m-%d'),
    'id_comprador', v.id_comprador,
    'id_proprietario', v.id_proprietario,
    'id_imovel', v.id_imovel,
    'id_funcionario', v.id_funcionario,
    'corretores', COALESCE(
      (
        SELECT JSON_ARRAYAGG(
          JSON_OBJECT(
            'id_corretor', cv.id_corretor,
            'comissao_corretor', cv.comissao_corretor
          )
        )
        FROM corretor_venda cv
        WHERE cv.id_venda = v.id_venda
      ),
      JSON_ARRAY()
    )
  )
) AS vendas_json
FROM venda v;


SELECT JSON_ARRAYAGG(
  JSON_OBJECT(
    'id_funcionario', id_funcionario,
    'nome', nome,
    'cpf', cpf,
    'salario', salario,
    'funcao', funcao,
    'email', email,
    'telefone', telefone
  )
) AS funcionarios_json
FROM funcionario;

SELECT JSON_ARRAYAGG(
  JSON_OBJECT(
    'id_visita', id_visita,
    'data_visita', DATE_FORMAT(data_visita, '%Y-%m-%d'),
    'horario_visita', TIME_FORMAT(horario_visita, '%H:%i:%s'),
    'status_visita', status_visita,
    'id_comprador', id_comprador,
    'id_imovel', id_imovel,
    'id_funcionario', id_funcionario
  )
) AS agenda_visitas_json
FROM agenda_visita;