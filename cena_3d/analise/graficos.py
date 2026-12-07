"""Gráficos de movimento: antes (v1) x depois (v2). Uso: python3 graficos.py"""
import json, numpy as np, matplotlib
matplotlib.use('Agg'); import matplotlib.pyplot as plt
d = json.load(open('curvas.json'))
COR = {'v1': '#257de0', 'v2': '#f47230'}; NOME = {'v1': 'Antes (30 fps)', 'v2': 'Depois (60 fps + mola)'}
def series(v):
    r = d[v]; t = np.array([x['t'] for x in r]); cam = np.array([x['cam'] for x in r])
    nx = np.array([x['nx'] for x in r]); ny = np.array([x['ny'] for x in r]); arm = np.array([x['armR'] for x in r])
    dt = np.diff(t); vc = np.linalg.norm(np.diff(cam, axis=0), axis=1) / dt; vn = np.diff(nx) / dt
    tm = (t[1:] + t[:-1]) / 2
    return t, tm, vc, vn, arm, ny
S = {v: series(v) for v in ('v1', 'v2')}
plt.rcParams.update({'font.family': 'DejaVu Sans', 'font.size': 11, 'axes.edgecolor': '#c8c8c8', 'axes.labelcolor': '#333',
                     'xtick.color': '#555', 'ytick.color': '#555', 'axes.spines.top': False, 'axes.spines.right': False})
fig, ax = plt.subplots(4, 1, figsize=(11, 13), sharex=True)
paineis = [('Velocidade da câmera (m/s)', lambda s: (s[1], s[2])), ('Velocidade horizontal da Nina (m/s)', lambda s: (s[1], s[3])),
           ('Ângulo do braço direito da Nina (rad)', lambda s: (s[0], s[4])), ('Altura da Nina acima do chão (m)', lambda s: (s[0], s[5] - 0.16))]
for a, (titulo, f) in zip(ax, paineis):
    for v in ('v1', 'v2'):
        x, y = f(S[v]); a.plot(x, y, color=COR[v], lw=2, label=NOME[v], drawstyle='default')
    a.set_title(titulo, loc='left', fontsize=13, color='#222', pad=8); a.grid(axis='y', color='#ececec', lw=1); a.set_axisbelow(True)
# anotações dos problemas da v1
ax[0].annotate('câmera para em cada\nponto-chave (velocidade 0)', xy=(5.6, 0.02), xytext=(6.6, 1.25), fontsize=10, color='#333', arrowprops=dict(arrowstyle='->', color='#777'))
ax[1].annotate('parada seca: de 2 m/s a 0\nem um frame', xy=(3.6, 0.9), xytext=(4.4, 1.5), fontsize=10, color='#333', arrowprops=dict(arrowstyle='->', color='#777'))
ax[2].annotate('braço salta de pose\nem 1 frame', xy=(3.6, 1.3), xytext=(1.0, 2.0), fontsize=10, color='#333', arrowprops=dict(arrowstyle='->', color='#777'))
ax[2].annotate('mola: passa do ponto\ne acomoda', xy=(3.95, 2.75), xytext=(5.6, 3.1), fontsize=10, color='#333', arrowprops=dict(arrowstyle='->', color='#777'))
ax[3].annotate('agacha → arco → pousa', xy=(9.3, 0.95), xytext=(6.2, 0.9), fontsize=10, color='#333', arrowprops=dict(arrowstyle='->', color='#777'))
for a in ax:  # rótulo direto no fim das linhas (identidade não só pela cor)
    for ln in a.get_lines():
        a.text(12.08, ln.get_ydata()[-1], ln.get_label().split(' (')[0], color='#333', fontsize=9, va='center')
ax[-1].set_xlabel('tempo (s)'); ax[-1].set_xlim(0, 12.7)
fig.legend(*ax[0].get_legend_handles_labels(), loc='upper right', ncol=2, frameon=False, bbox_to_anchor=(0.98, 0.995))
fig.suptitle('Curvas de movimento — "A pipa presa"', x=0.06, ha='left', fontsize=16, fontweight='bold', y=0.995)
fig.tight_layout(rect=(0, 0, 1, 0.97)); fig.savefig('graficos_movimento.png', dpi=110)

# métricas-resumo
def paradas(t, v):
    m = (v < 0.05 * v.max()) & (t > 0.3) & (t < 11.7); return int(np.sum(np.diff(m.astype(int)) == 1))
out = {}
for k in ('v1', 'v2'):
    t, tm, vc, vn, arm, ny = S[k]; fps = 30 if k == 'v1' else 120
    ac = np.abs(np.diff(vc)) / np.diff(tm)
    out[k] = {'paradas_da_camera': paradas(tm, vc), 'pico_aceleracao_camera_m_s2': round(float(np.percentile(ac, 99.5)), 2),
              'maior_salto_braco_por_frame_30fps_rad': round(float(np.max(np.abs(arm[::fps // 30][1:] - arm[::fps // 30][:-1]))), 3),
              'desaceleracao_max_nina_m_s2': round(float(np.max(np.abs(np.diff(vn) / np.diff(tm))[(tm[1:] < 8.5)])), 1)}
json.dump(out, open('metricas.json', 'w'), indent=1, ensure_ascii=False); print(json.dumps(out, indent=1, ensure_ascii=False))
