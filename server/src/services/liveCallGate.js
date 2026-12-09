// Caps and lead capture for the live avatar call (Anam). The Anam Free plan
// has 30 session minutes a month, one concurrent session and a 3-minute max
// session, so each call is counted against: a monthly budget, a small daily
// total, per email and per IP a day. Days and months follow Africa/Cairo.
// Only one call may be live at a time ("busy" below).
//
// Counters live in a small JSON file so a process restart keeps the counts.
// A deploy that wipes the file resets them — accepted.
// The counters file holds only keyed hashes (no emails, no IPs). Leads are
// appended to a JSON-lines file that only the admin endpoint reads.
//
// Everything here is synchronous on purpose: check-and-increment can't
// interleave between two concurrent requests in one Node process.

import { createHmac, randomBytes } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";

export const BUSY_CODE = "LIVE_CALL_BUSY";

export const LIMIT_CODES = {
  monthly: "LIVE_CALL_MONTHLY_LIMIT",
  daily: "LIVE_CALL_DAILY_LIMIT",
  email: "LIVE_CALL_EMAIL_LIMIT",
  ip: "LIVE_CALL_IP_LIMIT",
};

// "Name+tag@x.com" and "name@x.com" are the same inbox, so they share a cap.
export function emailCapKey(email) {
  const [local, domain] = email.trim().toLowerCase().split("@");
  return `${local.split("+")[0]}@${domain}`;
}

const cairoDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit" });

// "YYYY-MM-DD" in Cairo local time.
export function cairoDay(date) {
  return cairoDate.format(date);
}

function emptyDay(c, day) {
  c.day = day;
  c.daily = 0;
  c.email = {};
  c.ip = {};
}

function ensureDir(filePath) {
  mkdirSync(path.dirname(filePath), { recursive: true, mode: 0o700 });
}

export function createLiveCallGate({
  countersPath,
  leadsPath,
  monthlyCap,
  dailyCap,
  perEmailCap,
  perIpCap,
  // How long a handed-out call holds the single live slot if the browser
  // never reports that it ended (max call length plus time to connect).
  busyHoldSeconds,
  hashKey,
  now = () => new Date(),
}) {
  let counters = null;
  // The one live call: { id, until }. In memory only; a restart frees it.
  let activeCall = null;

  const hash = (value) => createHmac("sha256", hashKey || "enara-live-call").update(value).digest("hex").slice(0, 16);

  function load() {
    const today = cairoDay(now());
    const month = today.slice(0, 7);
    if (!counters) {
      try {
        const parsed = JSON.parse(readFileSync(countersPath, "utf-8"));
        counters = parsed && typeof parsed === "object" && parsed.day && parsed.month ? parsed : null;
      } catch {
        counters = null;
      }
      if (!counters) {
        counters = { month, monthly: 0 };
        emptyDay(counters, today);
      }
    }
    if (counters.month !== month) {
      counters.month = month;
      counters.monthly = 0;
    }
    if (counters.day !== today) emptyDay(counters, today);
    return counters;
  }

  function save() {
    try {
      ensureDir(countersPath);
      const tmp = `${countersPath}.tmp`;
      writeFileSync(tmp, JSON.stringify(counters), { mode: 0o600 });
      renameSync(tmp, countersPath);
    } catch (err) {
      // Caps still hold in memory for this process; only restart-durability is lost.
      console.error(JSON.stringify({ event: "live_call_counters_write_failed", message: err.message }));
    }
  }

  function bump(c, emailKey, ipKey, delta) {
    c.monthly = Math.max(0, c.monthly + delta);
    c.daily = Math.max(0, c.daily + delta);
    c.email[emailKey] = Math.max(0, (c.email[emailKey] || 0) + delta);
    c.ip[ipKey] = Math.max(0, (c.ip[ipKey] || 0) + delta);
  }

  return {
    ipHash: (ip) => hash(`ip:${ip || "unknown"}`),

    // Takes the live slot and one call from every cap, or says why not.
    // Counted immediately so concurrent requests can't both slip under a
    // cap; call release() if the Anam session then fails to start, and
    // end(callId) when the visitor's call is over to free the live slot.
    reserve({ email, ip }) {
      const c = load();
      const emailKey = hash(`email:${emailCapKey(email)}`);
      const ipKey = hash(`ip:${ip || "unknown"}`);

      if (c.monthly >= monthlyCap) return { ok: false, code: LIMIT_CODES.monthly };
      if (c.daily >= dailyCap) return { ok: false, code: LIMIT_CODES.daily };
      if ((c.email[emailKey] || 0) >= perEmailCap) return { ok: false, code: LIMIT_CODES.email };
      if ((c.ip[ipKey] || 0) >= perIpCap) return { ok: false, code: LIMIT_CODES.ip };
      // Checked last so a visitor who is over a cap hears about the cap.
      if (activeCall && activeCall.until > now().getTime()) return { ok: false, code: BUSY_CODE };

      bump(c, emailKey, ipKey, 1);
      save();
      const callId = randomBytes(16).toString("hex");
      activeCall = { id: callId, until: now().getTime() + busyHoldSeconds * 1000 };
      const day = c.day;
      let released = false;
      return {
        ok: true,
        callId,
        emailCount: c.email[emailKey],
        release() {
          if (released) return;
          released = true;
          if (activeCall?.id === callId) activeCall = null;
          const current = load();
          if (current.day !== day) return; // the day rolled over; nothing to undo
          bump(current, emailKey, ipKey, -1);
          save();
        },
      };
    },

    // Frees the live slot early when the visitor's call ends. Only the
    // holder of the random callId can do this; an unknown id is ignored.
    end(callId) {
      if (activeCall && activeCall.id === callId) {
        activeCall = null;
        return true;
      }
      return false;
    },

    recordLead(lead) {
      ensureDir(leadsPath);
      appendFileSync(leadsPath, `${JSON.stringify(lead)}\n`, { mode: 0o600 });
    },

    readLeads({ limit = 500 } = {}) {
      if (!existsSync(leadsPath)) return [];
      const lines = readFileSync(leadsPath, "utf-8").split("\n").filter(Boolean);
      const leads = [];
      for (const line of lines.slice(-limit).reverse()) {
        try {
          leads.push(JSON.parse(line));
        } catch {
          // skip a torn line (e.g. a crash mid-write)
        }
      }
      return leads;
    },

    stats() {
      const c = load();
      return {
        timeZone: "Africa/Cairo",
        day: c.day,
        month: c.month,
        callsToday: c.daily,
        callsThisMonth: c.monthly,
        monthlyCap,
        dailyCap,
        perEmailCap,
        perIpCap,
        callLiveNow: Boolean(activeCall && activeCall.until > now().getTime()),
      };
    },
  };
}
