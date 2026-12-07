"use client";

import { useEffect, useRef, useState } from "react";
import {
  Badge, Button, Chart, ClientOnly, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
  Field, Input, LogViewer, Progress, Skeleton, Stat, StatHelp, StatLabel, StatTrend, StatValue,
  Tabs, TabsContent, TabsList, TabsTrigger, toast, type LogLine,
} from "@yaykit/ui";

const routes = ["GET /v1/orders", "POST /v1/orders", "GET /v1/customers", "POST /v1/payments", "GET /v1/menu"];
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const traffic = days.map((d, i) => ({ day: d, ok: [18200, 19400, 21000, 20300, 24800, 27900, 22100][i]!, errors: [120, 98, 240, 130, 160, 410, 150][i]! }));
const latency = days.map((d, i) => ({ day: d, p50: [42, 40, 44, 41, 46, 51, 43][i]!, p95: [180, 172, 240, 190, 210, 320, 205][i]! }));

let seq = 0;
function makeLine(): LogLine {
  const r = Math.random();
  const route = routes[Math.floor(Math.random() * routes.length)]!;
  const ms = Math.round(20 + Math.random() * (r > 0.92 ? 1400 : 220));
  seq += 1;
  if (r > 0.96) return { id: `l${seq}`, at: new Date(), level: "error", source: route, message: `500 Internal error · ${ms} ms`, meta: { requestId: `req_${seq.toString(36)}`, error: "ConnectionTimeout: payments-db did not answer in 1000 ms", retry: true } };
  if (r > 0.88) return { id: `l${seq}`, at: new Date(), level: "warn", source: route, message: `429 Rate limited · key sk_test_…9f2c`, meta: { limit: "100/min", remaining: 0 } };
  if (r > 0.7) return { id: `l${seq}`, at: new Date(), level: "debug", source: "worker", message: `cache ${Math.random() > 0.5 ? "hit" : "miss"} menu:v42` };
  return { id: `l${seq}`, at: new Date(), level: "info", source: route, message: `${route.startsWith("POST") ? 201 : 200} OK · ${ms} ms`, meta: ms > 200 ? { requestId: `req_${seq.toString(36)}`, slow: true } : undefined };
}

interface Key { id: string; name: string; secret: string; created: string; lastUsed: string; mode: "test" | "live" }
interface Hook { id: string; url: string; events: string[]; on: boolean; deliveries: { at: string; code: number; ms: number }[] }

function Console() {
  const [lines, setLines] = useState<LogLine[]>(() => Array.from({ length: 24 }, makeLine));
  const [paused, setPaused] = useState(false);
  const [keys, setKeys] = useState<Key[]>([
    { id: "k1", name: "Website", secret: "sk_test_…9f2c", created: "12 Oct", lastUsed: "2 min ago", mode: "test" },
    { id: "k2", name: "iPad till", secret: "sk_test_…a81d", created: "3 Nov", lastUsed: "Yesterday", mode: "test" },
  ]);
  const [newKey, setNewKey] = useState<string | null>(null);
  const [keyName, setKeyName] = useState("");
  const [creating, setCreating] = useState(false);
  const [hooks, setHooks] = useState<Hook[]>([
    { id: "h1", url: "https://example.test/hooks/orders", events: ["order.created", "order.paid"], on: true, deliveries: [{ at: "09:41", code: 200, ms: 84 }, { at: "09:12", code: 200, ms: 91 }, { at: "08:55", code: 503, ms: 3000 }] },
  ]);
  const [testing, setTesting] = useState<string | null>(null);
  const timers = useRef<number[]>([]);
  const newKeyBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (paused) return;
    const t = window.setInterval(() => setLines((ls) => [...ls, makeLine()].slice(-400)), 1200);
    return () => clearInterval(t);
  }, [paused]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const sendTest = (h: Hook) => {
    setTesting(h.id);
    timers.current.push(window.setTimeout(() => {
      const ok = Math.random() > 0.25;
      const at = new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date());
      setHooks((hs) => hs.map((x) => (x.id === h.id ? { ...x, deliveries: [{ at, code: ok ? 200 : 500, ms: ok ? 70 + Math.round(Math.random() * 60) : 1200 }, ...x.deliveries].slice(0, 6) } : x)));
      setTesting(null);
      if (ok) toast.success("Test event delivered · 200 OK");
      else toast.danger("Test event failed · 500 from your server");
    }, 900));
  };

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-6">
      <header className="flex flex-wrap items-center gap-3">
        <h1 className="m-0 flex items-center gap-2 font-display text-xl font-extrabold"><span aria-hidden="true" className="grid size-8 place-items-center rounded-[10px] bg-fg text-canvas">⌁</span>Relay</h1>
        <Badge variant="sunny">Test mode</Badge>
        <span className="ms-auto text-sm text-fg-muted">Café Lavash · Orders API v1</span>
      </header>

      <Tabs defaultValue="overview">
        <TabsList aria-label="Console sections" className="max-w-full overflow-x-auto">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="logs">Logs</TabsTrigger>
          <TabsTrigger value="keys">API keys</TabsTrigger>
          <TabsTrigger value="webhooks">Webhooks</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="flex flex-col gap-6 pt-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { l: "Requests · 7 days", v: "154,000", t: <StatTrend direction="up">12%</StatTrend> },
              { l: "Error rate", v: "0.85%", t: <StatTrend direction="up" upIsGood={false}>0.2 pts</StatTrend> },
              { l: "p95 latency", v: "217 ms", t: <StatTrend direction="down" upIsGood={false}>8%</StatTrend> },
              { l: "Uptime · 30 days", v: "99.97%", t: <StatHelp>13 min down</StatHelp> },
            ].map((s) => (
              <Stat key={s.l} className="rounded-card border-2 border-line bg-surface p-4"><StatLabel>{s.l}</StatLabel><StatValue>{s.v}</StatValue>{s.t}</Stat>
            ))}
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <Chart className="min-w-0 rounded-card border-2 border-line bg-surface p-4" type="area" title="Requests per day" xKey="day" data={traffic} series={[{ key: "ok", label: "Requests" }]} showTableToggle />
            <Chart className="min-w-0 rounded-card border-2 border-line bg-surface p-4" type="line" title="Latency (ms)" xKey="day" data={latency} series={[{ key: "p50", label: "p50" }, { key: "p95", label: "p95" }]} showTableToggle />
            <Chart className="min-w-0 rounded-card border-2 border-line bg-surface p-4" type="bar" title="Failed requests per day" xKey="day" data={traffic} series={[{ key: "errors", label: "Failed" }]} showTableToggle />
          </div>
          <section aria-labelledby="usage" className="flex flex-col gap-3 rounded-card border-2 border-line bg-surface p-4">
            <h2 id="usage" className="m-0 text-base font-bold">Plan usage · resets 1 January</h2>
            {[{ l: "API requests", v: 154000, m: 250000 }, { l: "Webhook events", v: 8200, m: 10000 }, { l: "Log retention (GB)", v: 3.1, m: 5 }].map((u) => {
              const pct = Math.round((u.v / u.m) * 100);
              return (
                <div key={u.l} className="flex flex-col gap-1 text-sm">
                  <div className="flex justify-between gap-2"><span className="font-semibold">{u.l}</span><span className="text-fg-muted tabular-nums">{u.v.toLocaleString()} of {u.m.toLocaleString()}{pct >= 80 ? " · nearly full" : ""}</span></div>
                  <Progress value={pct} aria-label={u.l} aria-valuetext={`${pct}% used`} tone={pct >= 80 ? "sunny" : "mint"} />
                </div>
              );
            })}
          </section>
        </TabsContent>

        <TabsContent value="logs" className="pt-4">
          <LogViewer title="Live requests" live paused={paused} onPausedChange={setPaused} lines={lines} className="h-[32rem]" />
        </TabsContent>

        <TabsContent value="keys" className="flex flex-col gap-4 pt-4">
          <div className="flex flex-wrap items-center gap-3">
            <p className="m-0 flex-1 text-sm text-fg-muted">Keys let your apps call the API. Keep them secret — anyone with a key can act as you.</p>
            <Button ref={newKeyBtn} onClick={() => { setKeyName(""); setCreating(true); }}>+ New key</Button>
          </div>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {keys.map((k) => (
              <li key={k.id} className="flex flex-wrap items-center gap-3 rounded-card border-2 border-line bg-surface p-4 text-sm">
                <span className="min-w-0 flex-1"><strong className="block">{k.name}</strong><code className="text-fg-muted">{k.secret}</code></span>
                <span className="text-fg-muted">Created {k.created} · used {k.lastUsed}</span>
                <Button size="sm" variant="ghost" onClick={() => { setKeys((ks) => ks.filter((x) => x.id !== k.id)); toast(`Revoked “${k.name}”`, { action: { label: "Undo", onClick: () => setKeys((ks) => [...ks, k]) } }); }}>Revoke<span className="sr-only"> {k.name}</span></Button>
              </li>
            ))}
          </ul>
        </TabsContent>

        <TabsContent value="webhooks" className="flex flex-col gap-4 pt-4">
          {hooks.map((h) => (
            <section key={h.id} aria-label={`Webhook ${h.url}`} className="flex flex-col gap-3 rounded-card border-2 border-line bg-surface p-4">
              <div className="flex flex-wrap items-center gap-3">
                <code className="min-w-0 flex-1 break-all text-sm font-semibold">{h.url}</code>
                <Badge variant={h.on ? "mint" : "paper"}>{h.on ? "Enabled" : "Paused"}</Badge>
                <Button size="sm" variant="paper" onClick={() => setHooks((hs) => hs.map((x) => (x.id === h.id ? { ...x, on: !x.on } : x)))}>{h.on ? "Pause" : "Enable"}</Button>
                <Button size="sm" disabled={testing === h.id} onClick={() => sendTest(h)}>{testing === h.id ? "Sending…" : "Send test event"}</Button>
              </div>
              <p className="m-0 flex flex-wrap gap-1.5 text-sm">{h.events.map((e) => <code key={e} className="rounded-pill bg-sunken px-2 py-0.5">{e}</code>)}</p>
              <table className="w-full text-sm">
                <caption className="pb-2 text-start font-bold">Recent deliveries</caption>
                <thead><tr className="text-start text-fg-muted"><th className="py-1 text-start font-semibold">Time</th><th className="py-1 text-start font-semibold">Result</th><th className="py-1 text-end font-semibold">Took</th></tr></thead>
                <tbody>
                  {h.deliveries.map((d, i) => (
                    <tr key={i} className="border-t border-line">
                      <td className="py-1.5 tabular-nums">{d.at}</td>
                      <td className="py-1.5"><span className={d.code < 300 ? "text-success" : "text-danger"}><span aria-hidden="true">{d.code < 300 ? "✓ " : "✕ "}</span>{d.code}{d.code < 300 ? " OK" : " failed · retried"}</span></td>
                      <td className="py-1.5 text-end tabular-nums">{d.ms} ms</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          ))}
        </TabsContent>
      </Tabs>

      <p role="status" className="sr-only">{testing ? "Sending test event" : ""}</p>

      <Dialog open={creating || !!newKey} onOpenChange={(o) => { if (!o) { setCreating(false); setNewKey(null); } }}>
        <DialogContent onCloseAutoFocus={(e) => { e.preventDefault(); newKeyBtn.current?.focus(); }}>
          {newKey ? (
            <>
              <DialogHeader>
                <DialogTitle>Copy your new key</DialogTitle>
                <DialogDescription>You'll only see it once. Store it somewhere safe.</DialogDescription>
              </DialogHeader>
              <code className="break-all rounded-[12px] bg-sunken p-3 text-sm">{newKey}</code>
              <DialogFooter>
                <Button autoFocus variant="paper" onClick={() => { void navigator.clipboard?.writeText(newKey); toast.success("Copied"); }}>Copy</Button>
                <Button onClick={() => setNewKey(null)}>Done</Button>
              </DialogFooter>
            </>
          ) : (
            <form
              className="flex flex-col gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (!keyName.trim()) return;
                const rand = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, "0")).join("");
                const secret = `sk_test_${rand}`;
                setKeys((ks) => [...ks, { id: `k${Date.now()}`, name: keyName.trim(), secret: `sk_test_…${rand.slice(-4)}`, created: "Today", lastUsed: "never", mode: "test" }]);
                setCreating(false);
                setNewKey(secret);
              }}
            >
              <DialogHeader>
                <DialogTitle>New API key</DialogTitle>
                <DialogDescription>Test keys only work with test data.</DialogDescription>
              </DialogHeader>
              <Field label="Name" hint="Where you'll use it, e.g. “Delivery app”" required>
                <Input value={keyName} onChange={(e) => setKeyName(e.target.value)} autoFocus />
              </Field>
              <DialogFooter>
                <Button type="button" variant="ghost" onClick={() => setCreating(false)}>Cancel</Button>
                <Button type="submit" disabled={!keyName.trim()}>Create key</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}

export default function DevConsolePage() {
  return <ClientOnly fallback={<Skeleton className="mx-auto mt-8 h-[80dvh] max-w-6xl rounded-card" />}><Console /></ClientOnly>;
}
