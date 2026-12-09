// Live avatar call: email gate, daily caps, leads file and admin viewer.
// Anam is never called for real here: global fetch is stubbed.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import express from "express";
import request from "supertest";
import { mkdtempSync, readFileSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

// env.js reads process.env at import time, so set what it needs first.
process.env.ENARA_ADMIN_TOKEN = "test-admin-token";
const { createEnaraRouter } = await import("../src/routes/enara.js");
const { createLiveCallGate, emailCapKey } = await import("../src/services/liveCallGate.js");

const FAKE_ANAM_TOKEN = "anam-session-token-SHOULD-NOT-BE-LOGGED";

let dir;
let fetchMock;
let gate;
let clock;

function makeGate(overrides = {}) {
  return createLiveCallGate({
    countersPath: path.join(dir, "counters.json"),
    leadsPath: path.join(dir, "nested", "leads.jsonl"),
    dailyCap: 10,
    perEmailCap: 2,
    perIpCap: 2,
    hashKey: "k",
    now: () => clock,
    ...overrides,
  });
}

function makeApp(liveCallGate = gate) {
  const app = express();
  app.set("trust proxy", 1);
  app.use(express.json());
  app.use((req, _res, next) => { req.correlationId = "test"; next(); });
  app.use("/api/enara", createEnaraRouter({ getRetrievalEngine: () => null, rebuildKnowledgeBase: async () => ({}), liveCallGate }));
  app.use((err, req, res, _next) => {
    const status = err.code === "ANAM_NOT_CONFIGURED" || err.code === "ANAM_SESSION_FAILED" ? 503 : 500;
    res.status(status).json({ error: { code: err.code } });
  });
  return app;
}

const body = (extra = {}) => ({ email: "teacher@school.org", org: "Cairo School", consent: true, language: "en", clientSessionId: "tab-1", ...extra });
const start = (app, payload, ip = "203.0.113.1") =>
  request(app).post("/api/enara/avatar/session").set("X-Forwarded-For", ip).send(payload);

beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), "enara-livecall-"));
  clock = new Date("2026-12-09T10:00:00Z");
  process.env.ANAM_API_KEY = "test-key";
  process.env.ANAM_AVATAR_ID = "test-avatar";
  fetchMock = vi.fn(async () => ({ ok: true, json: async () => ({ sessionToken: FAKE_ANAM_TOKEN }) }));
  vi.stubGlobal("fetch", fetchMock);
  gate = makeGate();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  delete process.env.ANAM_API_KEY;
  delete process.env.ANAM_AVATAR_ID;
  rmSync(dir, { recursive: true, force: true });
});

describe("POST /avatar/session validation", () => {
  it.each([
    ["missing email", { email: undefined }],
    ["malformed email", { email: "not-an-email" }],
    ["no consent", { consent: false }],
    ["unknown language", { language: "fr" }],
    ["overlong org", { org: "x".repeat(201) }],
  ])("rejects %s with 400 and never calls Anam", async (_name, extra) => {
    const res = await start(makeApp(), body(extra));
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("accepts a valid request, normalizes the email and caps the Anam session server-side", async () => {
    const res = await start(makeApp(), body({ email: "  Teacher@School.ORG " }));
    expect(res.status).toBe(200);
    expect(res.body.sessionToken).toBe(FAKE_ANAM_TOKEN);
    expect(res.body.maxCallSeconds).toBe(180);
    expect(res.body.idleSeconds).toBe(30);

    const sent = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(sent.maxSessions).toBe(1);
    expect(sent.personaConfig.maxSessionLengthSeconds).toBe(180);
  });

  it("returns 503 without counting a call when Anam is not configured", async () => {
    delete process.env.ANAM_API_KEY;
    const res = await start(makeApp(), body());
    expect(res.status).toBe(503);
    expect(gate.stats().callsToday).toBe(0);
  });
});

describe("leads", () => {
  it("writes one lead line per accepted call and never logs the Anam token", async () => {
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
    await start(makeApp(), body({ language: "ar" }));

    const lines = readFileSync(path.join(dir, "nested", "leads.jsonl"), "utf-8").trim().split("\n");
    expect(lines).toHaveLength(1);
    const lead = JSON.parse(lines[0]);
    expect(lead).toMatchObject({ email: "teacher@school.org", org: "Cairo School", language: "ar", callNumberForEmailToday: 1 });
    expect(lead.ipHash).toMatch(/^[0-9a-f]{16}$/);
    expect(lead.ts).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(lines[0]).not.toContain("203.0.113.1");

    const logged = logSpy.mock.calls.flat().join("\n");
    expect(logged).toContain("live_call_lead");
    expect(logged).not.toContain(FAKE_ANAM_TOKEN);
    expect(readFileSync(path.join(dir, "nested", "leads.jsonl"), "utf-8")).not.toContain(FAKE_ANAM_TOKEN);
  });

  it("does not write a lead when a call is refused", async () => {
    const app = makeApp();
    vi.spyOn(console, "log").mockImplementation(() => {});
    await start(app, body());
    await start(app, body());
    await start(app, body());
    expect(gate.readLeads()).toHaveLength(2);
  });
});

describe("caps", () => {
  beforeEach(() => vi.spyOn(console, "log").mockImplementation(() => {}));

  it("allows 2 calls per email per day, including via a +tag alias or another device", async () => {
    const app = makeApp();
    expect((await start(app, body(), "198.51.100.1")).status).toBe(200);
    expect((await start(app, body({ email: "teacher+2@school.org" }), "198.51.100.2")).status).toBe(200);
    const third = await start(app, body({ email: "TEACHER@school.org" }), "198.51.100.3");
    expect(third.status).toBe(429);
    expect(third.body.error.code).toBe("LIVE_CALL_EMAIL_LIMIT");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("allows 2 calls per IP per day across different emails", async () => {
    const app = makeApp();
    expect((await start(app, body({ email: "a@x.org" }))).status).toBe(200);
    expect((await start(app, body({ email: "b@x.org" }))).status).toBe(200);
    const third = await start(app, body({ email: "c@x.org" }));
    expect(third.status).toBe(429);
    expect(third.body.error.code).toBe("LIVE_CALL_IP_LIMIT");
  });

  it("stops everyone once the global daily cap is reached", async () => {
    const app = makeApp();
    for (let i = 0; i < 10; i++) {
      expect((await start(app, body({ email: `u${i}@x.org` }), `192.0.2.${i}`)).status).toBe(200);
    }
    const eleventh = await start(app, body({ email: "late@x.org" }), "192.0.2.200");
    expect(eleventh.status).toBe(429);
    expect(eleventh.body.error.code).toBe("LIVE_CALL_DAILY_LIMIT");
    expect(fetchMock).toHaveBeenCalledTimes(10);
  });

  it("honours a configured global cap", async () => {
    const app = makeApp(makeGate({ dailyCap: 1 }));
    expect((await start(app, body({ email: "a@x.org" }), "192.0.2.1")).status).toBe(200);
    expect((await start(app, body({ email: "b@x.org" }), "192.0.2.2")).body.error.code).toBe("LIVE_CALL_DAILY_LIMIT");
  });

  it("reusing the same clientSessionId never bypasses the caps", async () => {
    const app = makeApp();
    await start(app, body({ clientSessionId: "same" }));
    await start(app, body({ clientSessionId: "same" }));
    const res = await start(app, body({ clientSessionId: "same" }));
    expect(res.status).toBe(429);
    expect(gate.stats().callsToday).toBe(2);
  });

  it("gives the slot back when Anam fails to start the session", async () => {
    fetchMock.mockResolvedValueOnce({ ok: false, status: 500, json: async () => ({}) });
    vi.spyOn(console, "error").mockImplementation(() => {});
    const app = makeApp();
    expect((await start(app, body())).status).toBe(503);
    expect(gate.stats().callsToday).toBe(0);
    expect((await start(app, body())).status).toBe(200);
    expect((await start(app, body())).status).toBe(200);
  });

  it("keeps the day's counts across a restart (counters file) and resets on a new UTC day", async () => {
    await start(makeApp(), body());
    await start(makeApp(), body());
    expect(existsSync(path.join(dir, "counters.json"))).toBe(true);
    expect(readFileSync(path.join(dir, "counters.json"), "utf-8")).not.toContain("teacher");

    const restarted = makeApp(makeGate()); // fresh process, same file
    expect((await start(restarted, body())).body.error.code).toBe("LIVE_CALL_EMAIL_LIMIT");

    clock = new Date("2026-12-10T00:00:01Z");
    expect((await start(restarted, body())).status).toBe(200);
  });

  it("treats a missing or corrupt counters file as a fresh day", () => {
    const g = makeGate({ countersPath: path.join(dir, "does-not-exist", "c.json") });
    expect(g.reserve({ email: "a@x.org", ip: "1.1.1.1" }).ok).toBe(true);
  });

  it("normalizes email cap keys", () => {
    expect(emailCapKey(" A.B+promo@X.org ")).toBe("a.b@x.org");
  });
});

describe("admin leads", () => {
  beforeEach(() => vi.spyOn(console, "log").mockImplementation(() => {}));

  it("refuses without the admin token and returns leads with it", async () => {
    const app = makeApp();
    await start(app, body());

    expect((await request(app).get("/api/enara/admin/leads")).status).toBe(401);
    expect((await request(app).get("/api/enara/admin/leads").set("x-admin-token", "wrong")).status).toBe(401);

    const ok = await request(app).get("/api/enara/admin/leads").set("x-admin-token", "test-admin-token");
    expect(ok.status).toBe(200);
    expect(ok.headers["cache-control"]).toBe("no-store");
    expect(ok.body.leads[0].email).toBe("teacher@school.org");
    expect(ok.body.today).toMatchObject({ callsToday: 1, dailyCap: 10 });
  });

  it("serves the viewer page without any data or token in it", async () => {
    const app = makeApp();
    await start(app, body());
    const page = await request(app).get("/api/enara/admin/leads/view");
    expect(page.status).toBe(200);
    expect(page.headers["content-type"]).toMatch(/html/);
    expect(page.headers["x-robots-tag"]).toMatch(/noindex/);
    expect(page.text).not.toContain("teacher@school.org");
    expect(page.text).not.toContain("test-admin-token");
    // the token field has no name, so a no-JS submit can't put it in a URL
    expect(page.text).toMatch(/<input id="token" type="password"(?![^>]*name=)/);

    const script = await request(app).get("/api/enara/admin/leads/view.js");
    expect(script.status).toBe(200);
    expect(script.text).toContain('"x-admin-token": token');
    expect(script.text).not.toMatch(/localStorage|sessionStorage|location\.(search|hash)/);
  });
});
