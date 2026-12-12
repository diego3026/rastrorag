/* Capa de DATOS · ejemplos incluidos (Vite los incrusta en la compilación con ?raw)
 * flask y requests: historiales REALES de git (exportados el 12-dic-2026)
 * calidad: datos SINTÉTICOS, solo para probar la calibración de γ
 */
import flaskLog from "../../../data/ejemplos/flask_2025-09-01_historial.txt?raw";
import flaskLs from "../../../data/ejemplos/flask_2025-09-01_archivos.txt?raw";
import reqLog from "../../../data/ejemplos/requests_2025-06-01_historial.txt?raw";
import reqLs from "../../../data/ejemplos/requests_2025-06-01_archivos.txt?raw";
import calidad from "../../../data/ejemplos/calidad_SINTETICA.csv?raw";
import medicion from "../../../data/medicion_c.json";

export const EJEMPLOS = {
  flask: { nombre: "flask", gitlog: flaskLog, lstree: flaskLs, t0: "2025-09-01" },
  requests: { nombre: "requests", gitlog: reqLog, lstree: reqLs, t0: "2025-06-01" },
  calidad,
};
export const MEDICION = medicion;
