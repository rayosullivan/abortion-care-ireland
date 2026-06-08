import { useState, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  FileText, Plus, Database, ShieldCheck, Check, ExternalLink,
  RefreshCw, Lock, AlertTriangle, ClipboardList, BarChart3,
} from "lucide-react";

const API_BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

function apiFetch(path: string, secret: string, options?: RequestInit) {
  return fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${secret}`,
      ...(options?.headers ?? {}),
    },
  });
}

function useSources(secret: string) {
  return useQuery({
    queryKey: ["admin-sources", secret],
    queryFn: async () => {
      const res = await apiFetch("/api/admin/sources", secret);
      if (res.status === 401) throw new Error("unauthorized");
      if (!res.ok) throw new Error("fetch failed");
      return res.json();
    },
    retry: false,
    enabled: !!secret,
  });
}

function useAuditLog(secret: string, enabled: boolean) {
  return useQuery({
    queryKey: ["admin-audit", secret],
    queryFn: async () => {
      const res = await apiFetch("/api/admin/audit-log?limit=200", secret);
      if (res.status === 401) throw new Error("unauthorized");
      if (!res.ok) throw new Error("fetch failed");
      return res.json();
    },
    retry: false,
    enabled: !!secret && enabled,
    refetchInterval: 30_000,
  });
}

type AuditRange = "24h" | "7d" | "all";

interface AuditSummary {
  range: AuditRange;
  total: number;
  byCategory: { category: string; count: number }[];
}

function useAuditSummary(secret: string, enabled: boolean, range: AuditRange) {
  return useQuery<AuditSummary>({
    queryKey: ["admin-audit-summary", secret, range],
    queryFn: async () => {
      const res = await apiFetch(`/api/admin/audit-log/summary?range=${range}`, secret);
      if (res.status === 401) throw new Error("unauthorized");
      if (!res.ok) throw new Error("fetch failed");
      return res.json();
    },
    retry: false,
    enabled: !!secret && enabled,
    refetchInterval: 30_000,
  });
}

const CATEGORY_LABELS: Record<string, { label: string; color: string }> = {
  jailbreak_persona_swap:       { label: "Persona swap attempt",        color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
  jailbreak_instruction_override: { label: "Instruction override attempt", color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
  jailbreak_ideology_injection:  { label: "Ideology injection attempt",   color: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400" },
  output_guard_triggered:        { label: "Output guard triggered",       color: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" },
  rate_limit_exceeded:           { label: "Rate limit exceeded",          color: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400" },
  admin_auth_failed:             { label: "Admin auth failed",            color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
  input_too_long:                { label: "Input too long",               color: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400" },
};

function PassphraseGate({ onUnlock }: { onUnlock: (secret: string) => void }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState(false);
  const [checking, setChecking] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(false);
    setChecking(true);
    try {
      const res = await apiFetch("/api/admin/sources", value);
      if (res.ok) {
        onUnlock(value);
      } else {
        setError(true);
      }
    } catch {
      setError(true);
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="bg-card border-2 border-border rounded-3xl shadow-xl p-8 text-center">
          <div className="bg-primary/10 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5">
            <Lock className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-xl font-bold text-foreground mb-1">Admin area</h1>
          <p className="text-sm text-muted-foreground mb-6">Enter the admin passphrase to continue</p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="password"
              autoFocus
              value={value}
              onChange={(e) => { setValue(e.target.value); setError(false); }}
              placeholder="Admin passphrase"
              className={`w-full px-4 py-3 rounded-xl border-2 text-sm outline-none transition-colors bg-background text-foreground ${
                error ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"
              }`}
            />
            {error && (
              <p className="text-xs text-destructive font-medium flex items-center gap-1.5 justify-center">
                <AlertTriangle className="w-3.5 h-3.5" /> Incorrect passphrase
              </p>
            )}
            <button
              type="submit"
              disabled={!value || checking}
              className="w-full py-3 bg-primary text-primary-foreground rounded-xl font-bold text-sm hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              {checking ? "Checking…" : "Unlock"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function Admin() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [secret, setSecret] = useState("");
  const [tab, setTab] = useState<"sources" | "audit">("sources");
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    title: "", organisation: "", url: "", category: "Official guidance",
    type: "HTML", tier: 1, audience: "both",
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [auditRange, setAuditRange] = useState<AuditRange>("all");

  const { data: sources, isLoading, refetch, isError } = useSources(secret);
  const auditQuery = useAuditLog(secret, tab === "audit");
  const summaryQuery = useAuditSummary(secret, tab === "audit", auditRange);

  const handleUnauthorized = useCallback(() => {
    setSecret("");
  }, []);

  if (isError && !sources) {
    if (secret) handleUnauthorized();
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch("/api/admin/sources", secret, {
        method: "POST",
        body: JSON.stringify(form),
      });
      setSaved(true);
      setShowAdd(false);
      setForm({ title: "", organisation: "", url: "", category: "Official guidance", type: "HTML", tier: 1, audience: "both" });
      refetch();
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error("Failed to save source", err);
    } finally {
      setSaving(false);
    }
  };

  if (!secret) {
    return <PassphraseGate onUnlock={setSecret} />;
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-3">
            <Database className="w-7 h-7 text-primary" />
            {t("admin.title")}
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">{t("admin.subtitle")}</p>
        </div>
        <div className="flex items-center gap-3">
          {saved && (
            <span className="text-sm text-green-600 font-semibold flex items-center gap-1.5">
              <Check className="w-4 h-4" /> {t("admin.saved")}
            </span>
          )}
          <button
            onClick={() => { queryClient.invalidateQueries({ queryKey: ["admin-sources"] }); queryClient.invalidateQueries({ queryKey: ["admin-audit"] }); }}
            className="p-2 rounded-xl border border-border bg-card hover:bg-secondary transition-colors"
            title={t("common.refresh")}
          >
            <RefreshCw className="w-4 h-4 text-muted-foreground" />
          </button>
          <button
            onClick={() => setSecret("")}
            className="p-2 rounded-xl border border-border bg-card hover:bg-secondary transition-colors"
            title="Lock admin"
          >
            <Lock className="w-4 h-4 text-muted-foreground" />
          </button>
          {tab === "sources" && (
            <button
              onClick={() => setShowAdd(!showAdd)}
              className="bg-primary text-primary-foreground px-4 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20 text-sm"
            >
              <Plus className="w-4 h-4" /> {t("admin.add_source")}
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-secondary/50 rounded-2xl p-1 w-fit">
        <button
          onClick={() => setTab("sources")}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors flex items-center gap-2 ${tab === "sources" ? "bg-background shadow text-foreground" : "text-muted-foreground hover:text-foreground"}`}
        >
          <ShieldCheck className="w-4 h-4" /> Knowledge Base
        </button>
        <button
          onClick={() => setTab("audit")}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors flex items-center gap-2 ${tab === "audit" ? "bg-background shadow text-foreground" : "text-muted-foreground hover:text-foreground"}`}
        >
          <ClipboardList className="w-4 h-4" /> Security Audit Log
        </button>
      </div>

      {/* Sources tab */}
      {tab === "sources" && (
        <>
          {showAdd && (
            <div className="bg-card border border-border p-5 rounded-3xl shadow-xl mb-8">
              <h2 className="text-lg font-bold mb-5">{t("admin.ingest_doc")}</h2>
              <form className="grid grid-cols-1 md:grid-cols-2 gap-4" onSubmit={handleSave}>
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1.5 uppercase tracking-wider">
                    {t("admin.title_label")} *
                  </label>
                  <input
                    type="text" required value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full p-3 rounded-xl border border-border focus:border-primary outline-none bg-background text-sm"
                    placeholder={t("admin.title_placeholder")}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1.5 uppercase tracking-wider">
                    {t("admin.org_label")} *
                  </label>
                  <input
                    type="text" required value={form.organisation}
                    onChange={(e) => setForm({ ...form, organisation: e.target.value })}
                    className="w-full p-3 rounded-xl border border-border focus:border-primary outline-none bg-background text-sm"
                    placeholder={t("admin.org_placeholder")}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-foreground mb-1.5 uppercase tracking-wider">
                    {t("admin.url_label")} *
                  </label>
                  <input
                    type="url" required value={form.url}
                    onChange={(e) => setForm({ ...form, url: e.target.value })}
                    className="w-full p-3 rounded-xl border border-border focus:border-primary outline-none bg-background text-sm"
                    placeholder={t("admin.url_placeholder")}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1.5 uppercase tracking-wider">
                    {t("admin.category_label")}
                  </label>
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full p-3 rounded-xl border border-border focus:border-primary outline-none bg-background text-sm">
                    <option value="Official guidance">{t("admin.cat_official")}</option>
                    <option value="Legislation">{t("admin.cat_legislation")}</option>
                    <option value="Patient information">{t("admin.cat_patient_info")}</option>
                    <option value="Professional guidance">{t("admin.cat_professional")}</option>
                    <option value="Research">{t("admin.cat_research")}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1.5 uppercase tracking-wider">
                    {t("admin.audience_label")}
                  </label>
                  <select value={form.audience} onChange={(e) => setForm({ ...form, audience: e.target.value })}
                    className="w-full p-3 rounded-xl border border-border focus:border-primary outline-none bg-background text-sm">
                    <option value="both">{t("admin.aud_both")}</option>
                    <option value="patient">{t("admin.aud_patient")}</option>
                    <option value="clinician">{t("admin.aud_clinician")}</option>
                  </select>
                </div>
                <button type="submit" disabled={saving}
                  className="md:col-span-2 bg-foreground text-background py-3.5 rounded-xl font-bold hover:bg-foreground/90 transition-colors flex justify-center items-center gap-2 disabled:opacity-60 text-sm">
                  {saving ? <div className="w-4 h-4 border-2 border-background/30 border-t-background rounded-full animate-spin" /> : <Check className="w-4 h-4" />}
                  {saving ? t("admin.saving") : t("admin.save_source")}
                </button>
              </form>
            </div>
          )}

          <div className="bg-card border border-border rounded-3xl overflow-hidden shadow-sm">
            <div className="px-5 py-3.5 border-b border-border bg-secondary/50 font-semibold text-foreground flex items-center gap-2 text-sm">
              <ShieldCheck className="w-4 h-4 text-primary" /> {t("admin.knowledge_base")}
              {sources && (
                <span className="ml-auto text-muted-foreground font-normal text-xs">{sources.length}</span>
              )}
            </div>
            {isLoading && (
              <div className="p-6 space-y-3">
                {[0, 1, 2].map((i) => <div key={i} className="h-12 bg-secondary rounded-xl animate-pulse" />)}
              </div>
            )}
            {sources && sources.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-border text-xs text-muted-foreground uppercase tracking-wider">
                      <th className="px-5 py-3 font-semibold">{t("admin.table_title")}</th>
                      <th className="px-5 py-3 font-semibold">{t("admin.table_org")}</th>
                      <th className="px-5 py-3 font-semibold">{t("admin.table_category")}</th>
                      <th className="px-5 py-3 font-semibold">{t("admin.table_status")}</th>
                      <th className="px-5 py-3 font-semibold">{t("admin.table_link")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sources.map((src: { id: string | number; title: string; organisation: string; category: string; status: string; url?: string }) => (
                      <tr key={src.id} className="border-b border-border/50 hover:bg-secondary/20 transition-colors">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <FileText className="w-4 h-4 text-muted-foreground shrink-0" />
                            <span className="font-medium text-foreground text-sm">{src.title}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-muted-foreground text-sm">{src.organisation}</td>
                        <td className="px-5 py-3.5 text-muted-foreground text-sm">{src.category}</td>
                        <td className="px-5 py-3.5">
                          <span className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider">
                            {src.status}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          {src.url && (
                            <a href={src.url} target="_blank" rel="noopener noreferrer"
                              className="text-primary hover:text-primary/80 transition-colors">
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* Audit log tab */}
      {tab === "audit" && (
        <>
        {/* Summary */}
        <div className="bg-card border border-border rounded-3xl overflow-hidden shadow-sm mb-6">
          <div className="px-5 py-3.5 border-b border-border bg-secondary/50 font-semibold text-foreground flex flex-wrap items-center gap-3 text-sm">
            <BarChart3 className="w-4 h-4 text-primary" /> Event Summary
            <div className="ml-auto flex gap-1 bg-background rounded-xl p-1">
              {([
                { v: "24h", label: "Last 24h" },
                { v: "7d", label: "Last 7d" },
                { v: "all", label: "All time" },
              ] as { v: AuditRange; label: string }[]).map(({ v, label }) => (
                <button
                  key={v}
                  onClick={() => setAuditRange(v)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                    auditRange === v
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          {summaryQuery.isLoading && (
            <div className="p-6 grid grid-cols-2 md:grid-cols-4 gap-3">
              {[0, 1, 2, 3].map((i) => <div key={i} className="h-20 bg-secondary rounded-2xl animate-pulse" />)}
            </div>
          )}
          {summaryQuery.data && summaryQuery.data.total === 0 && (
            <div className="p-10 text-center text-muted-foreground text-sm">
              No security events in this period.
            </div>
          )}
          {summaryQuery.data && summaryQuery.data.total > 0 && (
            <div className="p-5">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                <div className="rounded-2xl border-2 border-primary/20 bg-primary/5 p-4 flex flex-col justify-center">
                  <span className="text-2xl font-bold text-foreground">{summaryQuery.data.total}</span>
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mt-0.5">Total events</span>
                </div>
                {summaryQuery.data.byCategory.map((row) => {
                  const catInfo = CATEGORY_LABELS[row.category] ?? { label: row.category, color: "bg-slate-100 text-slate-600" };
                  return (
                    <div key={row.category} className="rounded-2xl border border-border bg-background p-4 flex flex-col justify-between gap-2">
                      <span className="text-2xl font-bold text-foreground">{row.count}</span>
                      <span className={`self-start px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${catInfo.color}`}>
                        {catInfo.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="bg-card border border-border rounded-3xl overflow-hidden shadow-sm">
          <div className="px-5 py-3.5 border-b border-border bg-secondary/50 font-semibold text-foreground flex items-center gap-2 text-sm">
            <ClipboardList className="w-4 h-4 text-primary" /> Security Audit Log
            <span className="ml-auto text-muted-foreground font-normal text-xs">
              Auto-refreshes every 30s · Last {auditQuery.data?.length ?? 0} events (no message content stored)
            </span>
          </div>
          {auditQuery.isLoading && (
            <div className="p-6 space-y-3">
              {[0, 1, 2, 3].map((i) => <div key={i} className="h-10 bg-secondary rounded-xl animate-pulse" />)}
            </div>
          )}
          {auditQuery.data && auditQuery.data.length === 0 && (
            <div className="p-12 text-center text-muted-foreground text-sm">
              No security events recorded yet.
            </div>
          )}
          {auditQuery.data && auditQuery.data.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-border text-xs text-muted-foreground uppercase tracking-wider">
                    <th className="px-5 py-3 font-semibold">#</th>
                    <th className="px-5 py-3 font-semibold">Time</th>
                    <th className="px-5 py-3 font-semibold">Category</th>
                    <th className="px-5 py-3 font-semibold">Route</th>
                    <th className="px-5 py-3 font-semibold">IP (hashed)</th>
                  </tr>
                </thead>
                <tbody>
                  {auditQuery.data.map((ev: { id: number; timestamp: string; category: string; route: string; ipHash: string }) => {
                    const catInfo = CATEGORY_LABELS[ev.category] ?? { label: ev.category, color: "bg-slate-100 text-slate-600" };
                    return (
                      <tr key={ev.id} className="border-b border-border/50 hover:bg-secondary/20 transition-colors">
                        <td className="px-5 py-3 text-xs text-muted-foreground font-mono">{ev.id}</td>
                        <td className="px-5 py-3 text-xs text-muted-foreground font-mono whitespace-nowrap">
                          {new Date(ev.timestamp).toLocaleString("en-IE")}
                        </td>
                        <td className="px-5 py-3">
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${catInfo.color}`}>
                            {catInfo.label}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-xs text-muted-foreground font-mono">{ev.route}</td>
                        <td className="px-5 py-3 text-xs text-muted-foreground font-mono">{ev.ipHash}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
        </>
      )}
    </div>
  );
}
