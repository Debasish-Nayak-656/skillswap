import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Users, MessageSquare, Calendar, Star, Info } from 'lucide-react';
import api from '../api/axios';
import Loader from '../components/Loader';

const icons = { match: Users, request: Users, chat: MessageSquare, session: Calendar, review: Star, system: Info };

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data.notifications);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const markAllRead = async () => {
    await api.put('/notifications/read-all');
    load();
  };

  const markRead = async (id) => {
    await api.put(`/notifications/${id}/read`);
    load();
  };

  if (loading) return <Loader full />;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold flex items-center gap-2"><Bell className="h-6 w-6" /> Notifications</h1>
        <button onClick={markAllRead} className="text-sm text-brand-600 hover:underline">Mark all as read</button>
      </div>

      <div className="space-y-2">
        {notifications.length === 0 && <p className="text-sm text-slate-500 text-center py-8">You're all caught up!</p>}
        {notifications.map((n) => {
          const Icon = icons[n.type] || Info;
          return (
            <Link
              to={n.link || '#'}
              key={n._id}
              onClick={() => !n.isRead && markRead(n._id)}
              className={`card p-4 flex items-start gap-3 block ${!n.isRead ? 'border-l-4 border-l-brand-600' : ''}`}
            >
              <div className="rounded-lg bg-brand-50 dark:bg-brand-900/40 p-2 text-brand-600"><Icon className="h-4 w-4" /></div>
              <div>
                <p className="text-sm font-medium">{n.title}</p>
                <p className="text-xs text-slate-500">{n.message}</p>
                <p className="text-[10px] text-slate-400 mt-1">{new Date(n.createdAt).toLocaleString()}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default Notifications;
