#!/usr/bin/env node
/**
 * Static security scan for the website: `npm run security:scan` (exit code 1 on any problem). No dependencies.
 * Checks the mistakes that matter in a React site: HTML injection, unsafe external links, credentials in browser
 * storage, open redirects, secrets or plain-http links in source, and that Firebase stays out of the public bundle.
 */
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = process.cwd();
const walk = (dir) => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const files = walk(join(ROOT, "src")).filter((f) => /\.(ts|tsx)$/.test(f));
const rel = (f) => relative(ROOT, f).replaceAll("\\", "/");
const problems = [];
const fail = (where, msg) => problems.push(`${where}: ${msg}`);

/** Reviewed exceptions, each with the reason. */
const ALLOW = {
  // The donor is sent to the payment provider only after donationService.checkout verified the address is on sslcommerz.com.
  redirect: ["src/components/donations/CheckoutForm.tsx"],
};

const RULES = [
  [/dangerouslySetInnerHTML|\.innerHTML\s*=|\.outerHTML\s*=|insertAdjacentHTML|document\.write\(/, "injects raw HTML"],
  [/\beval\s*\(|new\s+Function\s*\(|setTimeout\(\s*["'`]|setInterval\(\s*["'`]/, "runs code from a string"],
  [/(localStorage|sessionStorage)[^\n]*(token|password|secret|authorization|idtoken|credential)/i, "puts a credential in browser storage"],
  [/(token|password|secret|idtoken)[^\n]*(localStorage|sessionStorage)\.setItem/i, "puts a credential in browser storage"],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----|AIza[0-9A-Za-z_\-]{35}|sk_live_[0-9a-zA-Z]{10,}|xox[abp]-[0-9A-Za-z-]{10,}/, "key or secret in source"],
  [/\bconsole\.(log|debug)\(/, "leftover console output"],
  [/postMessage\(/, "postMessage (review the target origin)"],
];

for (const file of files) {
  const f = rel(file);
  const text = readFileSync(file, "utf8");
  const lines = text.split("\n");
  lines.forEach((line, i) => {
    if (/^\s*(\/\/|\*|\/\*)/.test(line)) return;
    const where = `${f}:${i + 1}`;
    for (const [re, what] of RULES) if (re.test(line)) fail(where, what);
    // plain http links (other than XML namespaces and local development)
    for (const m of line.matchAll(/["'`](http:\/\/[^"'`\s]+)/g)) {
      if (!/^http:\/\/(www\.w3\.org|localhost|127\.0\.0\.1)/.test(m[1])) fail(where, `plain http link ${m[1]}`);
    }
    // sending the visitor to a computed address
    if (/location\.(assign|replace)\(|location\.href\s*=|window\.open\(/.test(line) && !ALLOW.redirect.includes(f)) fail(where, "navigates to a computed address (open-redirect risk)");
    // links that open a new tab must not hand the new page a handle on this one
    if (/target=["']_blank["']/.test(line)) {
      const near = lines.slice(Math.max(0, i - 3), i + 4).join(" ");
      if (!/rel=\{?["'`][^"'`]*noopener/.test(near) && !/noopener/.test(near)) fail(where, 'target="_blank" without rel="noopener noreferrer"');
    }
  });
  // the Firebase SDK must stay in the lazily loaded admin module, out of the public bundle
  if (/from\s+["']firebase\//.test(text.replace(/import type[^\n]*/g, "")) && f !== "src/lib/adminAuth.ts") fail(f, "imports Firebase outside src/lib/adminAuth.ts (it would join the public bundle)");
}

// ---- tracked configuration and hygiene ----
const gitignore = existsSync(join(ROOT, ".gitignore")) ? readFileSync(join(ROOT, ".gitignore"), "utf8") : "";
for (const need of [".env", "node_modules", "dist"]) if (!new RegExp(`^${need}\\b`, "m").test(gitignore)) fail(".gitignore", `does not ignore ${need}`);
for (const f of readdirSync(ROOT)) if (/^\.env(\..+)?$/.test(f) && !f.endsWith(".example")) fail(f, "an environment file with real settings is in the project folder: never share or commit it");
const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
for (const [name, ver] of Object.entries({ ...pkg.dependencies, ...pkg.devDependencies })) if (!/^[\^~]?\d/.test(ver)) fail("package.json", `${name} uses an unpinned version "${ver}"`);
const html = readFileSync(join(ROOT, "index.html"), "utf8");
for (const m of html.matchAll(/<script[^>]+src=["']([^"']+)["']/g)) if (/^(https?:)?\/\//.test(m[1])) fail("index.html", `loads a script from another site: ${m[1]}`);
for (const m of html.matchAll(/<link[^>]+href=["'](https?:\/\/[^"']+)["'][^>]*>/g)) if (/stylesheet/.test(m[0]) && !/integrity=/.test(m[0])) console.log(`note: index.html loads a stylesheet from ${m[1]} (consider self-hosting fonts)`);

console.log(`Scanned ${files.length} source files.`);
if (problems.length) {
  console.error(`\n${problems.length} problem(s):`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log("No problems found.");
