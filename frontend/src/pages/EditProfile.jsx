import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const EditProfile = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: user.name, bio: user.bio || '', college: user.college || '', experienceLevel: user.experienceLevel
  });
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.put('/users/profile', form);
      if (imageFile) {
        const fd = new FormData();
        fd.append('profileImage', imageFile);
        await api.put('/users/profile/picture', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      }
      await refreshUser();
      toast.success('Profile updated');
      navigate('/profile');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-xl font-bold mb-6">Edit Profile</h1>
      <form onSubmit={handleSubmit} className="card p-6 space-y-4">
        <div>
          <label className="text-sm font-medium">Profile Picture</label>
          <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files[0])} className="input-field mt-1" />
        </div>
        <div>
          <label className="text-sm font-medium">Name</label>
          <input className="input-field mt-1" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div>
          <label className="text-sm font-medium">College / University</label>
          <input className="input-field mt-1" value={form.college} onChange={(e) => setForm({ ...form, college: e.target.value })} />
        </div>
        <div>
          <label className="text-sm font-medium">Bio</label>
          <textarea maxLength={500} rows={4} className="input-field mt-1" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
        </div>
        <div>
          <label className="text-sm font-medium">Experience Level</label>
          <select className="input-field mt-1" value={form.experienceLevel} onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })}>
            {['Beginner', 'Intermediate', 'Advanced', 'Expert'].map((l) => <option key={l}>{l}</option>)}
          </select>
        </div>
        <button disabled={loading} className="btn-primary w-full !py-2.5">{loading ? 'Saving…' : 'Save Changes'}</button>
      </form>
    </div>
  );
};

export default EditProfile;
