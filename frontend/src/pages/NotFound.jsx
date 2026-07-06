import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
    <p className="font-display text-7xl font-bold text-brand-600">404</p>
    <h1 className="text-xl font-semibold">Page not found</h1>
    <p className="text-sm text-slate-500">The page you're looking for doesn't exist or has been moved.</p>
    <Link to="/" className="btn-primary">Back to Home</Link>
  </div>
);

export default NotFound;
