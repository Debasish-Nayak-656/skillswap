import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import SkillCard from '../components/SkillCard';
import Loader from '../components/Loader';

const emptySkill = { name: '', category: 'Other', level: 'Beginner' };
const categories = ['Programming', 'Web Development', 'Mobile Development', 'Graphic Design', 'UI/UX', 'Cybersecurity', 'AI/ML', 'Data Science', 'Communication Skills', 'Public Speaking', 'Languages', 'Music', 'Video Editing', 'Photography', 'Other'];

const Profile = () => {
  const { id } = useParams();
  const { user: me, refreshUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newOffered, setNewOffered] = useState(emptySkill);
  const [newWanted, setNewWanted] = useState(emptySkill);

  const isOwnProfile = !id || id === me?._id;

  const loadProfile = async () => {
    setLoading(true);
    try {
      if (isOwnProfile) {
        setProfile(me);
      } else {
        const { data } = await api.get(`/users/${id}`);
        setProfile(data.user);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadProfile(); }, [id, me]);

  const addSkill = async (type) => {
    const payload = type === 'offered' ? newOffered : newWanted;
    if (!payload.name.trim()) return toast.error('Skill name is required');
    try {
      await api.post(`/users/skills/${type}`, payload);
      toast.success('Skill added');
      type === 'offered' ? setNewOffered(emptySkill) : setNewWanted(emptySkill);
      await refreshUser();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add skill');
    }
  };

  const deleteSkill = async (type, skill) => {
    try {
      await api.delete(`/users/skills/${type}/${skill._id}`);
      toast.success('Skill removed');
      await refreshUser();
    } catch {
      toast.error('Failed to delete skill');
    }
  };

  if (loading || !profile) return <Loader full />;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
      <div className="card p-6 flex items-center gap-4">
        <img
          src={profile.profileImage || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(profile.name)}`}
          className="h-20 w-20 rounded-full object-cover"
          alt={profile.name}
        />
        <div className="flex-1">
          <h1 className="text-xl font-bold">{profile.name}</h1>
          <p className="text-sm text-slate-500">{profile.college}</p>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{profile.bio || 'No bio yet.'}</p>
          <p className="text-xs mt-1 text-accent-600">{'★'.repeat(Math.round(profile.ratingAverage))}{'☆'.repeat(5 - Math.round(profile.ratingAverage))} ({profile.ratingCount} reviews)</p>
        </div>
        {isOwnProfile && <a href="/profile/edit" className="btn-secondary text-sm">Edit Profile</a>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <h2 className="font-semibold mb-3">Skills Offered</h2>
          <div className="space-y-2">
            {profile.skillsOffered?.length === 0 && <p className="text-sm text-slate-500">No skills offered yet.</p>}
            {profile.skillsOffered?.map((s) => (
              <SkillCard key={s._id} skill={s} onDelete={isOwnProfile ? () => deleteSkill('offered', s) : undefined} />
            ))}
          </div>
          {isOwnProfile && (
            <div className="mt-3 card p-3 space-y-2">
              <input className="input-field" placeholder="Skill name" value={newOffered.name} onChange={(e) => setNewOffered({ ...newOffered, name: e.target.value })} />
              <div className="flex gap-2">
                <select className="input-field" value={newOffered.category} onChange={(e) => setNewOffered({ ...newOffered, category: e.target.value })}>
                  {categories.map((c) => <option key={c}>{c}</option>)}
                </select>
                <select className="input-field" value={newOffered.level} onChange={(e) => setNewOffered({ ...newOffered, level: e.target.value })}>
                  {['Beginner', 'Intermediate', 'Advanced', 'Expert'].map((l) => <option key={l}>{l}</option>)}
                </select>
              </div>
              <button onClick={() => addSkill('offered')} className="btn-primary w-full text-sm !py-2">Add Skill Offered</button>
            </div>
          )}
        </div>

        <div>
          <h2 className="font-semibold mb-3">Skills Wanted</h2>
          <div className="space-y-2">
            {profile.skillsWanted?.length === 0 && <p className="text-sm text-slate-500">No skills wanted yet.</p>}
            {profile.skillsWanted?.map((s) => (
              <SkillCard key={s._id} skill={s} onDelete={isOwnProfile ? () => deleteSkill('wanted', s) : undefined} />
            ))}
          </div>
          {isOwnProfile && (
            <div className="mt-3 card p-3 space-y-2">
              <input className="input-field" placeholder="Skill name" value={newWanted.name} onChange={(e) => setNewWanted({ ...newWanted, name: e.target.value })} />
              <div className="flex gap-2">
                <select className="input-field" value={newWanted.category} onChange={(e) => setNewWanted({ ...newWanted, category: e.target.value })}>
                  {categories.map((c) => <option key={c}>{c}</option>)}
                </select>
                <select className="input-field" value={newWanted.level} onChange={(e) => setNewWanted({ ...newWanted, level: e.target.value })}>
                  {['Beginner', 'Intermediate', 'Advanced', 'Expert'].map((l) => <option key={l}>{l}</option>)}
                </select>
              </div>
              <button onClick={() => addSkill('wanted')} className="btn-primary w-full text-sm !py-2">Add Skill Wanted</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
