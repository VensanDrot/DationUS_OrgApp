import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
const files = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? files(join(dir, entry.name))
      : entry.name.endsWith(".tsx")
        ? [join(dir, entry.name)]
        : [],
  );
test("native layout containers do not contain literal text or inline whitespace nodes", () => {
  const errors = [];
  for (const path of files("src")) {
    const source = ts.createSourceFile(
      path,
      readFileSync(path, "utf8"),
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX,
    );
    const visit = (node) => {
      if (
        ts.isJsxElement(node) &&
        /^(View|Pressable|ScrollView|Animated.View|Card)$/.test(
          node.openingElement.tagName.getText(source),
        )
      ) {
        for (const child of node.children) {
          const literal = ts.isJsxText(child)
            ? child.text.trim() ||
              (!child.text.includes("\n") && child.text.length)
            : ts.isJsxExpression(child) &&
              child.expression &&
              ts.isStringLiteral(child.expression) &&
              child.expression.text.length;
          if (literal)
            errors.push(
              `${path}:${source.getLineAndCharacterOfPosition(child.pos).line + 1}`,
            );
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
  assert.deepEqual(
    errors,
    [],
    "React Native requires text inside a Text/Label component",
  );
});
