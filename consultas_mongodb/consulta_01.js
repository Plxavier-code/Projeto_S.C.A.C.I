// Projeto S.C.A.C.I.
// Consulta 1 - Qual foi o mês com mais vendas
// concluídas no ano de 2025?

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
        $group: {
            _id: {
                $month: "$data_assinatura_contrato"
            },
            total_vendas: { $sum: 1 }
        }
    },
    {
        $group: {
            _id: null,
            maior_total: { $max: "$total_vendas" },
            meses: { $push: "$$ROOT" }
        }
    },
    {
        $unwind: "$meses"
    },
    {
        $match: {
            $expr: {
                $eq: [
                    "$meses.total_vendas",
                    "$maior_total"
                ]
            }
        }
    },
    {
        $project: {
            _id: 0,
            mes: "$meses._id"
        }
    }
]);

printjson(resultado.toArray());