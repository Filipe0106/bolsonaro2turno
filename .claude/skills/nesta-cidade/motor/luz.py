"""Luz narrativa: a cor do quadro conta a emoção.

dia (normal) · noite (azul, só fora de casa) · noite_dentro (escuro quente, dentro de casa) · sepia (lembrança) ·
cinza (isolamento, solidão) · quente (calor, carinho) · frio · alarme (vermelho piscando)
Aplicada no quadro pronto (array BGRA), com vinheta e grão leve sempre por cima.
"""
import numpy as np

_LUM = np.array([0.114, 0.587, 0.299], dtype=np.float32)   # B, G, R


def _vinheta(h, w):
    y, x = np.ogrid[:h, :w]
    d = ((x - w / 2) / (w * 0.75)) ** 2 + ((y - h / 2) / (h * 0.75)) ** 2
    return np.clip(1.0 - 0.35 * d, 0.6, 1.0).astype(np.float32)[..., None]


_VIN = {}
_RNG = np.random.default_rng(7)


def aplicar(buf, modo="dia", forca=1.0, t=0.0):
    """buf: array (H, W, 4) uint8 BGRA, alterado no lugar."""
    h, w = buf.shape[:2]
    img = buf[..., :3].astype(np.float32)
    k = float(np.clip(forca, 0, 1))
    if modo != "dia" and k > 0:
        lum = (img @ _LUM)[..., None]
        if modo == "noite":
            alvo = img * np.array([1.0, 0.62, 0.48]) * 0.62 + np.array([60, 18, 8])
        elif modo == "noite_dentro":
            # noite dentro de casa: sem azul, só mais escuro e com luz quente de lâmpada
            alvo = img * np.array([0.62, 0.72, 0.80]) + np.array([0, 4, 10])
        elif modo == "sepia":
            alvo = lum * np.array([0.62, 0.86, 1.05]) + np.array([4, 10, 22])
        elif modo == "cinza":
            alvo = lum * 0.92 + 8
        elif modo == "quente":
            alvo = img * np.array([0.82, 0.95, 1.08]) + np.array([0, 10, 25])
        elif modo == "frio":
            alvo = img * np.array([1.12, 1.0, 0.85])
        elif modo == "alarme":
            pulso = 0.5 + 0.5 * np.sin(t * 10)
            alvo = img * (1 - 0.35 * pulso) + np.array([0, 0, 120]) * pulso
        else:
            alvo = img
        img = img * (1 - k) + alvo * k
    if (h, w) not in _VIN:
        _VIN[(h, w)] = _vinheta(h, w)
    img *= _VIN[(h, w)]
    # grão de papel bem leve (o mesmo padrão em todos os quadros, só desliza)
    if not hasattr(aplicar, "grao") or aplicar.grao.shape[:2] != (h, w):
        aplicar.grao = (_RNG.standard_normal((h, w, 1)) * 4).astype(np.float32)
    img += np.roll(aplicar.grao, int(t * 30) % 7, axis=1)
    buf[..., :3] = np.clip(img, 0, 255).astype(np.uint8)


def flash(buf, forca):
    """Flash branco (troca de tempo/lugar importante)."""
    if forca <= 0:
        return
    img = buf[..., :3].astype(np.float32)
    buf[..., :3] = np.clip(img + (255 - img) * forca, 0, 255).astype(np.uint8)
