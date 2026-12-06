import json
from datetime import date, datetime, time, timedelta
from decimal import Decimal
from pathlib import Path
import mysql.connector


def converter_valor_json(valor):
    if valor is None:
        return None
    if isinstance(valor, (date, datetime)):
        return valor.isoformat()
    if isinstance(valor, time):
        return valor.strftime("%H:%M:%S")
    if isinstance(valor, timedelta):
        total_segundos = int(valor.total_seconds())
        horas = total_segundos // 3600
        minutos = (total_segundos % 3600) // 60
        segundos = total_segundos % 60
        return f"{horas:02d}:{minutos:02d}:{segundos:02d}"
    if isinstance(valor, Decimal):
        return float(valor)
    return valor


def linha_para_dict(colunas, linha):
    return {
        coluna: converter_valor_json(valor)
        for coluna, valor in zip(colunas, linha)
    }


def exportar_tabelas_para_json(config_db, tabelas, pasta_destino):
    caminho_destino = Path(pasta_destino)
    caminho_destino.mkdir(parents=True, exist_ok=True)

    conexao = mysql.connector.connect(**config_db)
    cursor = conexao.cursor()

    try:
        for tabela in tabelas:
            cursor.execute(f"SELECT * FROM `{tabela}`")
            colunas = [coluna[0] for coluna in cursor.description]
            linhas = cursor.fetchall()

            dados_tabela = [linha_para_dict(colunas, linha) for linha in linhas]
            arquivo_json = caminho_destino / f"{tabela}.json"

            with arquivo_json.open("w", encoding="utf-8") as arquivo:
                json.dump(dados_tabela, arquivo, ensure_ascii=False, indent=2)

            print(f"[OK] {tabela}.json -> {len(dados_tabela)} registro(s)")
    finally:
        cursor.close()
        conexao.close()


if __name__ == "__main__":
    configuracao_mysql = {
        "host": "localhost",
        "port": 3306,
        "user": "root",
        "password": "sua_senha",
        "database": "scaci",
    }

    tabelas = [
        "cliente",
        "comprador",
        "proprietario",
        "conjuge",
        "imovel",
        "terreno",
        "casa_ape",
        "corretor",
        "funcionario",
        "agenda_visita",
        "venda",
        "corretor_venda",
    ]

    exportar_tabelas_para_json(configuracao_mysql, tabelas, "dados_brutos")