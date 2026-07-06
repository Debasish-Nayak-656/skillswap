import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Repeat } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', college: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form);
      toast.success('Account created! Welcome to SkillSwap.');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-50 dark:bg-slate-950 px-4">
      <div className="w-full max-w-md card p-8">
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-bold text-brand-600 justify-center">
          <Repeat className="h-6 w-6" /> SkillSwap
        </Link>
        <h1 className="mt-4 text-center text-2xl font-bold">Create your account</h1>
        <p className="text-center text-sm text-slate-500 mt-1">Start trading skills with students worldwide.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="text-sm font-medium">Full Name</label>
            <input required name="name" value={form.name} onChange={handleChange} className="input-field mt-1" placeholder="Jane Doe" />
          </div>
          <div>
            <label className="text-sm font-medium">Email</label>
            <input required type="email" name="email" value={form.email} onChange={handleChange} className="input-field mt-1" placeholder="jane@college.edu" />
          </div>
          <div>
            <label className="text-sm font-medium">College / University</label>
            <input name="college" value={form.college} onChange={handleChange} className="input-field mt-1" placeholder="Your institution" />
          </div>
          <div>
            <label className="text-sm font-medium">Password</label>
            <input required minLength={6} type="password" name="password" value={form.password} onChange={handleChange} className="input-field mt-1" placeholder="At least 6 characters" />
          </div>
          <button disabled={loading} className="btn-primary w-full !py-2.5">
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-500">
          Already have an account? <Link to="/login" className="text-brand-600 font-medium hover:underline">Log in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
