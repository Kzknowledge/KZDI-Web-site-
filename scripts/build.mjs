import { cp, mkdir, copyFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { build } from "esbuild";
import { fileURLToPath } from "node:url";

const root = process.cwd();
const dist = fileURLToPath(new URL("../dist/", import.meta.url));
await mkdir(dist + "/assets/css", { recursive: true });
await mkdir(dist + "/assets/js", { recursive: true });
await cp(root + "/assets", dist + "/assets", { recursive: true });
await copyFile(root + "/index.html", dist + "/index.html");
await copyFile(root + "/privacy.html", dist + "/privacy.html");
await copyFile(root + "/src/privacy.css", dist + "/assets/css/privacy.css");
execFileSync(process.execPath, [
  root + "/node_modules/tailwindcss/lib/cli.js",
  "-c", root + "/tailwind.config.cjs",
  "-i", root + "/src/input.css",
  "-o", dist + "/assets/css/site.css",
  "--minify"
], { stdio: "inherit" });
await build({
  entryPoints: [root + "/src/main.js"],
  outfile: dist + "/assets/js/main.js",
  bundle: true, minify: true, platform: "browser", target: ["es2020"]
});
console.log("KZDI static site built to dist/");
