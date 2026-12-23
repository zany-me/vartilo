"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";

import { LogoMark } from "@/components/site/marks";

type DemoStatus = "new" | "contacted" | "scheduled" | "closed";

type DemoItem = {
  id: string;
  name: string;
  company: string;
  teamSize: string;
  phone: string | null;
  email: string | null;
  status: DemoStatus;
  createdAt: string;
};

const STATUSES: { id: DemoStatus; label: string }[] = [
  { id: "new", label: "New" },
  { id: "contacted", label: "Contacted" },
  { id: "scheduled", label: "Scheduled" },
  { id: "closed", label: "Closed" },
];

function formatDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function relativeTime(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(iso);
}

function csvEscape(v: string | null) {
  const s = (v ?? "").replace(/"/g, '""');
  return `"${s}"`;
}

export function AdminClient({
  initialAuthed,
  initialEmail,
}: {
  initialAuthed: boolean;
  initialEmail: string | null;
}) {
  const [authed, setAuthed] = useState(initialAuthed);
  const [adminEmail, setAdminEmail] = useState(initialEmail ?? "");
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [authError, setAuthError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [items, setItems] = useState<DemoItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | DemoStatus>("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadDemos = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const res = await fetch("/api/admin/demos", { cache: "no-store" });
      if (res.status === 401) {
        setAuthed(false);
        return;
      }
      const data = (await res.json()) as { ok: boolean; items?: DemoItem[]; error?: string };
      if (!data.ok) {
        setLoadError(data.error || "Failed to load demo requests.");
        return;
      }
      setItems(data.items ?? []);
    } catch {
      setLoadError("Network error while loading demo requests.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authed) void loadDemos();
  }, [authed, loadDemos]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (loggingIn) return;
    setAuthError("");
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailInput, password: passwordInput }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!data.ok) {
        setAuthError(data.error || "Invalid credentials.");
        return;
      }
      setAdminEmail(emailInput.trim().toLowerCase());
      setPasswordInput("");
      setAuthed(true);
    } catch {
      setAuthError("Could not reach server. Try again.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => undefined);
    setAuthed(false);
    setItems([]);
  };

  const updateStatus = async (id: string, status: DemoStatus) => {
    setBusyId(id);
    const prev = items;
    setItems((list) => list.map((it) => (it.id === id ? { ...it, status } : it)));
    try {
      const res = await fetch(`/api/admin/demos/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) setItems(prev);
    } catch {
      setItems(prev);
    } finally {
      setBusyId(null);
    }
  };

  const deleteItem = async (id: string, name: string) => {
    if (!window.confirm(`Delete demo request from ${name}?`)) return;
    setBusyId(id);
    const prev = items;
    setItems((list) => list.filter((it) => it.id !== id));
    try {
      const res = await fetch(`/api/admin/demos/${id}`, { method: "DELETE" });
      if (!res.ok) setItems(prev);
    } catch {
      setItems(prev);
    } finally {
      setBusyId(null);
    }
  };

  const copyText = (key: string, value: string) => {
    void navigator.clipboard?.writeText(value);
    setCopiedId(key);
    window.setTimeout(() => setCopiedId((cur) => (cur === key ? null : cur)), 1400);
  };

  const exportCsv = () => {
    const header = ["Name", "Company", "Team Size", "Phone", "Email", "Status", "Requested At"];
    const rows = filtered.map((r) => [
      csvEscape(r.name),
      csvEscape(r.company),
      csvEscape(r.teamSize),
      csvEscape(r.phone),
      csvEscape(r.email),
      csvEscape(r.status),
      csvEscape(formatDate(r.createdAt)),
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `vartilo-demo-requests-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const stats = useMemo(() => {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    return {
      total: items.length,
      fresh: items.filter((i) => i.status === "new").length,
      today: items.filter((i) => new Date(i.createdAt) >= todayStart).length,
      scheduled: items.filter((i) => i.status === "scheduled").length,
    };
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.company.toLowerCase().includes(q) ||
        (item.phone ?? "").toLowerCase().includes(q) ||
        (item.email ?? "").toLowerCase().includes(q) ||
        item.teamSize.toLowerCase().includes(q)
      );
    });
  }, [items, query, statusFilter]);

  if (!authed) {
    return (
      <div className="adm-login-wrap">
        <div className="adm-login-card">
          <div className="adm-login-brand">
            <LogoMark />
            <span>Vartilo</span>
          </div>
          <span className="adm-eyebrow">Restricted Console</span>
          <h1>Admin Sign In</h1>
          <p className="adm-login-sub">Authenticate to access incoming live demo requests.</p>
          <form onSubmit={handleLogin} className="adm-login-form">
            <label className="adm-field">
              <span>Admin Email</span>
              <input
                type="email"
                required
                autoComplete="username"
                placeholder="you@company.com"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
              />
            </label>
            <label className="adm-field">
              <span>Password</span>
              <div className="adm-pass-wrap">
                <input
                  type={showPass ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••••••"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                />
                <button
                  type="button"
                  className="adm-pass-toggle"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? "Hide password" : "Show password"}
                >
                  {showPass ? "Hide" : "Show"}
                </button>
              </div>
            </label>
            {authError && (
              <p className="adm-error" role="alert">
                {authError}
              </p>
            )}
            <button type="submit" className="adm-submit" disabled={loggingIn}>
              {loggingIn ? "Verifying..." : "Enter Console"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="adm-shell">
      <header className="adm-top">
        <div className="adm-top-left">
          <div className="adm-brand">
            <LogoMark />
            <span>Vartilo</span>
          </div>
          <span className="adm-sep" aria-hidden="true" />
          <span className="adm-page-tag">Demo Requests</span>
        </div>
        <div className="adm-top-right">
          <span className="adm-user">{adminEmail}</span>
          <button type="button" className="adm-btn" onClick={() => void loadDemos()} disabled={loading}>
            {loading ? "Syncing..." : "Refresh"}
          </button>
          <button type="button" className="adm-btn" onClick={exportCsv} disabled={filtered.length === 0}>
            Export CSV
          </button>
          <button type="button" className="adm-btn adm-btn-ghost" onClick={() => void handleLogout()}>
            Sign Out
          </button>
        </div>
      </header>

      <main className="adm-main">
        <section className="adm-hero">
          <div>
            <span className="adm-eyebrow">Live Pipeline</span>
            <h1>Demo Bookings</h1>
          </div>
          <p className="adm-count">
            Showing <b>{filtered.length}</b> of {items.length} requests
          </p>
        </section>

        <section className="adm-stats" aria-label="Booking metrics">
          <article className="adm-stat adm-stat-pink">
            <span>Total Requests</span>
            <strong>{stats.total}</strong>
          </article>
          <article className="adm-stat adm-stat-yellow">
            <span>New / Unread</span>
            <strong>{stats.fresh}</strong>
          </article>
          <article className="adm-stat adm-stat-blue">
            <span>Received Today</span>
            <strong>{stats.today}</strong>
          </article>
          <article className="adm-stat adm-stat-olive">
            <span>Scheduled</span>
            <strong>{stats.scheduled}</strong>
          </article>
        </section>

        <section className="adm-toolbar">
          <div className="adm-search">
            <input
              type="search"
              placeholder="Search name, company, phone, or email..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search demo requests"
            />
          </div>
          <div className="adm-filters" role="group" aria-label="Filter by status">
            <button
              type="button"
              aria-pressed={statusFilter === "all"}
              onClick={() => setStatusFilter("all")}
            >
              All
            </button>
            {STATUSES.map((s) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={statusFilter === s.id}
                onClick={() => setStatusFilter(s.id)}
              >
                {s.label}
              </button>
            ))}
          </div>
        </section>

        {loadError && (
          <div className="adm-alert" role="alert">
            <strong>Database notice:</strong> {loadError}
          </div>
        )}

        <section className="adm-panel">
          {loading && items.length === 0 ? (
            <div className="adm-empty">Loading demo requests from MongoDB...</div>
          ) : filtered.length === 0 ? (
            <div className="adm-empty">
              {items.length === 0
                ? "No demo requests yet. Bookings submitted on the site will appear here live."
                : "No requests match your current search or filter."}
            </div>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Lead</th>
                    <th>Contact</th>
                    <th>Team Size</th>
                    <th>Status</th>
                    <th>Requested</th>
                    <th aria-label="Actions" />
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((item) => (
                    <tr key={item.id} className={busyId === item.id ? "busy" : undefined}>
                      <td data-label="Lead">
                        <div className="adm-lead">
                          <span className="adm-avatar" aria-hidden="true">
                            {item.name.slice(0, 1).toUpperCase() || "?"}
                          </span>
                          <div>
                            <strong>{item.name}</strong>
                            <span className="adm-company">{item.company}</span>
                          </div>
                        </div>
                      </td>
                      <td data-label="Contact">
                        <div className="adm-contact">
                          {item.phone && (
                            <button
                              type="button"
                              className="adm-copy"
                              onClick={() => copyText(`${item.id}-phone`, item.phone!)}
                              title="Click to copy phone"
                            >
                              {item.phone}
                              {copiedId === `${item.id}-phone` && <em>Copied</em>}
                            </button>
                          )}
                          {item.email && (
                            <button
                              type="button"
                              className="adm-copy adm-copy-muted"
                              onClick={() => copyText(`${item.id}-email`, item.email!)}
                              title="Click to copy email"
                            >
                              {item.email}
                              {copiedId === `${item.id}-email` && <em>Copied</em>}
                            </button>
                          )}
                        </div>
                      </td>
                      <td data-label="Team Size">
                        <span className="adm-size">{item.teamSize}</span>
                      </td>
                      <td data-label="Status">
                        <select
                          className={`adm-status adm-status-${item.status}`}
                          value={item.status}
                          aria-label={`Status for ${item.name}`}
                          onChange={(e) => void updateStatus(item.id, e.target.value as DemoStatus)}
                        >
                          {STATUSES.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td data-label="Requested">
                        <div className="adm-time">
                          <span>{relativeTime(item.createdAt)}</span>
                          <small>{formatDate(item.createdAt)}</small>
                        </div>
                      </td>
                      <td className="adm-row-actions">
                        <button
                          type="button"
                          className="adm-del"
                          onClick={() => void deleteItem(item.id, item.name)}
                          aria-label={`Delete request from ${item.name}`}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

