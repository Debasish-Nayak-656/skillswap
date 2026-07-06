import { Link } from 'react-router-dom';
import { Repeat, Users, MessageSquare, Calendar, Star, ShieldCheck } from 'lucide-react';

const features = [
  { icon: Users, title: 'Smart Matching', text: 'Get ranked match recommendations based on skills you offer and want to learn.' },
  { icon: MessageSquare, title: 'Real-Time Chat', text: 'Message your matches instantly with typing indicators and read receipts.' },
  { icon: Calendar, title: 'Session Scheduling', text: 'Book learning sessions, add notes, and track upcoming exchanges.' },
  { icon: Star, title: 'Ratings & Reviews', text: 'Build reputation with 5-star reviews after every completed exchange.' }
];

const Home = () => (
  <div className="min-h-screen bg-gradient-to-b from-brand-50 to-white dark:from-slate-950 dark:to-slate-950">
    <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
      <div className="flex items-center gap-2 font-display text-xl font-bold text-brand-600">
        <Repeat className="h-6 w-6" /> SkillSwap
      </div>
      <div className="flex gap-3">
        <Link to="/login" className="btn-secondary">Log In</Link>
        <Link to="/register" className="btn-primary">Get Started</Link>
      </div>
    </header>

    <section className="mx-auto max-w-4xl px-6 py-20 text-center">
      <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-tight">
        Trade skills, <span className="text-brand-600">not money.</span>
      </h1>
      <p className="mt-5 text-lg text-slate-600 dark:text-slate-300">
        SkillSwap connects students who want to teach and learn from each other — no paid courses required.
        List what you know, list what you want to learn, and let smart matching do the rest.
      </p>
      <div className="mt-8 flex justify-center gap-4">
        <Link to="/register" className="btn-primary !px-6 !py-3 text-base">Join for Free</Link>
        <Link to="/login" className="btn-secondary !px-6 !py-3 text-base">I already have an account</Link>
      </div>
    </section>

    <section className="mx-auto max-w-6xl px-6 pb-24 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {features.map(({ icon: Icon, title, text }) => (
        <div key={title} className="card p-5">
          <Icon className="h-8 w-8 text-brand-600" />
          <h3 className="mt-3 font-semibold">{title}</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{text}</p>
        </div>
      ))}
    </section>

    <footer className="border-t border-slate-200 dark:border-slate-800 py-6 text-center text-sm text-slate-500">
      <span className="inline-flex items-center gap-1"><ShieldCheck className="h-4 w-4" /> Built for students, by students.</span>
    </footer>
  </div>
);

export default Home;
