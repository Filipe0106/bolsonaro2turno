#!/usr/bin/env python3
"""Junta métricas automáticas (planos.json) e descrição manual (descricao_planos.json)
num PLANOS.md por vídeo. Uso: python3 gerar_planos_md.py videos/V1_taxa_do_chao"""
import json, os, re, sys
d = sys.argv[1]
m = json.load(open(os.path.join(d, 'planos.json')))
desc = json.load(open(os.path.join(d, 'descricao_planos.json')))
def find(n):
    for k, v in desc['planos'].items():
        nums = [int(x) for x in re.findall(r'\d+', k)]
        if (len(nums) == 1 and nums[0] == n) or (len(nums) == 2 and nums[0] <= n <= nums[1]):
            return k, v
    return None, None
L = [f"# {desc['titulo']}\n", f"**Sinopse:** {desc['sinopse']}\n"]
for k in ('conceito_visual', 'estilo'):
    if k in desc: L.append(f"**{k.replace('_',' ').capitalize()}:** {desc[k]}\n")
L.append(f"{m['total_frames']} frames · {m['duracao_s']} s · {m['fps']:.0f} fps · {m['num_planos']} planos detectados\n")
L.append("Métricas de cada frame: `frames.csv`. Quadros-chave: `keyframes/`.\n")
for p in m['planos']:
    k, v = find(p['plano'])
    L.append(f"## Plano {p['plano']} — {p['inicio_s']}–{p['fim_s']} s ({p['duracao_s']} s, frames {p['frame_inicio']}–{p['frame_fim']})")
    if v:
        tag = f" _(cena {k})_" if k != str(p['plano']) else ""
        L.append(f"- **Cena:** {v['cena']}{tag}")
        if v.get('personagens'): L.append(f"- **Personagens:** {', '.join(v['personagens'])}")
        L.append(f"- **Ação:** {v['acao']}")
        L.append(f"- **Expressão:** {v['expressao']}")
        L.append(f"- **Ambiente:** {v['ambiente']}")
        if v.get('elementos'): L.append(f"- **Elementos:** {', '.join(v['elementos'])}")
    L.append(f"- **Movimento (medido):** {p['nivel_movimento']} (energia {p['energia_movimento']}, pico {p['pico_movimento']}), direção {p['direcao_predominante']}")
    L.append(f"- **Luz/cor:** brilho {p['brilho_medio']}, saturação {p['saturacao_media']}; paleta " +
             ' '.join(f"`{c['hex']}` {c['nome']} {int(c['proporcao']*100)}%" for c in p['paleta'][:5]))
    kf = p['keyframes']
    L.append(' '.join(f"[{t}]({kf[t]})" for t in ('inicio', 'meio', 'fim') if t in kf) + "\n")
open(os.path.join(d, 'PLANOS.md'), 'w').write('\n'.join(L))
print(d, 'ok')
