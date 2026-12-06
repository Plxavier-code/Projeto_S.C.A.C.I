import json
from collections import defaultdict
from pathlib import Path


def carregar_json(caminho_arquivo):
    with caminho_arquivo.open("r", encoding="utf-8") as arquivo:
        return json.load(arquivo)


def salvar_json(caminho_arquivo, dados):
    caminho_arquivo.parent.mkdir(parents=True, exist_ok=True)
    with caminho_arquivo.open("w", encoding="utf-8") as arquivo:
        json.dump(dados, arquivo, ensure_ascii=False, indent=2)


def montar_clientes(clientes, compradores, proprietarios, conjuges):
    compradores_por_id = {c["id_cliente"]: c for c in compradores}
    proprietarios_por_id = {p["id_cliente"]: p for p in proprietarios}

    conjuges_por_cliente = defaultdict(list)
    for conj in conjuges:
        item = {k: v for k, v in conj.items() if k != "id_cliente"}
        conjuges_por_cliente[conj["id_cliente"]].append(item)

    documentos = []
    for cli in clientes:
        cid = cli["id_cliente"]
        doc = dict(cli)

        if cid in compradores_por_id:
            comp = {k: v for k, v in compradores_por_id[cid].items() if k != "id_cliente"}
            doc["comprador"] = comp

        if cid in proprietarios_por_id:
            prop = {k: v for k, v in proprietarios_por_id[cid].items() if k != "id_cliente"}
            doc["proprietario"] = prop

        doc["conjuges"] = conjuges_por_cliente.get(cid, [])
        documentos.append(doc)

    return documentos


def montar_imoveis(imoveis, casas_ape, terrenos):
    casas_por_id = {c["id_imovel"]: c for c in casas_ape}
    terrenos_por_id = {t["id_imovel"]: t for t in terrenos}

    documentos = []
    for im in imoveis:
        iid = im["id_imovel"]
        doc = dict(im)

        if im["tipo_imovel"] == "casa_ape" and iid in casas_por_id:
            doc["detalhes_tipo"] = {
                k: v for k, v in casas_por_id[iid].items() if k != "id_imovel"
            }
        elif im["tipo_imovel"] == "terreno" and iid in terrenos_por_id:
            doc["detalhes_tipo"] = {
                k: v for k, v in terrenos_por_id[iid].items() if k != "id_imovel"
            }
        else:
            doc["detalhes_tipo"] = None

        documentos.append(doc)

    return documentos


def montar_vendas(vendas, corretores_venda):
    corretores_por_venda = defaultdict(list)
    for assoc in corretores_venda:
        corretores_por_venda[assoc["id_venda"]].append(
            {
                "id_corretor": assoc["id_corretor"],
                "comissao_corretor": assoc["comissao_corretor"],
            }
        )

    documentos = []
    for venda in vendas:
        doc = dict(venda)
        doc["corretores"] = corretores_por_venda.get(venda["id_venda"], [])
        documentos.append(doc)

    return documentos


def adaptar_todos(pasta_brutos="dados_brutos", pasta_saida="dados_adaptados"):
    origem = Path(pasta_brutos)
    destino = Path(pasta_saida)

    clientes = carregar_json(origem / "cliente.json")
    compradores = carregar_json(origem / "comprador.json")
    proprietarios = carregar_json(origem / "proprietario.json")
    conjuges = carregar_json(origem / "conjuge.json")
    imoveis = carregar_json(origem / "imovel.json")
    casas_ape = carregar_json(origem / "casa_ape.json")
    terrenos = carregar_json(origem / "terreno.json")
    corretores = carregar_json(origem / "corretor.json")
    funcionarios = carregar_json(origem / "funcionario.json")
    agenda_visitas = carregar_json(origem / "agenda_visita.json")
    vendas = carregar_json(origem / "venda.json")
    corretores_venda = carregar_json(origem / "corretor_venda.json")

    colecoes = {
        "clientes": montar_clientes(clientes, compradores, proprietarios, conjuges),
        "corretores": corretores,
        "imoveis": montar_imoveis(imoveis, casas_ape, terrenos),
        "vendas": montar_vendas(vendas, corretores_venda),
        "funcionarios": funcionarios,
        "agenda_visitas": agenda_visitas,
    }

    for nome_colecao, docs in colecoes.items():
        arquivo_saida = destino / f"{nome_colecao}.json"
        salvar_json(arquivo_saida, docs)
        print(f"[OK] {nome_colecao}.json -> {len(docs)} documento(s)")


if __name__ == "__main__":
    adaptar_todos()
    