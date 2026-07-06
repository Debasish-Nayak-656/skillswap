import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import api from '../api/axios';
import Loader from '../components/Loader';

const categories = ['', 'Programming', 'Web Development', 'Mobile Development', 'Graphic Design', 'UI/UX', 'Cybersecurity', 'AI/ML', 'Data Science', 'Communication Skills', 'Public Speaking', 'Languages', 'Music', 'Video Editing', 'Photography', 'Other'];

const Marketplace = () => {
  const [skill, setSkill] = useState('');
  const [category, setCategory] = useState('');
  const [level, setLevel] = useState('');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const search = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/users/search', { params: { skill, category, level } });
      setUsers(data.users);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { search(); }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Skills Marketplace</h1>
        <p className="text-sm text-slate-500">Browse students by the skills they can teach.</p>
      </div>

      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input value={skill} onChange={(e) => setSkill(e.target.value)} placeholder="Search skill e.g. React, Guitar…" className="input-field pl-9" />
        </div>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-field sm:w-52">
          {categories.map((c) => <option key={c} value={c}>{c || 'All Categories'}</option>)}
        </select>
        <select value={level} onChange={(e) => setLevel(e.target.value)} className="input-field sm:w-40">
          <option value="">All Levels</option>
          {['Beginner', 'Intermediate', 'Advanced', 'Expert'].map((l) => <option key={l}>{l}</option>)}
        </select>
        <button onClick={search} className="btn-primary sm:w-32">Search</button>
      </div>

      {loading ? <Loader /> : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {users.length === 0 && <p className="text-sm text-slate-500 col-span-full text-center py-8">No students found matching your filters.</p>}
          {users.map((u) => (
            <Link to={`/profile/${u._id}`} key={u._id} className="card p-4 hover:shadow-md transition">
              <div className="flex items-center gap-3">
                <img src={u.profileImage || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(u.name)}`} className="h-12 w-12 rounded-full object-cover" alt={u.name} />
                <div>
                  <p className="font-semibold">{u.name}</p>
                  <p className="text-xs text-slate-500">{u.college}</p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {u.skillsOffered?.slice(0, 4).map((s) => (
                  <span key={s._id} className="badge bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">{s.name}</span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Marketplace;
