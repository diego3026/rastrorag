"""RastroRAG · lazo cerrado (FPIC) e histéresis de la confianza · Ficha T3 §7–§8.

Planta (v1):  dD/dt = c(t)(1 − D),  Q = Q*(1 − γD),  dT/dt = ε + T[a±(Q − q0) − bT]
              reindexación: D⁺ = 0  (a± = a si Q ≥ q0; a± = k_h·a si Q < q0 → histéresis)
Ley FPIC sobre el intervalo entre reindexaciones (perilla u = τ):
              τ(k) = (τ̂(k) + N·τ*)/(N + 1),  τ̂(k) = −ln(1 − Dmax)/ĉ(k),  τ* = −ln(1 − Dmax)/c_nom
              ĉ(k): tasa estimada con la medición de D (ruido y retardo), Dmax del nivel θ = 0,57.
Salidas: data/lazo_cerrado.json y p1_modelo/figs/LC1_lazo.png.  Uso: python3 p1_modelo/lazo_cerrado.py
"""
import json, math, os
import numpy as np

P0 = dict(c=0.05, gamma=0.4, q0=0.55, a=2.0, b=0.2, eps=1e-4, Qstar=0.6098306434905543)
DT, H, W0 = 0.02, 365.0, 60.0           # paso (días), horizonte, inicio de la ventana de medida
LAM, TH = 0.5, 0.57                     # peso del costo en J y nivel de alerta recomendado
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def Tfresh(p):
    return max(p["a"] * (p["Qstar"] - p["q0"]) / p["b"], 1e-9)


def Dmax(p, th=TH):
    return (1 - th / p["Qstar"]) / p["gamma"]


def c_t(t, p, rafagas):
    """Tasa de cambio: base c y ráfagas (×6 durante 4 días cada 45 días, como la ráfaga de fastapi)."""
    if rafagas and (t % 45.0) >= 30.0 and (t % 45.0) < 34.0:
        return p["c"] * 6.0
    return p["c"]


def simular(p, politica, kh=1.0, rafagas=True, ruido=0.0, retardo=0.0, tau_max=60.0, N=0, tau_cal=7.0, seed=1):
    """Simula 365 días. politica: 'calendario' | 'umbral' | 'fpic'. Devuelve métricas."""
    rng = np.random.default_rng(seed)
    dmx = Dmax(p)
    tau_star = -math.log(1 - dmx) / p["c"]
    D, T, t, t_last = 0.0, Tfresh(p), 0.0, 0.0
    hist = []                               # (t, D) para medir con retardo
    n_re, sumT, nT, dias_viejos, apagado = 0, 0.0, 0, 0.0, False
    tau_k = tau_star if politica == "fpic" else tau_cal
    serie = []
    while t < H:
        Qv = p["Qstar"] * (1 - p["gamma"] * D)
        ah = p["a"] * (kh if Qv < p["q0"] else 1.0)
        def f(T_):
            return p["eps"] + T_ * (ah * (Qv - p["q0"]) - p["b"] * T_)
        k1 = f(T); k2 = f(T + DT * k1 / 2); k3 = f(T + DT * k2 / 2); k4 = f(T + DT * k3)
        T = max(T + DT * (k1 + 2 * k2 + 2 * k3 + k4) / 6, 0.0)
        D = D + DT * c_t(t, p, rafagas) * (1 - D)
        t += DT
        hist.append((t, D))
        if t >= W0:
            sumT += T; nT += 1
            if D > dmx:
                dias_viejos += DT
            if T < 0.1 * Tfresh(p):
                apagado = True
        if int(t / DT) % 50 == 0:
            serie.append((round(t, 2), round(D, 4), round(T, 4)))
        dispara = False
        if politica == "calendario":
            dispara = (t - t_last) >= tau_cal
        elif politica == "umbral":
            dispara = Qv <= TH and (t - t_last) >= 1.0
        else:
            dispara = (t - t_last) >= tau_k
        if dispara:
            if politica == "fpic":
                # medición de D con retardo y ruido → tasa estimada en el ciclo que termina
                t_med = max(t - retardo, t_last + DT)
                Dm = next((d for (tt, d) in reversed(hist) if tt <= t_med), D)
                Dm = min(max(Dm * (1 + ruido * rng.standard_normal()), 1e-6), 0.999)
                c_hat = -math.log(1 - Dm) / max(t_med - t_last, DT)
                tau_hat = -math.log(1 - dmx) / max(c_hat, 1e-6)
                tau_k = min(max((tau_hat + N * tau_star) / (N + 1), 1.0), tau_max)
            D = 0.0; t_last = t; hist = [(t, 0.0)]
            if t >= W0:
                n_re += 1
    Tbar = sumT / max(nT, 1)
    perd = 1 - Tbar / Tfresh(p)
    costo = n_re / (H - W0)
    return dict(Tbar=round(Tbar, 4), perd=round(perd, 4), costo=round(costo, 4), J=round(perd + LAM * costo, 4),
                dias_viejos=round(dias_viejos, 1), apagado=apagado, reindex=n_re, serie=serie)


def mapa_poincare(p, tau, T0, kh=1.0):
    """T(k+1) = P(T(k); τ): un ciclo sin ráfagas desde D = 0."""
    T, D, t = T0, 0.0, 0.0
    while t < tau - 1e-12:
        Qv = p["Qstar"] * (1 - p["gamma"] * D)
        ah = p["a"] * (kh if Qv < p["q0"] else 1.0)
        f = lambda T_: p["eps"] + T_ * (ah * (Qv - p["q0"]) - p["b"] * T_)
        k1 = f(T); k2 = f(T + DT * k1 / 2); k3 = f(T + DT * k2 / 2); k4 = f(T + DT * k3)
        T = T + DT * (k1 + 2 * k2 + 2 * k3 + k4) / 6
        D = D + DT * p["c"] * (1 - D); t += DT
    return T


def punto_fijo(p, tau, kh=1.0):
    T = Tfresh(p)
    for _ in range(400):
        T = mapa_poincare(p, tau, T, kh)
    h = 1e-5
    lam = (mapa_poincare(p, tau, T + h, kh) - mapa_poincare(p, tau, T - h, kh)) / (2 * h)
    return T, lam


def theta_T_num(p, kh=1.0):
    """Umbral de abandono por simulación (bisección en θ, regla de umbral, sin ráfagas)."""
    lo, hi = 0.40, 0.60
    for _ in range(18):
        mid = (lo + hi) / 2
        q = dict(p)
        r = simular_th(q, mid, kh)
        if r:
            hi = mid
        else:
            lo = mid
    return round(hi, 4)


def simular_th(p, th, kh):
    D, T, t, t_last = 0.0, Tfresh(p), 0.0, 0.0
    while t < H:
        Qv = p["Qstar"] * (1 - p["gamma"] * D)
        ah = p["a"] * (kh if Qv < p["q0"] else 1.0)
        f = lambda T_: p["eps"] + T_ * (ah * (Qv - p["q0"]) - p["b"] * T_)
        k1 = f(T); k2 = f(T + DT * k1 / 2); k3 = f(T + DT * k2 / 2); k4 = f(T + DT * k3)
        T = max(T + DT * (k1 + 2 * k2 + 2 * k3 + k4) / 6, 0.0)
        D = D + DT * p["c"] * (1 - D); t += DT
        if Qv <= th and (t - t_last) >= 1.0:
            D = 0.0; t_last = t
    return T > 0.1 * Tfresh(p)            # True = el equipo sigue usando el asistente


if __name__ == "__main__":
    p = dict(P0)
    out = {"parametros": p, "theta": TH, "lambda_costo": LAM}
    dmx = Dmax(p); tau_star = -math.log(1 - dmx) / p["c"]
    out["tau_star"] = round(tau_star, 3)

    # 1) Lazo abierto vs cerrado, misma condición inicial, misma perturbación (ráfagas), misma métrica
    cmp_ = {
        "abierto_calendario_7d": simular(p, "calendario", tau_cal=7.0),
        "abierto_calendario_tau*": simular(p, "calendario", tau_cal=tau_star),
        "cerrado_umbral_0.57": simular(p, "umbral"),
    }
    for N in (0, 1, 2, 4, 8):
        cmp_[f"cerrado_FPIC_N{N}"] = simular(p, "fpic", N=N, ruido=0.10, retardo=1.0)
    out["comparacion"] = {k: {kk: vv for kk, vv in v.items() if kk != "serie"} for k, v in cmp_.items()}

    # 2) Estabilidad: punto fijo del mapa de Poincaré y su pendiente
    Tst, lam = punto_fijo(p, tau_star)
    out["estabilidad"] = {"T_punto_fijo": round(Tst, 4), "pendiente_lambda": round(lam, 4),
                          "estable": abs(lam) < 1, "N_minimo_FPIC": max(0, math.ceil(abs(lam) - 1))}

    # 3) Robustez: ±20 % en γ, q0 y c; saturación de la perilla; ruido y retardo mayores
    rob = []
    for k, f in (("gamma", 0.8), ("gamma", 1.2), ("q0", 0.8), ("q0", 1.2), ("c", 0.8), ("c", 1.2)):
        q = dict(p); q[k] = p[k] * f
        if q["Qstar"] <= q["q0"]:
            rob.append({"caso": f"{k} {'−' if f < 1 else '+'}20 %", "nota": "no aplica: el equipo exige más calidad (q0) de la que el asistente puede dar (Q*); ningún control evita el abandono"})
            continue
        rf = simular(q, "fpic", N=2, ruido=0.10, retardo=1.0); ru = simular(q, "umbral"); rc = simular(q, "calendario", tau_cal=7.0)
        rob.append({"caso": f"{k} {'−' if f < 1 else '+'}20 %", "J_fpic": rf["J"], "J_umbral": ru["J"], "J_calendario": rc["J"],
                    "apaga_fpic": rf["apagado"], "apaga_umbral": ru["apagado"], "apaga_calendario": rc["apagado"]})
    for nombre, kw in (("saturación τ ≤ 4 días", dict(tau_max=4.0)), ("ruido 30 %", dict(ruido=0.30)), ("retardo 3 días", dict(retardo=3.0))):
        base = dict(N=2, ruido=0.10, retardo=1.0); base.update(kw)
        rf = simular(p, "fpic", **base)
        rob.append({"caso": nombre, "J_fpic": rf["J"], "apaga_fpic": rf["apagado"], "dias_viejos": rf["dias_viejos"]})
    out["robustez"] = rob

    # 4) Histéresis: la confianza se pierde k_h veces más rápido de lo que se gana
    hist = []
    for kh in (1.0, 1.5, 2.0, 3.0):
        Tk, lk = punto_fijo(p, tau_star, kh)
        r57 = simular(p, "umbral", kh=kh); r55 = simular(dict(p), "calendario", kh=kh, tau_cal=7.0)
        hist.append({"k_h": kh, "theta_T_sim": theta_T_num(p, kh), "T_fijo": round(Tk, 4), "lambda": round(lk, 4),
                     "J_umbral_0.57": r57["J"], "apaga_umbral_0.57": r57["apagado"], "J_calendario_7d": r55["J"]})
    out["histeresis"] = hist

    os.makedirs(os.path.join(RAIZ, "data"), exist_ok=True)
    with open(os.path.join(RAIZ, "data", "lazo_cerrado.json"), "w", encoding="utf-8") as fh:
        json.dump(out, fh, ensure_ascii=False, indent=1)

    # Figura: confianza y desfase, lazo abierto (calendario 7 d) vs cerrado (FPIC N=2) con ráfagas
    import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
    fig, ax = plt.subplots(2, 1, figsize=(9, 5.6), dpi=150, sharex=True)
    for k, col, lab in (("abierto_calendario_7d", "#B8C4BF", "Lazo abierto: cada 7 días"), ("cerrado_FPIC_N2", "#0E6B66", "Lazo cerrado: FPIC N = 2")):
        s = np.array(cmp_[k]["serie"])
        ax[0].plot(s[:, 0], s[:, 2], color=col, lw=2, label=lab); ax[1].plot(s[:, 0], s[:, 1], color=col, lw=1.4)
    ax[1].axhline(dmx, color="#E0A13A", ls="--", lw=1.2); ax[1].text(2, dmx + 0.01, f"límite Dmax = {dmx:.3f}", color="#C2780F", fontsize=8)
    for k in range(0, 365, 45):
        ax[0].axvspan(k + 30, k + 34, color="#E0A13A", alpha=0.12, lw=0); ax[1].axvspan(k + 30, k + 34, color="#E0A13A", alpha=0.12, lw=0)
    ax[0].set_ylabel("confianza T"); ax[1].set_ylabel("desfase D"); ax[1].set_xlabel("días (bandas: ráfagas de commits ×6)")
    ax[1].set_xlim(0, 365)
    ax[0].legend(frameon=False, fontsize=8, loc="lower left")
    ax[0].set_title("Fig. LC1 · Lazo abierto vs cerrado con la misma perturbación (ráfagas) y la misma condición inicial", fontsize=9, loc="left")
    for a_ in ax: a_.spines[["top", "right"]].set_visible(False)
    plt.tight_layout(); os.makedirs(os.path.join(RAIZ, "p1_modelo", "figs"), exist_ok=True)
    plt.savefig(os.path.join(RAIZ, "p1_modelo", "figs", "LC1_lazo.png"))
    print(json.dumps({k: v for k, v in out.items() if k != "parametros"}, ensure_ascii=False, indent=1))
