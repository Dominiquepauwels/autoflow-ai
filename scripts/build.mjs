// Usage: node build.mjs <AutoFlowAI.jsx> <out index.html>
import { transformSync } from "esbuild";
import { readFileSync, writeFileSync } from "fs";

const [src, out] = process.argv.slice(2);
let code = readFileSync(src, "utf8")
  .replace(/^\s*["']use client["'];?/m, "")
  .replace(/^import .*$/gm, "")
  .replace("export default function AutoFlowAI", "function AutoFlowAI");
code = "const { useState, useEffect } = React;\n" + code + "\nReactDOM.createRoot(document.getElementById('root')).render(React.createElement(AutoFlowAI));";
const js = transformSync(code, { loader: "jsx", jsx: "transform", target: "es2020", minify: true }).code;

const html = `<!DOCTYPE html>
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>AutoFlow AI</title>
<meta name="claude:search" content="AutoFlow AI is a clickable demo cockpit for car dealers that automates WinCar dealer-system and RDW vehicle-registration paperwork for sales and trade-ins. Upload a purchase contract and ID, look up a Dutch licence plate in the live RDW open data, check the extracted dossier fields, then watch a step-by-step automation run and preview the generated invoice or indemnity document. Dark anthracite header, yellow Dutch number plate, green and orange status badges. Also: dealer management automation, RPA demo, kenteken lookup.">
<script src="https://cdn.tailwindcss.com/3.4.16"></script>
<style>html,body{margin:0;background:#eceff3}@media (prefers-color-scheme:dark){html:not([data-theme=light]),html:not([data-theme=light]) body{background:#0b0f14}}html[data-theme=dark],html[data-theme=dark] body{background:#0b0f14}#boot{font:16px system-ui;padding:24px;color:#566170}</style>
</head>
<body>
<div id="root"><div id="boot">AutoFlow AI wordt geladen…</div></div>
<script src="https://unpkg.com/react@18.3.1/umd/react.production.min.js"></script>
<script src="https://unpkg.com/react-dom@18.3.1/umd/react-dom.production.min.js"></script>
<script>{${js}}</script>
</body>
</html>
`;
writeFileSync(out, html);
console.log("ok", html.length);
