import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';

const Reviews = () => {
  const { userId } = useParams();
  const { user } = useAuth();
  const targetId = userId === 'me' || !userId ? user._id : userId;
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [completedSessions, setCompletedSessions] = useState([]);
  const [form, setForm] = useState({ sessionId: '', revieweeId: '', rating: 5, comment: '', skill: '' });
  const [showForm, setShowForm] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/reviews/${targetId}`);
      setReviews(data.reviews);
      if (targetId === user._id) {
        const { data: sessData } = await api.get('/sessions', { params: { status: 'Completed' } });
        setCompletedSessions(sessData.sessions);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [targetId]);

  const pickSession = (s) => {
    const other = s.participants.find((p) => p._id !== user._id);
    setForm({ sessionId: s._id, revieweeId: other._id, rating: 5, comment: '', skill: s.skill });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/reviews', form);
      toast.success('Review submitted');
      setShowForm(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    }
  };

  if (loading) return <Loader full />;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{targetId === user._id ? 'My Reviews' : 'Reviews'}</h1>
        {targetId === user._id && completedSessions.length > 0 && (
          <button onClick={() => setShowForm(!showForm)} className="btn-primary">{showForm ? 'Cancel' : '+ Leave a Review'}</button>
        )}
      </div>

      {showForm && (
        <div className="card p-5 space-y-3">
          <p className="text-sm font-medium">Pick a completed session:</p>
          <div className="flex flex-wrap gap-2">
            {completedSessions.map((s) => {
              const other = s.participants.find((p) => p._id !== user._id);
              return (
                <button key={s._id} onClick={() => pickSession(s)} className="badge bg-slate-100 dark:bg-slate-800 hover:bg-brand-50">
                  {other?.name} — {s.skill}
                </button>
              );
            })}
          </div>
          {form.sessionId && (
            <form onSubmit={handleSubmit} className="space-y-3 pt-2">
              <div>
                <label className="text-sm font-medium">Rating</label>
                <select className="input-field mt-1" value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}>
                  {[5, 4, 3, 2, 1].map((r) => <option key={r} value={r}>{r} Star{r > 1 && 's'}</option>)}
                </select>
              </div>
              <textarea placeholder="Write your review…" className="input-field" value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} />
              <button className="btn-primary w-full">Submit Review</button>
            </form>
          )}
        </div>
      )}

      <div className="space-y-3">
        {reviews.length === 0 && <p className="text-sm text-slate-500 text-center py-8">No reviews yet.</p>}
        {reviews.map((r) => (
          <div key={r._id} className="card p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <img src={r.reviewer.profileImage || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(r.reviewer.name)}`} className="h-8 w-8 rounded-full object-cover" alt={r.reviewer.name} />
                <p className="text-sm font-medium">{r.reviewer.name}</p>
              </div>
              <span className="text-accent-600 text-sm">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
            </div>
            {r.comment && <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">{r.comment}</p>}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Reviews;
