import React, { useEffect, useState } from 'react';
import { Plus, ShieldAlert, Users } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import { api } from '@/lib/api';
import type { RescueTask, RescueTeam, TaskStatus } from '@/types';
import { DemoBanner } from '@/components/shared/DemoBanner';
import { formatDateTime } from '@/lib/utils';

const STATUS_STYLE: Record<TaskStatus, string> = {
  Pending: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
  'In Progress': 'bg-sky-500/15 text-sky-300 border-sky-500/35',
  Completed: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
};

export const RescuePage: React.FC = () => {
  const { region } = useAppContext();
  const [teams, setTeams] = useState<RescueTeam[]>([]);
  const [tasks, setTasks] = useState<RescueTask[]>([]);

  const [title, setTitle] = useState('');
  const [locationName, setLocationName] = useState('');
  const [taskRegion, setTaskRegion] = useState('Sikkim');
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High' | 'Critical'>('High');
  const [assignedTeamId, setAssignedTeamId] = useState<string>('');
  const [resources, setResources] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    api.getTeams(region).then(setTeams);
    api.getTasks(region).then(setTasks);
  }, [region]);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !locationName.trim()) return;
    setCreating(true);
    try {
      const created = await api.createTask({
        title,
        region: taskRegion,
        location_name: locationName,
        priority,
        assigned_team_id: assignedTeamId ? Number(assignedTeamId) : null,
        resources_needed: resources,
      });
      setTasks((prev) => [created, ...prev]);
      setTitle('');
      setLocationName('');
      setResources('');
    } finally {
      setCreating(false);
    }
  };

  const handleTaskStatus = async (taskId: number, status: TaskStatus) => {
    const updated = await api.updateTask(taskId, { status });
    setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
  };

  const handleTeamAvailability = async (
    teamId: number,
    availability: 'Available' | 'Deployed' | 'Standby'
  ) => {
    await api.updateTeamStatus(teamId, availability);
    setTeams((prev) => prev.map((t) => (t.id === teamId ? { ...t, availability } : t)));
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-semibold uppercase tracking-widest text-[#14B8A6]">Module 06</span>
        <h1 className="mt-1 text-2xl font-bold text-white">THADAM Rescue — Response Coordination</h1>
        <p className="mt-1 text-sm text-[#A7B8C8]">
          Manage demonstration response teams, resource needs, and task progression workflows.
        </p>
      </div>

      <DemoBanner text="Response teams, equipment inventories, and tasks represent simulated coordination records for prototype demonstration only — not live emergency dispatch." />

      {/* Response Teams Grid */}
      <div>
        <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-white">
          <Users className="h-4 w-4 text-[#67E8F9]" /> Response Teams ({teams.length})
        </h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {teams.map((t) => (
            <div key={t.id} className="thadam-card p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#67E8F9]">
                    {t.unit_type} • {t.region}
                  </span>
                  <h3 className="mt-0.5 text-base font-bold text-white">{t.name}</h3>
                  <p className="text-xs text-[#A7B8C8]">{t.base_location}</p>
                </div>
                <select
                  value={t.availability}
                  onChange={(e) =>
                    handleTeamAvailability(t.id, e.target.value as 'Available' | 'Deployed' | 'Standby')
                  }
                  className="rounded-lg border border-sky-300/20 bg-[#071B2C] px-2 py-1 text-[11px] font-semibold text-white outline-none"
                >
                  <option value="Available">Available</option>
                  <option value="Deployed">Deployed</option>
                  <option value="Standby">Standby</option>
                </select>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-[#A7B8C8]">
                <span>Personnel: <strong className="text-white">{t.personnel_count}</strong></span>
                <span>{t.contact_channel}</span>
              </div>
              <p className="mt-2 rounded-lg bg-[#071B2C]/70 px-3 py-2 text-[11px] text-[#D4E3F0]">
                {t.equipment_summary}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Create Task + Task List */}
      <div className="grid gap-6 xl:grid-cols-12">
        <form onSubmit={handleCreateTask} className="thadam-card space-y-3.5 p-6 xl:col-span-4">
          <h2 className="flex items-center gap-2 text-base font-bold text-white">
            <Plus className="h-4 w-4 text-[#34D399]" /> Assign Demo Task
          </h2>
          <div>
            <label className="text-xs text-[#A7B8C8]">Task Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Inspect shelter radio relay"
              required
              className="mt-1 w-full rounded-xl border border-sky-300/20 bg-[#071B2C] px-3 py-2 text-sm text-white outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-[#A7B8C8]">Target Location</label>
            <input
              value={locationName}
              onChange={(e) => setLocationName(e.target.value)}
              placeholder="e.g., Chungthang Ridge Shelter"
              required
              className="mt-1 w-full rounded-xl border border-sky-300/20 bg-[#071B2C] px-3 py-2 text-sm text-white outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-[#A7B8C8]">Region</label>
              <select
                value={taskRegion}
                onChange={(e) => setTaskRegion(e.target.value)}
                className="mt-1 w-full rounded-xl border border-sky-300/20 bg-[#071B2C] px-2.5 py-2 text-xs text-white outline-none"
              >
                <option value="Sikkim">Sikkim</option>
                <option value="Uttarakhand">Uttarakhand</option>
                <option value="Himachal Pradesh">Himachal Pradesh</option>
                <option value="Ladakh">Ladakh</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-[#A7B8C8]">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as typeof priority)}
                className="mt-1 w-full rounded-xl border border-sky-300/20 bg-[#071B2C] px-2.5 py-2 text-xs text-white outline-none"
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
                <option>Critical</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs text-[#A7B8C8]">Assign Team</label>
            <select
              value={assignedTeamId}
              onChange={(e) => setAssignedTeamId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-sky-300/20 bg-[#071B2C] px-2.5 py-2 text-xs text-white outline-none"
            >
              <option value="">Unassigned</option>
              {teams.map((t) => (
                <option key={t.id} value={t.id}>{t.name} ({t.region})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-[#A7B8C8]">Resources Needed</label>
            <input
              value={resources}
              onChange={(e) => setResources(e.target.value)}
              placeholder="e.g., 2 UAVs, VHF kits, tents"
              className="mt-1 w-full rounded-xl border border-sky-300/20 bg-[#071B2C] px-3 py-2 text-sm text-white outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={creating}
            className="w-full rounded-xl bg-gradient-to-r from-[#14B8A6] to-[#38BDF8] py-2.5 text-sm font-bold text-[#071B2C] transition hover:opacity-95 disabled:opacity-60"
          >
            {creating ? 'Creating Task...' : 'Create Response Task'}
          </button>
        </form>

        <div className="thadam-card p-6 xl:col-span-8">
          <h2 className="flex items-center gap-2 text-base font-bold text-white">
            <ShieldAlert className="h-4 w-4 text-[#34D399]" /> Active &amp; Completed Tasks ({tasks.length})
          </h2>
          <div className="mt-4 space-y-3">
            {tasks.map((task) => (
              <div key={task.id} className="rounded-xl border border-white/10 bg-[#071B2C]/70 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className={`rounded-full border px-2 py-0.5 font-semibold ${STATUS_STYLE[task.status]}`}>
                        {task.status}
                      </span>
                      <span className="font-semibold text-[#F59E0B]">{task.priority}</span>
                      <span className="text-[#A7B8C8]">• {task.region}</span>
                    </div>
                    <h3 className="mt-1.5 text-sm font-bold text-white">{task.title}</h3>
                    <p className="text-xs text-[#A7B8C8]">
                      Location: {task.location_name} • Assigned: <strong className="text-[#67E8F9]">{task.assigned_team_name}</strong>
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {(['Pending', 'In Progress', 'Completed'] as TaskStatus[]).map((st) => (
                      <button
                        key={st}
                        onClick={() => handleTaskStatus(task.id, st)}
                        className={`rounded-lg border px-2 py-1 text-[10px] font-semibold transition ${
                          task.status === st
                            ? 'border-[#38BDF8] bg-[#38BDF8]/20 text-white'
                            : 'border-white/10 text-[#A7B8C8] hover:text-white'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
                {task.resources_needed && (
                  <p className="mt-2 text-[11px] text-[#D4E3F0]">
                    Resources: <span className="text-[#A7B8C8]">{task.resources_needed}</span>
                  </p>
                )}
                {task.updated_at && (
                  <p className="mt-1 text-[10px] text-[#A7B8C8]">Updated: {formatDateTime(task.updated_at)}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
