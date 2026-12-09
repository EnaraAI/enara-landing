// Tiny admin viewer for live-call leads, served at
// GET /api/enara/admin/leads/view (unlisted, noindex). The API's CSP only
// allows same-origin scripts, so the script is served separately as
// view.js. The token field has no `name`, so even with JS off the browser
// can't submit it into a URL; with JS on it lives in one variable only.

export const LEADS_PAGE_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<title>Enara leads</title>
<style>
  :root { color-scheme: light; --ink:#0f1f3d; --muted:#5b6b85; --line:#dde3ee; --accent:#1f5fff; }
  * { box-sizing: border-box; }
  body { margin: 0; font: 14px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif; color: var(--ink); background: #f6f8fc; }
  main { max-width: 1100px; margin: 0 auto; padding: 24px 16px 48px; }
  h1 { font-size: 20px; margin: 0 0 4px; }
  p.sub { margin: 0 0 20px; color: var(--muted); }
  form { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; background: #fff; border: 1px solid var(--line); border-radius: 10px; padding: 14px; }
  input { flex: 1 1 260px; min-height: 40px; padding: 8px 12px; border: 1px solid var(--line); border-radius: 8px; font: inherit; }
  button { min-height: 40px; padding: 8px 14px; border: 0; border-radius: 8px; background: var(--accent); color: #fff; font: inherit; font-weight: 600; cursor: pointer; }
  button.secondary { background: #e8edf7; color: var(--ink); }
  #status { margin: 12px 0; color: var(--muted); }
  #status.error { color: #b42318; font-weight: 600; }
  #panel[hidden] { display: none; }
  .bar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: space-between; margin: 16px 0 10px; }
  .stat { font-weight: 600; }
  .wrap { overflow-x: auto; background: #fff; border: 1px solid var(--line); border-radius: 10px; }
  table { width: 100%; border-collapse: collapse; }
  th, td { text-align: left; padding: 9px 12px; border-bottom: 1px solid var(--line); white-space: nowrap; }
  th { font-size: 12px; text-transform: uppercase; letter-spacing: .04em; color: var(--muted); background: #fafbfe; }
  td.org { white-space: normal; min-width: 160px; }
  tr:last-child td { border-bottom: 0; }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
</style>
</head>
<body>
<main>
  <h1>Enara live-call leads</h1>
  <p class="sub">Visitors who left an email to start the live avatar call. Newest first. Months and days follow Cairo time.</p>
  <form id="unlock" method="post" action="#" autocomplete="off">
    <label for="token" class="sr">Admin token</label>
    <input id="token" type="password" placeholder="Admin token (ENARA_ADMIN_TOKEN)" autocomplete="off" required>
    <button type="submit">Show leads</button>
  </form>
  <p id="status" role="status"></p>
  <section id="panel" hidden>
    <div class="bar">
      <span class="stat" id="today"></span>
      <span>
        <button type="button" class="secondary" id="refresh">Refresh</button>
        <button type="button" class="secondary" id="csv">Download CSV</button>
        <button type="button" class="secondary" id="lock">Forget token</button>
      </span>
    </div>
    <div class="wrap">
      <table>
        <thead><tr><th>Time (UTC)</th><th>Email</th><th>School / organisation</th><th>Lang</th><th>Call # today</th><th>IP hash</th></tr></thead>
        <tbody id="rows"></tbody>
      </table>
    </div>
  </section>
</main>
<script src="./view.js"></script>
</body>
</html>
`;

export const LEADS_PAGE_SCRIPT = `(() => {
  let token = null;
  let leads = [];
  const $ = (id) => document.getElementById(id);
  const status = (text, isError) => { $("status").textContent = text; $("status").className = isError ? "error" : ""; };

  function render(data) {
    leads = data.leads || [];
    const u = data.usage || {};
    $("today").textContent = "Calls this month (" + u.month + "): " + u.callsThisMonth + " of " + u.monthlyCap
      + " · Today (" + u.day + "): " + u.callsToday + " of " + u.dailyCap
      + " · Live now: " + (u.callLiveNow ? "yes" : "no") + " · " + leads.length + " leads shown";
    const body = $("rows");
    body.replaceChildren();
    for (const lead of leads) {
      const tr = document.createElement("tr");
      const cells = [String(lead.ts || "").replace("T", " ").slice(0, 19), lead.email, lead.org || "", lead.language, lead.callNumberForEmailToday, lead.ipHash];
      cells.forEach((value, i) => {
        const td = document.createElement("td");
        if (i === 2) td.className = "org";
        td.textContent = value == null ? "" : String(value);
        tr.appendChild(td);
      });
      body.appendChild(tr);
    }
    $("panel").hidden = false;
  }

  async function load() {
    if (!token) return;
    status("Loading…");
    try {
      const res = await fetch("../leads?limit=2000", { headers: { "x-admin-token": token }, cache: "no-store" });
      if (res.status === 401) { token = null; $("panel").hidden = true; status("Wrong token.", true); return; }
      if (res.status === 503) { token = null; status("ENARA_ADMIN_TOKEN is not set on the server.", true); return; }
      if (!res.ok) { status("Request failed (" + res.status + ").", true); return; }
      render(await res.json());
      status("");
    } catch {
      status("Couldn't reach the server.", true);
    }
  }

  $("unlock").addEventListener("submit", (e) => {
    e.preventDefault();
    token = $("token").value;
    $("token").value = "";
    load();
  });
  $("refresh").addEventListener("click", load);
  $("lock").addEventListener("click", () => { token = null; leads = []; $("rows").replaceChildren(); $("panel").hidden = true; status("Token forgotten."); });
  $("csv").addEventListener("click", () => {
    const head = ["ts", "email", "org", "language", "callNumberForEmailToday", "ipHash"];
    // A leading = + - @ would make a spreadsheet run the cell as a formula.
    const esc = (v) => { let s = String(v == null ? "" : v); if (/^[=+\\-@]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
    const csv = [head.join(",")].concat(leads.map((l) => head.map((k) => esc(l[k])).join(","))).join("\\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "enara-leads.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  });
})();
`;
