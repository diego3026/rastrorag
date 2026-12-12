"""Mide la tasa de cambio del código c en repositorios públicos (E11 · RASTRO).

Definición coherente con el modelo dD/dt = c(1 - D):
  Se congela un índice en el commit t0 (rama principal). D(Δ) es la fracción de
  archivos de código presentes en t0 que ya fueron modificados, renombrados o
  borrados Δ días después. Si los cambios llegan con tasa constante c por archivo,
  D(Δ) = 1 - exp(-c Δ). Se ajusta también D(Δ) = D∞ (1 - exp(-k Δ)), que admite
  archivos que casi nunca cambian.
Unidad de índice: archivo de código (.py o .java). Ventanas: 3 fechas t0, 180 días.
"""
import subprocess, json, sys, datetime as dt
import numpy as np
from scipy.optimize import curve_fit

REPOS = {  # nombre: (extensión, lenguaje)
    'requests': ('.py', 'Python'), 'flask': ('.py', 'Python'),
    'fastapi': ('.py', 'Python'), 'commons-lang': ('.java', 'Java'),
    'django': ('.py', 'Python'),
}
T0S = ['2025-06-01', '2025-09-01', '2025-12-01']
H = 180  # días de horizonte

def git(repo, *a):
    return subprocess.run(['git', '-C', repo, *a], capture_output=True, text=True, check=True).stdout

def curva(repo, ext, t0):
    c0 = git(repo, 'rev-list', '-1', '--first-parent', f'--before={t0}', 'HEAD').strip()
    t0s = int(git(repo, 'show', '-s', '--format=%ct', c0))
    files = {f for f in git(repo, 'ls-tree', '-r', '--name-only', c0).splitlines() if f.endswith(ext)}
    log = git(repo, 'log', '--first-parent', '--diff-merges=first-parent', '--reverse',
              '--format=@%ct', '--name-only', '--no-renames', f'{c0}..HEAD')
    first = {}
    t = None
    for line in log.splitlines():
        if line.startswith('@'):
            t = int(line[1:])
        elif line in files and line not in first:
            first[line] = (t - t0s) / 86400
    d = np.arange(0, H + 1)
    ages = np.array(sorted(first.values()))
    D = np.searchsorted(ages, d, side='right') / len(files)
    return d, D, len(files), c0[:10]

def ajuste(d, D):
    f1 = lambda x, c: 1 - np.exp(-c * x)
    (c,), _ = curve_fit(f1, d, D, p0=[0.01], bounds=(0, 5))
    r1 = np.sqrt(np.mean((f1(d, c) - D) ** 2))
    f2 = lambda x, Di, k: Di * (1 - np.exp(-k * x))
    (Di, k), _ = curve_fit(f2, d, D, p0=[0.5, 0.05], bounds=([0, 0], [1, 5]))
    r2 = np.sqrt(np.mean((f2(d, Di, k) - D) ** 2))
    return c, r1, Di, k, r2

res = []
for repo, (ext, lang) in REPOS.items():
    for t0 in T0S:
        d, D, n, c0 = curva(f'repos/{repo}', ext, t0)
        c, r1, Di, k, r2 = ajuste(d, D)
        res.append(dict(repo=repo, lenguaje=lang, t0=t0, commit=c0, archivos=n,
                        D7=D[7], D30=D[30], D90=D[90], D180=D[180],
                        c=c, rmse1=r1, Dinf=Di, k=k, rmse2=r2, curva=D.tolist()))
        print(f'{repo:13s} {t0} N={n:5d} D7={D[7]:.3f} D30={D[30]:.3f} D90={D[90]:.3f} '
              f'D180={D[180]:.3f} | c={c:.4f}/d rmse={r1:.3f} | Dinf={Di:.2f} k={k:.3f} rmse={r2:.3f}')
json.dump(res, open('resultados_c.json', 'w'), indent=1)
