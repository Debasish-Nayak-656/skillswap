import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';

const Sessions = () => {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [requests, setRequests] = useState([]);
  const [form, setForm] = useState({ participantId: '', skill: '', scheduledDate: '', duration: 60, notes: '', meetingLink: '' });

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/sessions');
      setSessions(data.sessions);
      const { data: reqData } = await api.get('/requests', { params: { status: 'Accepted' } });
      setRequests(reqData.requests);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/sessions', form);
      toast.success('Session scheduled');
      setShowForm(false);
      setForm({ participantId: '', skill: '', scheduledDate: '', duration: 60, notes: '', meetingLink: '' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to schedule session');
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/sessions/${id}`, { status });
      toast.success(`Session marked ${status}`);
      load();
    } catch {
      toast.error('Update failed');
    }
  };

  const pickAccepted = (req) => {
    const other = req.sender._id === user._id ? req.receiver : req.sender;
    setForm({ ...form, participantId: other._id, skill: req.sender._id === user._id ? req.skillOffered : req.skillRequested });
    setShowForm(true);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Session Scheduler</h1>
          <p className="text-sm text-slate-500">Plan and track your learning sessions.</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">{showForm ? 'Cancel' : '+ New Session'}</button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="card p-5 space-y-3">
          <div>
            <label className="text-sm font-medium">Accepted requests (optional quick-fill)</label>
            <div className="flex flex-wrap gap-2 mt-1">
              {requests.map((r) => {
                const other = r.sender._id === user._id ? r.receiver : r.sender;
                return (
                  <button type="button" key={r._id} onClick={() => pickAccepted(r)} className="badge bg-slate-100 dark:bg-slate-800 hover:bg-brand-50">
                    {other.name} — {r.skillRequested}
                  </button>
                );
              })}
            </div>
          </div>
          <input required placeholder="Participant User ID" value={form.participantId} onChange={(e) => setForm({ ...form, participantId: e.target.value })} className="input-field" />
          <input required placeholder="Skill" value={form.skill} onChange={(e) => setForm({ ...form, skill: e.target.value })} className="input-field" />
          <input required type="datetime-local" value={form.scheduledDate} onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })} className="input-field" />
          <input type="number" placeholder="Duration (minutes)" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} className="input-field" />
          <input placeholder="Meeting link (optional)" value={form.meetingLink} onChange={(e) => setForm({ ...form, meetingLink: e.target.value })} className="input-field" />
          <textarea placeholder="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="input-field" />
          <button className="btn-primary w-full">Schedule Session</button>
        </form>
      )}

      {loading ? <Loader /> : (
        <div className="space-y-3">
          {sessions.length === 0 && <p className="text-sm text-slate-500 text-center py-8">No sessions scheduled yet.</p>}
          {sessions.map((s) => {
            const other = s.participants.find((p) => p._id !== user._id);
            return (
              <div key={s._id} className="card p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">{s.skill} with {other?.name || 'Unknown'}</p>
                  <p className="text-xs text-slate-500">{new Date(s.scheduledDate).toLocaleString()} · {s.duration} min</p>
                  {s.notes && <p className="text-xs text-slate-400 mt-1">{s.notes}</p>}
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={`badge ${s.status === 'Upcoming' ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300' : s.status === 'Completed' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300' : 'bg-slate-100 text-slate-500'}`}>{s.status}</span>
                  {s.status === 'Upcoming' && (
                    <div className="flex gap-2">
                      <button onClick={() => updateStatus(s._id, 'Completed')} className="text-xs text-emerald-600 hover:underline">Complete</button>
                      <button onClick={() => updateStatus(s._id, 'Cancelled')} className="text-xs text-red-500 hover:underline">Cancel</button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Sessions;
