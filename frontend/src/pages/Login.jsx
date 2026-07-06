import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Repeat } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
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
        <h1 className="mt-4 text-center text-2xl font-bold">Welcome back</h1>
        <p className="text-center text-sm text-slate-500 mt-1">Log in to continue swapping skills.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="text-sm font-medium">Email</label>
            <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-field mt-1" placeholder="jane@college.edu" />
          </div>
          <div>
            <label className="text-sm font-medium">Password</label>
            <input required type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input-field mt-1" placeholder="••••••••" />
          </div>
          <div className="text-right">
            <Link to="/forgot-password" className="text-xs text-brand-600 hover:underline">Forgot password?</Link>
          </div>
          <button disabled={loading} className="btn-primary w-full !py-2.5">
            {loading ? 'Logging in…' : 'Log In'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-500">
          New to SkillSwap? <Link to="/register" className="text-brand-600 font-medium hover:underline">Create an account</Link>
        </p>
        <p className="mt-3 text-center text-xs text-slate-400">Demo: aditi@example.com / password123</p>
      </div>
    </div>
  );
};

export default Login;
