// T12–T14 · Las cifras del pitch se reproducen desde los datos del repositorio (due diligence W3-3).
import { describe, test, expect } from "vitest";
import { readFileSync } from "node:fs";
import R from "../p1_modelo/rastro_core.js";
import P from "../p3_dashboard/src/datos/parsers.js";
import Pol from "../p3_dashboard/src/dominio/politicas.js";
const an = R.analitica(R.defaults());
const rd = (f) => readFileSync(new URL(`../data/utilidad/${f}`, import.meta.url), "utf8");
const cmp = (repo, t0) => Pol.comparar(Pol.preparar(P.gitLog(rd(`${repo}_${t0}_historial.txt`)), P.lsTree(rd(`${repo}_${t0}_archivos.txt`)), null, t0), an.Dmax, 1, null, 180);
describe("evidencia del pitch", () => {
  test("T12 · fastapi 93 → 3 y flask 17 → 1 días sobre el límite, mismo n.º de reindexaciones", () => {
    const fa = cmp("fastapi", "2025-12-01"), fl = cmp("flask", "2025-09-01");
    expect([fa.calendario.diasEncima, fa.umbral.diasEncima]).toEqual([93, 3]);
    expect([fl.calendario.diasEncima, fl.umbral.diasEncima]).toEqual([17, 1]);
    expect(fa.umbral.reindexaciones).toBe(fa.calendario.reindexaciones);
  });
  test("T13 · en las 15 ventanas el umbral nunca queda peor que el calendario", () => {
    for (const repo of ["requests", "flask", "fastapi", "commons-lang", "django"]) for (const t0 of ["2025-06-01", "2025-09-01", "2025-12-01"]) {
      const c = cmp(repo, t0); expect(c.umbral.diasEncima).toBeLessThanOrEqual(c.calendario.diasEncima);
    }
  });
  test("T14 · 12 días máximos, Dmax ≈ 1 de cada 4 y θ robusto 0,57 con 21 % menos costo total", () => {
    expect(an.Pmax).toBeCloseTo(11.84, 1); expect(an.Dmax).toBeCloseTo(0.245, 2);
    const cj = JSON.parse(readFileSync(new URL("../data/control_J.json", import.meta.url), "utf8"));
    const r = cj.out["0.4"].rows, j55 = r.find((x) => x.th === 0.55).J, j57 = r.find((x) => x.th === 0.57).J;
    expect(cj.robusto.th).toBe(0.57); expect(Math.round((1 - j57 / j55) * 100)).toBe(21);
  });
});
