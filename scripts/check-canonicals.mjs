#!/usr/bin/env node
/**
 * Guard against the canonical-inheritance regression.
 *
 * Background: `app/layout.tsx` once declared `alternates.canonical` at the root.
 * App Router INHERITS that onto every page that doesn't override it, so 78 of
 * 138 pages emitted `<link rel="canonical" href="https://frameleads.com">` and
 * told Google to index the homepage instead of them.
 *
 * A page is compliant when it either:
 *   a) sets `canonical` inline, or
 *   b) exports metadata built by a helper in lib/seo/page-metadata.ts
 *      (every builder there sets a self-referencing canonical), or
 *   c) exports `generateMetadata` (the [slug] catchall does this per-tier).
 *
 * Run: node scripts/check-canonicals.mjs
 */
import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";

const HELPERS = [
  "staticPageMetadata",
  "serviceHubMetadata",
  "locationHubMetadata",
  "industryPillarMetadata",
  "moneyPageMetadata",
  "adPlatformMetadata",
];

const files = execSync("find app -name page.tsx", { encoding: "utf8" })
  .split("\n")
  .filter(Boolean)
  .sort();

const offenders = [];
for (const f of files) {
  const src = readFileSync(f, "utf8");
  const ok =
    src.includes("canonical") ||
    src.includes("generateMetadata") ||
    HELPERS.some((h) => src.includes(`${h}(`));
  if (!ok) offenders.push(f);
}

if (offenders.length) {
  console.error(
    `\n✗ ${offenders.length} page(s) declare no canonical and would inherit one:\n`
  );
  for (const f of offenders) console.error(`   ${f}`);
  console.error(
    `\nFix: export metadata using a builder from lib/seo/page-metadata.ts.\n`
  );
  process.exit(1);
}

console.log(`✓ all ${files.length} pages declare their own canonical`);
