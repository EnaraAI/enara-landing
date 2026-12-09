// Daily caps and lead capture for the live avatar call (Anam). Every Anam
// session burns minutes on a small plan, so each call is counted against
// three limits: per email, per IP and a global daily total.
//
// Counters live in a small JSON file so a process restart keeps the day's
// counts. A deploy that wipes the file resets that day's counts — accepted.
// The counters file holds only keyed hashes (no emails, no IPs). Leads are
// appended to a JSON-lines file that only the admin endpoint reads.
//
// Everything here is synchronous on purpose: check-and-increment can't
// interleave between two concurrent requests in one Node process.

import { createHmac } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";

export const LIMIT_CODES = {
  daily: "LIVE_CALL_DAILY_LIMIT",
  email: "LIVE_CALL_EMAIL_LIMIT",
  ip: "LIVE_CALL_IP_LIMIT",
};

// "Name+tag@x.com" and "name@x.com" are the same inbox, so they share a cap.
export function emailCapKey(email) {
  const [local, domain] = email.trim().toLowerCase().split("@");
  return `${local.split("+")[0]}@${domain}`;
}

function utcDay(date) {
  return date.toISOString().slice(0, 10);
}

function emptyCounters(day) {
  return { day, global: 0, email: {}, ip: {} };
}

function ensureDir(filePath) {
  mkdirSync(path.dirname(filePath), { recursive: true, mode: 0o700 });
}

export function createLiveCallGate({
  countersPath,
  leadsPath,
  dailyCap,
  perEmailCap,
  perIpCap,
  hashKey,
  now = () => new Date(),
}) {
  let counters = null;

  const hash = (value) => createHmac("sha256", hashKey || "enara-live-call").update(value).digest("hex").slice(0, 16);

  function load() {
    const today = utcDay(now());
    if (!counters) {
      try {
        const parsed = JSON.parse(readFileSync(countersPath, "utf-8"));
        counters = parsed && typeof parsed === "object" && parsed.day ? parsed : emptyCounters(today);
      } catch {
        counters = emptyCounters(today);
      }
    }
    if (counters.day !== today) counters = emptyCounters(today);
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
    c.global = Math.max(0, c.global + delta);
    c.email[emailKey] = Math.max(0, (c.email[emailKey] || 0) + delta);
    c.ip[ipKey] = Math.max(0, (c.ip[ipKey] || 0) + delta);
  }

  return {
    ipHash: (ip) => hash(`ip:${ip || "unknown"}`),

    // Takes a slot for one call or says which cap is full. The slot is
    // counted immediately so concurrent requests can't both slip under a
    // cap; call release() if the Anam session then fails to start.
    reserve({ email, ip }) {
      const c = load();
      const emailKey = hash(`email:${emailCapKey(email)}`);
      const ipKey = hash(`ip:${ip || "unknown"}`);

      if (c.global >= dailyCap) return { ok: false, code: LIMIT_CODES.daily };
      if ((c.email[emailKey] || 0) >= perEmailCap) return { ok: false, code: LIMIT_CODES.email };
      if ((c.ip[ipKey] || 0) >= perIpCap) return { ok: false, code: LIMIT_CODES.ip };

      bump(c, emailKey, ipKey, 1);
      save();
      const day = c.day;
      let released = false;
      return {
        ok: true,
        globalCount: c.global,
        emailCount: c.email[emailKey],
        release() {
          if (released) return;
          released = true;
          const current = load();
          if (current.day !== day) return; // the day rolled over; nothing to undo
          bump(current, emailKey, ipKey, -1);
          save();
        },
      };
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
      return { day: c.day, callsToday: c.global, dailyCap, perEmailCap, perIpCap };
    },
  };
}
