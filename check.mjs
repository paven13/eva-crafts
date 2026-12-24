// Run after editing products.js:  node check.mjs
import assert from "node:assert";
import { readFileSync, existsSync } from "node:fs";
import { runInNewContext } from "node:vm";
const dir = new URL("./", import.meta.url);
const { P, C, O } = runInNewContext(readFileSync(new URL("products.js", dir), "utf8") + ";({P:PRODUCTS,C:CATEGORIES,O:OCCASIONS})");
for (const p of P) {
  assert(existsSync(new URL(`img/${p.img}.webp`, dir)), `missing photo img/${p.img}.webp`);
  assert(C[p.cat], `${p.name}: unknown category ${p.cat}`);
  assert(p.name && p.about, `${p.img}: needs a name and about text`);
  assert(p.price === null || (Number.isFinite(p.price) && p.price > 0), `${p.name}: price must be null or a number`);
}
assert.equal(new Set(P.map((p) => p.img)).size, P.length, "a photo is listed twice");
for (const c of Object.keys(C)) assert(P.some((p) => p.cat === c), `no gifts in ${c}`);
for (const [name, imgs] of Object.entries(O)) for (const i of imgs) assert(P.some((p) => p.img === i), `${name}: no gift with photo ${i}`);
console.log(`ok: ${P.length} gifts in ${Object.keys(C).length} categories`);
