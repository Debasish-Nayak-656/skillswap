import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, GraduationCap, Repeat, Calendar, Star, Sparkles } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';

const StatCard = ({ icon: Icon, label, value, to }) => (
  <Link to={to} className="card p-4 flex items-center gap-3 hover:shadow-md transition">
    <div className="rounded-xl bg-brand-50 dark:bg-brand-900/40 p-3 text-brand-600">
      <Icon className="h-5 w-5" />
    </div>
    <div>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
    </div>
  </Link>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/users/dashboard');
        setStats(data.stats);
        setSessions(data.upcomingSessions);
        setReviews(data.recentReviews);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <Loader full />;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Welcome back, {user.name.split(' ')[0]} 👋</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Here's what's happening with your skill exchanges.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard icon={BookOpen} label="Skills Offered" value={stats.totalSkillsOffered} to="/profile" />
        <StatCard icon={GraduationCap} label="Skills Wanted" value={stats.totalSkillsWanted} to="/profile" />
        <StatCard icon={Repeat} label="Active Requests" value={stats.activeRequests} to="/requests" />
        <StatCard icon={Calendar} label="Upcoming Sessions" value={stats.upcomingSessionsCount} to="/sessions" />
        <StatCard icon={Star} label="Rating" value={stats.ratingAverage ? `${stats.ratingAverage}★` : '—'} to="/reviews/me" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Upcoming Sessions</h2>
            <Link to="/sessions" className="text-xs text-brand-600 hover:underline">View all</Link>
          </div>
          <div className="mt-4 space-y-3">
            {sessions.length === 0 && <p className="text-sm text-slate-500">No upcoming sessions yet.</p>}
            {sessions.map((s) => (
              <div key={s._id} className="flex items-center justify-between rounded-xl border border-slate-100 dark:border-slate-800 p-3">
                <div>
                  <p className="text-sm font-medium">{s.skill}</p>
                  <p className="text-xs text-slate-500">{new Date(s.scheduledDate).toLocaleString()}</p>
                </div>
                <span className="badge bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">{s.status}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Recent Reviews</h2>
            <Link to="/reviews/me" className="text-xs text-brand-600 hover:underline">View all</Link>
          </div>
          <div className="mt-4 space-y-3">
            {reviews.length === 0 && <p className="text-sm text-slate-500">No reviews yet.</p>}
            {reviews.map((r) => (
              <div key={r._id} className="rounded-xl border border-slate-100 dark:border-slate-800 p-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">{r.reviewer?.name}</p>
                  <span className="text-xs text-accent-600">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                </div>
                {r.comment && <p className="text-xs text-slate-500 mt-1">{r.comment}</p>}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card p-5 bg-gradient-to-r from-brand-600 to-brand-700 text-white flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Sparkles className="h-6 w-6" />
          <div>
            <p className="font-semibold">Ready for your next match?</p>
            <p className="text-sm text-brand-100">See students who can teach what you want to learn.</p>
          </div>
        </div>
        <Link to="/matches" className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50">
          View Matches
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;
