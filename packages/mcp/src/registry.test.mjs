import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { checkUsage, primitiveSourceText, primitiveText, find, loadRegistry, search, pieceText, suggest, templateText, themeText } from "./registry.mjs";
import { handleMcpRequest } from "./http.mjs";
import { registerTools } from "./tools.mjs";

const reg = await loadRegistry(fileURLToPath(new URL("./fixture.registry.json", import.meta.url)));

test("search finds the obvious thing first", () => {
  assert.equal(search(reg, "date picker")[0].slug, "date-picker");
  assert.equal(search(reg, "crm", "template")[0].kind, "template");
  assert.equal(search(reg, "dashboard", "template")[0].slug, "dashboard");
  assert.deepEqual(search(reg, "qwxzzy"), []);
});

test("primitive text has the import, examples and props", () => {
  assert.match(primitiveText(find(reg, "primitive", "gauge")), /\| `zones` \|/);
  const t = primitiveText(find(reg, "primitive", "kanban"));
  assert.match(t, /import \{ Kanban \} from "@yaykit\/ui";/);
  assert.match(t, /## Examples/);
});

test("sections are found by what they're for, and come as one file", () => {
  assert.equal(search(reg, "pricing", "section")[0].slug, "live-receipt");
  assert.ok(suggest(reg, "landing page with a pricing calculator").sections.some((s) => s.slug === "live-receipt"));
  assert.match(pieceText("section", find(reg, "section", "live-receipt")), /components\/sections\/live-receipt\.tsx[\s\S]*export default (?:function )?LiveReceipt/);
  assert.equal(search(reg, "smart home", "screen")[0].slug, "fuse-box");
  assert.match(pieceText("screen", find(reg, "screen", "fuse-box")), /components\/screens\/fuse-box\.tsx/);
  assert.deepEqual(search({ ...reg, sections: undefined }, "receipt", "section"), [], "older registries have no sections");
});

test("template lists then returns files", () => {
  const tpl = find(reg, "template", "crm");
  assert.match(templateText(tpl), /_lib\/config\.ts/);
  assert.match(templateText(tpl, "_lib/config.ts"), /export const BASE/);
});

test("primitive source gives the own file in full and lists helpers to fetch", () => {
  const gauge = find(reg, "primitive", "gauge");
  const t = primitiveSourceText(reg, gauge);
  assert.match(t, /## components\/charts\.tsx \(\d+ lines\)/);
  assert.match(t, /export (?:function|const) Gauge/);
  assert.match(t, /- lib\/cn\.ts \(\d+ lines\)/);
  assert.doesNotMatch(t, /export (?:function|const) cn\b/, "helpers aren't inlined");
  assert.match(primitiveSourceText(reg, gauge, "lib/cn.ts"), /export (?:function|const) cn\b/);
  assert.match(primitiveSourceText(reg, gauge, "nope.ts"), /doesn't use "nope.ts"/);
});

test("theme lists palettes and returns one palette's overrides", () => {
  assert.match(themeText(reg), /Palettes: sticker, riso/);
  assert.match(themeText(reg, "riso"), /data-palette="riso"/);
  assert.match(themeText(reg, "nope"), /No palette "nope"/);
});

test("suggest maps a description to pieces, using synonyms", () => {
  const s = suggest(reg, "dashboard page with a table of orders and a pie chart");
  assert.ok(s.templates.some((t) => t.slug === "dashboard"));
  assert.ok(s.primitives.some((c) => c.slug === "data-table"));
  assert.ok(s.primitives.some((c) => c.slug === "donut-chart")); // "pie" is a synonym
  assert.equal(suggest(reg, "the a with"), null);
});

test("check_usage flags unknown names and missing accessible names", () => {
  const issues = checkUsage(
    reg,
    `import { Gauge, DataTabel, IconButton, Input } from "@yaykit/ui";
<Gauge value={4} />
<IconButton onClick={() => go(a > b)}><Star /></IconButton>
<Input placeholder="Email" />
<Gauge title="Score" value={2} />`,
  );
  const text = issues.map((i) => i.text).join("\n");
  assert.match(text, /`DataTabel` isn't exported/);
  assert.match(text, /<Gauge> needs `title`/);
  assert.match(text, /<IconButton> needs `aria-label`/);
  assert.match(text, /<Input> has no label/);
  assert.equal(issues.filter((i) => i.text.startsWith("<Gauge>")).length, 1, "the titled Gauge is fine");
  assert.deepEqual(checkUsage(reg, `import { Button } from "@yaykit/ui";\n<Button>Save</Button>`), []);
});

test("every tool is registered", () => {
  const server = new McpServer({ name: "t", version: "0" });
  registerTools(server, async () => reg);
  const names = Object.keys(server._registeredTools).sort();
  assert.deepEqual(names, ["browse", "check_usage", "get_helper", "get_primitive", "get_primitive_source", "get_screen", "get_section", "get_setup", "get_template", "get_theme", "search", "suggest"]);
});

test("the hosted HTTP handler speaks MCP", async () => {
  const post = (body) =>
    handleMcpRequest(
      new Request("http://localhost/api/mcp", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
        body: JSON.stringify(body),
      }),
      async () => reg,
    );
  const init = await post({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "test", version: "1" } } });
  assert.equal(init.status, 200);
  assert.equal((await init.json()).result.serverInfo.name, "yaykit");
  const list = await post({ jsonrpc: "2.0", id: 2, method: "tools/list" });
  assert.equal((await list.json()).result.tools.length, 12);
  const call = await post({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "search", arguments: { query: "date picker" } } });
  assert.match((await call.json()).result.content[0].text, /date-picker/);
});
