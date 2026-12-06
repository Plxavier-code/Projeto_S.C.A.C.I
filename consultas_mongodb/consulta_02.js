// Projeto S.C.A.C.I.
// Consulta 2 - Qual o total de vendas e o total
// de comissão por corretor em 2025?

const banco = db.getSiblingDB("scaci");

const resultado = banco.Vendas.aggregate([
    {
        $match: {
            status_venda: "concluida",
            data_assinatura_contrato: {
                $gte: ISODate("2025-01-01"),
                $lt: ISODate("2026-01-01")
            }
        }
    },
    {
        $unwind: "$corretores"
    },
    {
        $lookup: {
            from: "Corretores",
            localField: "corretores.id_corretor",
            foreignField: "id_corretor",
            as: "dados_corretor"
        }
    },
    {
        $unwind: "$dados_corretor"
    },
    {
        $group: {
            _id: {
                id_corretor: "$corretores.id_corretor",
                nome: "$dados_corretor.nome"
            },
            total_vendas: { $sum: 1 },
            total_comissao: {
                $sum: "$corretores.comissao_corretor"
            }
        }
    },
    {
        $project: {
            _id: 0,
            nome_corretor: "$_id.nome",
            total_vendas: 1,
            total_comissao: 1
        }
    }
]);

printjson(resultado.toArray());