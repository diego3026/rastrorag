// Brújula RastroRAG · configuración de Vite
// npm run dev    → servidor local con recarga en caliente
// npm run build  → p3_dashboard/dist/index.html: UN solo archivo autónomo (abre sin instalar nada,
//                  sirve para la Feria, GitHub Pages o Cloudflare Pages)
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";
import { fileURLToPath } from "node:url";

const raiz = fileURLToPath(new URL("..", import.meta.url));

export default defineConfig({
  root: fileURLToPath(new URL(".", import.meta.url)),
  base: "./",
  plugins: [viteSingleFile()],
  server: { fs: { allow: [raiz] } },
  build: { outDir: "dist", emptyOutDir: true, target: "es2020" },
});
