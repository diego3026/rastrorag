"""Prueba automática de la demo cruzada (guía W2-3, 10.1): un navegador sin ayuda busca P3.1–P3.5.
No reemplaza a la bina: solo comprueba que lo que la bina debe encontrar está en pantalla.
Uso: npm run build && python3 scripts/demo_cruzada_auto.py"""
import asyncio, json, pathlib
from playwright.async_api import async_playwright
R = pathlib.Path(__file__).resolve().parents[1]
URL = (R / "p3_dashboard/dist/index.html").as_uri()
I = json.loads((R / "p3_dashboard/data/identidad.json").read_text())
async def main():
    res = []
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        await pg.goto(URL); await pg.wait_for_timeout(1500)
        cab = await pg.inner_text("header.barra")
        res.append(("P3.1", "dice para quién es y qué decide solo con la cabecera", I["usuario_corto"] in cab and I["decision_corta"] in cab))
        await pg.evaluate("location.hash='versiones'"); await pg.wait_for_timeout(1200)
        ops = await pg.evaluate("[...document.querySelectorAll('#sel-va option')].map(o=>o.value)")
        res.append(("P3.2", "cambia de versión (v0, v1, literatura en el selector)", len(ops) >= 3))
        await pg.evaluate("location.hash='literatura'"); await pg.wait_for_timeout(1200)
        lit = await pg.inner_text('[data-vista="literatura"]')
        res.append(("P3.3", "encuentra la cita completa con DOI y la curva superpuesta", "10.1145/958942.958945" in lit))
        await pg.evaluate("location.hash='metricas'"); await pg.wait_for_timeout(1200)
        met = await pg.inner_text('[data-vista="metricas"]')
        res.append(("P3.4", "lee las cuatro métricas y su semáforo", all(k in met for k in ("Error", "Tiempo", "Robustez", "Utilidad")) and "cumple" in met))
        await pg.evaluate("location.hash='roadmap'"); await pg.wait_for_timeout(1200)
        rm = await pg.inner_text('[data-vista="roadmap"]')
        res.append(("P3.5", "dice el TRL, su evidencia y el siguiente hito", "TRL 4 ✓" in rm and "Hito 1" in rm))
        await b.close()
    for c, d, ok in res: print(f"{c} · {d}: {'sí' if ok else 'NO'}")
asyncio.run(main())
