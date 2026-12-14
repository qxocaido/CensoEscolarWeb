import json
from pathlib import Path

caminho = Path(__file__).parent / 'db.json'

with open(caminho, 'r', encoding='utf-8') as arquivo:
    dados = json.load(arquivo)

for item in dados['instituicoes']:
    if 'id' not in item:
        item['id'] = f"escola-{item['co_entidade']}"

with open(caminho, 'w', encoding='utf-8') as arquivo:
    json.dump(dados, arquivo, ensure_ascii=False, indent=2)

print('IDs adicionados com sucesso!')