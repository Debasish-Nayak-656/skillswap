import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Users, Repeat, Calendar, Star, Activity, ShieldOff, Trash2 } from 'lucide-react';
import api from '../api/axios';
import Loader from '../components/Loader';

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('overview');

  const load = async () => {
    setLoading(true);
    try {
      const [{ data: a }, { data: u }] = await Promise.all([
        api.get('/admin/analytics'),
        api.get('/admin/users')
      ]);
      setAnalytics(a.analytics);
      setUsers(u.users);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const toggleBan = async (id) => {
    try {
      await api.put(`/admin/users/${id}/ban`);
      toast.success('User status updated');
      load();
    } catch {
      toast.error('Action failed');
    }
  };

  const removeUser = async (id) => {
    if (!confirm('Permanently delete this user?')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      toast.success('User deleted');
      load();
    } catch {
      toast.error('Delete failed');
    }
  };

  if (loading) return <Loader full />;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      <h1 className="text-2xl font-bold">Admin Dashboard</h1>

      <div className="flex gap-2">
        {['overview', 'users'].map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`rounded-lg px-4 py-2 text-sm font-medium capitalize ${tab === t ? 'bg-brand-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { icon: Users, label: 'Total Users', value: analytics.totalUsers },
            { icon: Repeat, label: 'Total Requests', value: analytics.totalRequests },
            { icon: Calendar, label: 'Total Sessions', value: analytics.totalSessions },
            { icon: Star, label: 'Total Reviews', value: analytics.totalReviews },
            { icon: Activity, label: 'Active Today', value: analytics.activeToday }
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="card p-4 flex items-center gap-3">
              <div className="rounded-xl bg-brand-50 dark:bg-brand-900/40 p-3 text-brand-600"><Icon className="h-5 w-5" /></div>
              <div>
                <p className="text-2xl font-bold">{value}</p>
                <p className="text-xs text-slate-500">{label}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'users' && (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800 text-left">
              <tr>
                <th className="p-3">Name</th>
                <th className="p-3">Email</th>
                <th className="p-3">Role</th>
                <th className="p-3">Status</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} className="border-t border-slate-100 dark:border-slate-800">
                  <td className="p-3">{u.name}</td>
                  <td className="p-3 text-slate-500">{u.email}</td>
                  <td className="p-3 capitalize">{u.role}</td>
                  <td className="p-3">
                    <span className={`badge ${u.isBanned ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'}`}>
                      {u.isBanned ? 'Banned' : 'Active'}
                    </span>
                  </td>
                  <td className="p-3 flex gap-3">
                    {u.role !== 'admin' && (
                      <>
                        <button onClick={() => toggleBan(u._id)} title="Ban/Unban" className="text-amber-600 hover:underline flex items-center gap-1 text-xs">
                          <ShieldOff className="h-3.5 w-3.5" /> {u.isBanned ? 'Unban' : 'Ban'}
                        </button>
                        <button onClick={() => removeUser(u._id)} title="Delete" className="text-red-500 hover:underline flex items-center gap-1 text-xs">
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
