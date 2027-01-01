import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export function review(input) {
  const issues = [];
  for (const component of ["ios", "android", "api"]) {
    const expected = input?.candidate?.[component];
    const actual = input?.reports?.[component];
    if (typeof expected !== "string" || !expected.trim()) {
      issues.push({ component, reason: "unknown_candidate" });
    } else if (!actual) {
      issues.push({ component, reason: "missing", expected });
    } else if (actual.revision !== expected) {
      issues.push({ component, reason: "wrong_revision", expected, observed: actual.revision });
    } else if (actual.status !== "passed") {
      issues.push({ component, reason: "not_passed", status: actual.status });
    }
  }
  return { decision: issues.length ? "stop" : "review", issues };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    if (process.argv.length !== 3) throw new Error("Expected one JSON file");
    const result = review(JSON.parse(readFileSync(process.argv[2], "utf8")));
    console.log(JSON.stringify(result, null, 2));
    process.exitCode = result.decision === "stop" ? 1 : 0;
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
