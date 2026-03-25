import { useState } from "react";
import { useTranslation } from "react-i18next";
import { FileText, Plus, Database, ShieldCheck, Check, ExternalLink, RefreshCw } from "lucide-react";
import { useListSources } from "@workspace/api-client-react";

export default function Admin() {
  const { t } = useTranslation();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ title: "", organisation: "", url: "", category: "Official guidance", type: "HTML", tier: 1, audience: "both" });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const { data: sources, isLoading, refetch } = useListSources();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await fetch("/api/admin/sources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-3">
            <Database className="w-7 h-7 text-primary" />
            {t('admin.title')}
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            {t('admin.subtitle')}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {saved && (
            <span className="text-sm text-green-600 font-semibold flex items-center gap-1.5">
              <Check className="w-4 h-4" /> {t('admin.saved')}
            </span>
          )}
          <button
            onClick={() => refetch()}
            className="p-2 rounded-xl border border-border bg-card hover:bg-secondary transition-colors"
            title={t('common.refresh')}
          >
            <RefreshCw className="w-4 h-4 text-muted-foreground" />
          </button>
          <button
            onClick={() => setShowAdd(!showAdd)}
            className="bg-primary text-primary-foreground px-4 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20 text-sm"
          >
            <Plus className="w-4 h-4" /> {t('admin.add_source')}
          </button>
        </div>
      </div>

      {showAdd && (
        <div className="bg-card border border-border p-5 rounded-3xl shadow-xl mb-8">
          <h2 className="text-lg font-bold mb-5">{t('admin.ingest_doc')}</h2>
          <form className="grid grid-cols-1 md:grid-cols-2 gap-4" onSubmit={handleSave}>
            <div>
              <label className="block text-xs font-bold text-foreground mb-1.5 uppercase tracking-wider">
                {t('admin.title_label')} *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full p-3 rounded-xl border border-border focus:border-primary outline-none bg-background text-sm"
                placeholder={t('admin.title_placeholder')}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-foreground mb-1.5 uppercase tracking-wider">
                {t('admin.org_label')} *
              </label>
              <input
                type="text"
                required
                value={form.organisation}
                onChange={(e) => setForm({ ...form, organisation: e.target.value })}
                className="w-full p-3 rounded-xl border border-border focus:border-primary outline-none bg-background text-sm"
                placeholder={t('admin.org_placeholder')}
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-foreground mb-1.5 uppercase tracking-wider">
                {t('admin.url_label')} *
              </label>
              <input
                type="url"
                required
                value={form.url}
                onChange={(e) => setForm({ ...form, url: e.target.value })}
                className="w-full p-3 rounded-xl border border-border focus:border-primary outline-none bg-background text-sm"
                placeholder={t('admin.url_placeholder')}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-foreground mb-1.5 uppercase tracking-wider">
                {t('admin.category_label')}
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full p-3 rounded-xl border border-border focus:border-primary outline-none bg-background text-sm"
              >
                <option value="Official guidance">{t('admin.cat_official')}</option>
                <option value="Legislation">{t('admin.cat_legislation')}</option>
                <option value="Patient information">{t('admin.cat_patient_info')}</option>
                <option value="Professional guidance">{t('admin.cat_professional')}</option>
                <option value="Research">{t('admin.cat_research')}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-foreground mb-1.5 uppercase tracking-wider">
                {t('admin.audience_label')}
              </label>
              <select
                value={form.audience}
                onChange={(e) => setForm({ ...form, audience: e.target.value })}
                className="w-full p-3 rounded-xl border border-border focus:border-primary outline-none bg-background text-sm"
              >
                <option value="both">{t('admin.aud_both')}</option>
                <option value="patient">{t('admin.aud_patient')}</option>
                <option value="clinician">{t('admin.aud_clinician')}</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="md:col-span-2 bg-foreground text-background py-3.5 rounded-xl font-bold hover:bg-foreground/90 transition-colors flex justify-center items-center gap-2 disabled:opacity-60 text-sm"
            >
              {saving ? (
                <div className="w-4 h-4 border-2 border-background/30 border-t-background rounded-full animate-spin" />
              ) : (
                <Check className="w-4 h-4" />
              )}
              {saving ? t('admin.saving') : t('admin.save_source')}
            </button>
          </form>
        </div>
      )}

      <div className="bg-card border border-border rounded-3xl overflow-hidden shadow-sm">
        <div className="px-5 py-3.5 border-b border-border bg-secondary/50 font-semibold text-foreground flex items-center gap-2 text-sm">
          <ShieldCheck className="w-4 h-4 text-primary" /> {t('admin.knowledge_base')}
          {sources && (
            <span className="ml-auto text-muted-foreground font-normal text-xs">
              {sources.length}
            </span>
          )}
        </div>
        {isLoading && (
          <div className="p-6 space-y-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-12 bg-secondary rounded-xl animate-pulse" />
            ))}
          </div>
        )}
        {sources && sources.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-border text-xs text-muted-foreground uppercase tracking-wider">
                  <th className="px-5 py-3 font-semibold">{t('admin.table_title')}</th>
                  <th className="px-5 py-3 font-semibold">{t('admin.table_org')}</th>
                  <th className="px-5 py-3 font-semibold">{t('admin.table_category')}</th>
                  <th className="px-5 py-3 font-semibold">{t('admin.table_status')}</th>
                  <th className="px-5 py-3 font-semibold">{t('admin.table_link')}</th>
                </tr>
              </thead>
              <tbody>
                {sources.map((src) => (
                  <tr
                    key={src.id}
                    className="border-b border-border/50 hover:bg-secondary/20 transition-colors"
                  >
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
                        <a
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary hover:text-primary/80 transition-colors"
                        >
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
    </div>
  );
}
