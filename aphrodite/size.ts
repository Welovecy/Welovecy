import { TOOLS, AREA_LINES } from "@/lib/ask/tools";
import fs from "node:fs";
const route = fs.readFileSync("/home/claude/welovecy/src/app/api/ask/route.ts", "utf8");
const rules = route.slice(route.indexOf("const RULES = `") + 15, route.indexOf("Area ids:")) + AREA_LINES;
const tools = JSON.stringify(TOOLS);
console.log(JSON.stringify({ rules_chars: rules.length, tools_chars: tools.length, approx_tokens_rules: Math.round(rules.length / 3.8), approx_tokens_tools: Math.round(tools.length / 3.3) }));
