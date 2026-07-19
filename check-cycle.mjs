import { readdirSync, readFileSync } from "node:fs";

const dir = "dist/client/_next/static/chunks/";
const files = readdirSync(dir).filter((f) => f.endsWith(".js"));
const src = new Map(files.map((f) => [f, readFileSync(dir + f, "utf8")]));

const importsOf = (f) =>
  files.filter(
    (g) =>
      g !== f &&
      src.get(f).split("\n").some((l) => l.startsWith("import") && l.includes(g.replace(".js", ""))),
  );

let cycle = null;
for (const a of files) {
  for (const b of importsOf(a)) {
    if (importsOf(b).includes(a)) cycle = [a, b];
  }
}

const idx = files.find((f) => /^index-/.test(f));
const nav = files.find((f) => /^navigation-/.test(f) && !f.includes("errors"));
console.log("chunks:", files.length, "| navigation chunk:", nav ?? "(none)");
console.log(cycle ? `CYCLE: ${cycle[0]} <-> ${cycle[1]}` : "NO CYCLE");
process.exit(cycle ? 0 : 1);
