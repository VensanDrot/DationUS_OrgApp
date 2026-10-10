/** Preserve numeric negatives while preventing formulas in untrusted text cells. */
export function reportCsv(rows: (string | number)[][]): string {
  return rows
    .map((row) =>
      row
        .map((value) => {
          // Normalize only for detection; preserve the original displayed name.
          const unsafe =
            typeof value === "string" &&
            (/^[\t\r\n]/.test(value) ||
              /^[=+@-]/.test(value.normalize("NFKC").trimStart()));
          const text = unsafe ? "'" + value : String(value);
          return '"' + text.replace(/"/g, '""') + '"';
        })
        .join(","),
    )
    .join("\r\n");
}
