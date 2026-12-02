// Usage: npm run build && npm run measure
import { spawn } from "node:child_process";
const port = 4000 + Math.floor(Math.random() * 4000);
const server = spawn("node_modules/.bin/marko-run", ["preview", "--port", String(port)], { stdio: "ignore" });
const get = async (p) => (await fetch(`http://localhost:${port}${p}`)).text();
try {
  for (let i = 0; i < 50; i++) { try { await get("/bad"); break; } catch { await new Promise(r => setTimeout(r, 200)); } }
  for (const p of ["/bad", "/workaround"]) {
    const html = await get(p);
    console.log(`${p}: ${(html.length / 1024).toFixed(1)} kB, payload serialised: ${html.includes("xxxxxxxxxx")}`);
  }
} finally { server.kill(); }
