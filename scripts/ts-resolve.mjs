/**
 * Lets `node --experimental-strip-types` run the app's TypeScript directly.
 *
 * The source uses extensionless imports ("./providers") and the "@/" alias,
 * both of which Next resolves at build time and plain Node does not. This
 * hook teaches the resolver those two rules so a test can import the real
 * modules rather than a copy of them — a test against a copy proves nothing.
 */
import { existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, resolve as resolvePath } from "node:path";

const SRC = resolvePath(process.cwd(), "src");

export async function resolve(specifier, context, nextResolve) {
  let spec = specifier;

  if (spec.startsWith("@/")) {
    spec = pathToFileURL(resolvePath(SRC, spec.slice(2))).href;
  }

  const isRelative = spec.startsWith("./") || spec.startsWith("../");
  const isFileUrl = spec.startsWith("file://");

  if ((isRelative || isFileUrl) && !/\.[cm]?[jt]sx?$/.test(spec)) {
    const base = isFileUrl
      ? fileURLToPath(spec)
      : resolvePath(dirname(fileURLToPath(context.parentURL)), spec);
    for (const candidate of [`${base}.ts`, `${base}.tsx`, `${base}/index.ts`]) {
      if (existsSync(candidate)) return nextResolve(pathToFileURL(candidate).href, context);
    }
  }

  return nextResolve(spec, context);
}
