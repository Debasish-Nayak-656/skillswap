import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';

const statusColors = {
  Pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  Accepted: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  Rejected: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
  Completed: 'bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300',
  Cancelled: 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
};

const Requests = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState('received');
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/requests', { params: { type: tab } });
      setRequests(data.requests);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [tab]);

  const act = async (id, action) => {
    try {
      await api.put(`/requests/${id}/${action}`);
      toast.success(`Request ${action}ed`);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
      <h1 className="text-2xl font-bold">Skill Exchange Requests</h1>

      <div className="flex gap-2">
        {['received', 'sent'].map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`rounded-lg px-4 py-2 text-sm font-medium ${tab === t ? 'bg-brand-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>
            {t === 'received' ? 'Received' : 'Sent'}
          </button>
        ))}
      </div>

      {loading ? <Loader /> : (
        <div className="space-y-3">
          {requests.length === 0 && <p className="text-sm text-slate-500 text-center py-8">No {tab} requests yet.</p>}
          {requests.map((r) => {
            const other = tab === 'received' ? r.sender : r.receiver;
            return (
              <div key={r._id} className="card p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img src={other.profileImage || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(other.name)}`} className="h-10 w-10 rounded-full object-cover" alt={other.name} />
                  <div>
                    <Link to={`/profile/${other._id}`} className="font-medium hover:text-brand-600">{other.name}</Link>
                    <p className="text-xs text-slate-500">Offers <b>{r.skillOffered}</b> for <b>{r.skillRequested}</b></p>
                    {r.message && <p className="text-xs text-slate-400 italic mt-0.5">"{r.message}"</p>}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={`badge ${statusColors[r.status]}`}>{r.status}</span>
                  {tab === 'received' && r.status === 'Pending' && (
                    <div className="flex gap-2">
                      <button onClick={() => act(r._id, 'accept')} className="text-xs text-emerald-600 hover:underline">Accept</button>
                      <button onClick={() => act(r._id, 'reject')} className="text-xs text-red-500 hover:underline">Reject</button>
                    </div>
                  )}
                  {tab === 'sent' && r.status === 'Pending' && (
                    <button onClick={() => act(r._id, 'cancel')} className="text-xs text-slate-500 hover:underline">Cancel</button>
                  )}
                  {r.status === 'Accepted' && (
                    <button onClick={() => act(r._id, 'complete')} className="text-xs text-brand-600 hover:underline">Mark Completed</button>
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

export default Requests;
