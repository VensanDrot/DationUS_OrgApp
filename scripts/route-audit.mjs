import { readFileSync, readdirSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve, relative, dirname } from "node:path";
import ts from "typescript";
export const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export function nativePaths(dir = resolve(root, "src/app")) {
  const out = [];
  function walk(folder) {
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
      const file = resolve(folder, entry.name);
      if (entry.isDirectory()) walk(file);
      else if (/\.tsx$/.test(file) && entry.name !== "_layout.tsx")
        out.push(
          "/" +
            relative(dir, file)
              .replace(/\.tsx$/, "")
              .replace(/(^|\/)index$/, ""),
        );
    }
  }
  walk(dir);
  return out;
}
export function hasNativeRoute(route, paths = nativePaths()) {
  const parts = route.split("/").filter(Boolean);
  return paths.some((path) => {
    const actual = path.split("/").filter(Boolean);
    return (
      parts.length === actual.length &&
      actual.every((part, i) => /^\[[^/]+\]$/.test(part) || part === parts[i])
    );
  });
}
export function websitePaths(source) {
  const ast = ts.createSourceFile(
      "routes.tsx",
      source,
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX,
    ),
    paths = [];
  function visit(node) {
    if (
      ts.isPropertyAssignment(node) &&
      node.name.getText(ast) === "path" &&
      ts.isStringLiteral(node.initializer)
    ) {
      const path = node.initializer.text;
      paths.push(path === "*" || path.startsWith("/") ? path : "/" + path);
    }
    ts.forEachChild(node, visit);
  }
  visit(ast);
  return paths.sort();
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const source = resolve(
    process.env.ORG_WEBSITE_PATH || resolve(root, "../DationUS_OrgPlatform"),
    "src/routes/AppRoutes.tsx",
  );
  if (!existsSync(source))
    throw new Error(
      "Org website checkout missing. Set ORG_WEBSITE_PATH to run the source comparison.",
    );
  const inventory = JSON.parse(
    readFileSync(resolve(root, "docs/WEB_ROUTE_INVENTORY.json"), "utf8"),
  );
  const actual = websitePaths(readFileSync(source, "utf8")),
    tracked = inventory.routes.map((r) => r.path).sort();
  const errors = [
    ...actual
      .filter((p) => !tracked.includes(p))
      .map((p) => "Untracked website route: " + p),
    ...tracked
      .filter((p) => !actual.includes(p))
      .map((p) => "Stale inventory route: " + p),
    ...inventory.routes
      .filter((r) => r.native_route && !hasNativeRoute(r.native_route))
      .map((r) => "Missing native destination: " + r.native_route),
  ];
  if (new Set(tracked).size !== tracked.length)
    errors.push("Duplicate tracked routes");
  if (errors.length) {
    console.error(errors.join("\n"));
    process.exitCode = 1;
  } else
    console.log(
      `${actual.length} website routes accounted for; ${inventory.routes.filter((r) => r.native_route).length} mapped to existing native destinations. ${inventory.routes.filter((r) => !r.native_route).length} routes still have no destination. ${inventory.routes.filter((r) => r.native_status.startsWith("browser handoff")).length} destinations are browser handoffs, not native customer features. Feature and device acceptance remain separate.`,
    );
}
