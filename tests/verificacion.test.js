// npm test  ·  Verificación ×2, contra artefactos y capa de datos
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import RASTRO from "../p1_modelo/rastro_core.js";
import RASTRO_TESTS from "./rastro_tests.js";
import RASTRO_TESTS_DATOS from "./rastro_tests_datos.js";
import E from "../p3_dashboard/src/dominio/estadistica.js";
import P from "../p3_dashboard/src/datos/parsers.js";
import Pol from "../p3_dashboard/src/dominio/politicas.js";

const ej = (f) => readFileSync(new URL(`../data/ejemplos/${f}`, import.meta.url), "utf8");
const EJ = {
  flask: { gitlog: ej("flask_2025-09-01_historial.txt"), lstree: ej("flask_2025-09-01_archivos.txt"), t0: "2025-09-01" },
  calidad: ej("calidad_SINTETICA.csv"),
};

describe("Modelo · verificación ×2 y contra artefactos", () => {
  for (const r of RASTRO_TESTS(RASTRO)) it(`${r.id} · ${r.nombre}`, () => expect(r.ok, r.detalle).toBe(true));
});
describe("Datos · calibración y políticas", () => {
  for (const r of RASTRO_TESTS_DATOS(E, P, Pol, EJ)) it(`${r.id} · ${r.nombre}`, () => expect(r.ok, r.detalle).toBe(true));
});
