import React, { useEffect, useState } from 'react';
import { Bell, CheckCircle2, Radio, Send, Trash2 } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import { api } from '@/lib/api';
import type { AlertItem, AlertSeverity } from '@/types';
import { DemoBanner } from '@/components/shared/DemoBanner';
import { formatDateTime, severityBadgeClass } from '@/lib/utils';

export const ConnectPage: React.FC = () => {
  const { region, refreshAlertsCount } = useAppContext();
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [sevFilter, setSevFilter] = useState<string>('All');

  const [title, setTitle] = useState('');
  const [severity, setSeverity] = useState<AlertSeverity>('Advisory');
  const [category, setCategory] = useState('Lake Level');
  const [alertRegion, setAlertRegion] = useState('Sikkim');
  const [channel, setChannel] = useState('Simulated SMS / Radio / Portal');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const load = async () => {
    const items = await api.getAlerts(region);
    setAlerts(items);
    await refreshAlertsCount();
  };

  useEffect(() => {
    load();
  }, [region]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const created = await api.createAlert({
        title,
        severity,
        category,
        region: alertRegion,
        channel,
        message,
      });
      setAlerts((prev) => [created, ...prev]);
      setTitle('');
      setMessage('');
      setFeedback('Simulated alert broadcast logged successfully.');
      await refreshAlertsCount();
    } catch (err) {
      setFeedback(
        err instanceof Error ? `Could not create alert (${err.message}).` : 'Alert creation failed.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleAck = async (id: number) => {
    const updated = await api.acknowledgeAlert(id, 'Team Elevate Duty Officer');
    setAlerts((prev) => prev.map((a) => (a.id === id ? updated : a)));
    await refreshAlertsCount();
  };

  const handleDelete = async (id: number) => {
    await api.deleteAlert(id);
    setAlerts((prev) => prev.filter((a) => a.id !== id));
    await refreshAlertsCount();
  };

  const visible = alerts.filter((a) => sevFilter === 'All' || a.severity === sevFilter);

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-semibold uppercase tracking-widest text-[#EF4444]">Module 05</span>
        <h1 className="mt-1 text-2xl font-bold text-white">THADAM Connect — Emergency Communication</h1>
        <p className="mt-1 text-sm text-[#A7B8C8]">
          Create demonstration alerts, track acknowledgement status, and review stakeholder communication history.
        </p>
      </div>

      <DemoBanner text="Notifications created here are simulated internally for competition demonstration. No real SMS, radio broadcast, or public warning messages are dispatched." />

      <div className="grid gap-6 xl:grid-cols-12">
        {/* Alert Creation Form */}
        <form onSubmit={handleCreate} className="thadam-card space-y-4 p-6 xl:col-span-5">
          <div className="flex items-center gap-2">
            <Radio className="h-5 w-5 text-[#EF4444]" />
            <h2 className="text-base font-bold text-white">Create Simulated Alert</h2>
          </div>

          <div>
            <label className="text-xs font-medium text-[#A7B8C8]">Alert Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Water-level watch drill — Teesta corridor"
              required
              className="mt-1 w-full rounded-xl border border-sky-300/20 bg-[#071B2C] px-3 py-2.5 text-sm text-white outline-none focus:border-[#38BDF8]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-[#A7B8C8]">Severity</label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as AlertSeverity)}
                className="mt-1 w-full rounded-xl border border-sky-300/20 bg-[#071B2C] px-3 py-2.5 text-sm text-white outline-none"
              >
                <option value="Info">Info</option>
                <option value="Advisory">Advisory</option>
                <option value="Warning">Warning</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-[#A7B8C8]">Affected Region</label>
              <select
                value={alertRegion}
                onChange={(e) => setAlertRegion(e.target.value)}
                className="mt-1 w-full rounded-xl border border-sky-300/20 bg-[#071B2C] px-3 py-2.5 text-sm text-white outline-none"
              >
                <option value="Sikkim">Sikkim</option>
                <option value="Uttarakhand">Uttarakhand</option>
                <option value="Himachal Pradesh">Himachal Pradesh</option>
                <option value="Ladakh">Ladakh</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-[#A7B8C8]">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 w-full rounded-xl border border-sky-300/20 bg-[#071B2C] px-3 py-2.5 text-sm text-white outline-none"
              >
                <option>Lake Level</option>
                <option>Thermal Anomaly</option>
                <option>Evacuation Drill</option>
                <option>Weather</option>
                <option>Communications</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-[#A7B8C8]">Channel (Simulated)</label>
              <input
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
                className="mt-1 w-full rounded-xl border border-sky-300/20 bg-[#071B2C] px-3 py-2.5 text-xs text-white outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-[#A7B8C8]">Message</label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write clear, actionable simulated notification details..."
              required
              className="mt-1 w-full rounded-xl border border-sky-300/20 bg-[#071B2C] px-3 py-2.5 text-sm text-white outline-none focus:border-[#38BDF8]"
            />
          </div>

          {feedback && (
            <div className="rounded-xl border border-teal-400/30 bg-teal-500/10 px-3 py-2 text-xs text-[#67E8F9]">
              {feedback}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#38BDF8] to-[#14B8A6] py-3 text-sm font-bold text-[#071B2C] transition hover:opacity-95 disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            {submitting ? 'Logging Alert...' : 'Send Simulated Alert'}
          </button>
        </form>

        {/* Alerts History */}
        <div className="thadam-card p-6 xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-base font-bold text-white">
              <Bell className="h-4 w-4 text-[#67E8F9]" /> Alert &amp; Announcement History ({visible.length})
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {['All', 'Critical', 'Warning', 'Advisory', 'Info'].map((s) => (
                <button
                  key={s}
                  onClick={() => setSevFilter(s)}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                    sevFilter === s
                      ? 'border-[#38BDF8] bg-[#38BDF8]/20 text-white'
                      : 'border-white/10 text-[#A7B8C8] hover:text-white'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {visible.map((a) => (
              <div key={a.id} className="rounded-xl border border-white/10 bg-[#071B2C]/70 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${severityBadgeClass(a.severity)}`}>
                      {a.severity}
                    </span>
                    <span className="text-[11px] font-medium text-[#67E8F9]">{a.category}</span>
                    <span className="text-[11px] text-[#A7B8C8]">• {a.region}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {a.acknowledged ? (
                      <span className="flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#34D399]">
                        <CheckCircle2 className="h-3 w-3" /> Ack
                      </span>
                    ) : (
                      <button
                        onClick={() => handleAck(a.id)}
                        className="rounded-lg border border-sky-400/35 bg-sky-500/15 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-sky-500/25"
                      >
                        Acknowledge
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(a.id)}
                      className="rounded-lg p-1 text-[#A7B8C8] hover:bg-red-500/15 hover:text-red-300"
                      aria-label="Delete alert"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <h3 className="mt-2 text-sm font-bold text-white">{a.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#D4E3F0]">{a.message}</p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#A7B8C8]">
                  <span>Channel: {a.channel}</span>
                  <span>
                    {formatDateTime(a.created_at)}
                    {a.acknowledged_by ? ` • Ack by ${a.acknowledged_by}` : ''}
                  </span>
                </div>
              </div>
            ))}
            {visible.length === 0 && (
              <p className="py-8 text-center text-xs text-[#A7B8C8]">No alerts match the selected filter.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
