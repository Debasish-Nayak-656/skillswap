import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-50 dark:bg-slate-950 px-4">
      <div className="w-full max-w-md card p-8">
        <h1 className="text-2xl font-bold text-center">Reset your password</h1>
        {sent ? (
          <p className="mt-4 text-center text-sm text-slate-600 dark:text-slate-300">
            If that email is registered, a reset link has been generated. Check the response from your backend (or email, once configured) for the token.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" placeholder="Your email" />
            <button disabled={loading} className="btn-primary w-full !py-2.5">{loading ? 'Sending…' : 'Send Reset Link'}</button>
          </form>
        )}
        <p className="mt-5 text-center text-sm text-slate-500">
          <Link to="/login" className="text-brand-600 hover:underline">Back to login</Link>
        </p>
      </div>
    </div>
  );
};

export default ForgotPassword;
