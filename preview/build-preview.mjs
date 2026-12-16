import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { build } from "esbuild";

const outputFolder = "preview/dist";
rmSync(outputFolder, { recursive: true, force: true });
mkdirSync(outputFolder, { recursive: true });
await build({
  entryPoints: ["preview/main.tsx"], outfile: `${outputFolder}/preview.js`, bundle: true, minify: true, jsx: "automatic", target: "es2022",
  define: {
    "process.env.NODE_ENV": '"production"', "process.env.NEXT_PUBLIC_ASSET_BASE": '""', "process.env.NEXT_PUBLIC_USE_FIXTURES": '"true"',
    ...Object.fromEntries(["SESSION", "FINAL_PRICE", "SHIPPING_ESTIMATE", "ARTWORK_UPLOAD", "ADD_TO_CART"].map((name) => [`process.env.NEXT_PUBLIC_${name}_PATH`, '"REPLACE_ME"'])),
  },
});
execFileSync("npx", ["@tailwindcss/cli", "-i", "app/globals.css", "-o", `${outputFolder}/preview.css`, "--minify"], { stdio: "inherit" });
cpSync("preview/index.html", `${outputFolder}/index.html`);
cpSync("public/pdp", `${outputFolder}/pdp`, { recursive: true });

const fontFiles = [
  { family: "Bricolage Grotesque", file: "bricolage-grotesque/files/bricolage-grotesque-latin-opsz-normal.woff2", name: "bricolage-grotesque.woff2" },
  { family: "DM Sans", file: "dm-sans/files/dm-sans-latin-opsz-normal.woff2", name: "dm-sans.woff2" },
];
writeFileSync(
  `${outputFolder}/fonts.css`,
  fontFiles.map(({ family, name }) => `@font-face{font-family:"${family}";src:url(${name}) format("woff2");font-weight:200 1000;font-display:swap}`).join("\n"),
);
for (const { file, name } of fontFiles) cpSync(`node_modules/@fontsource-variable/${file}`, `${outputFolder}/${name}`);
