import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import MatchCard from '../components/MatchCard';
import Loader from '../components/Loader';

const Matches = () => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [minPercentage, setMinPercentage] = useState(0);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/matches', { params: { minPercentage } });
      setMatches(data.matches);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [minPercentage]);

  const sendRequest = async (match) => {
    const skillOffered = match.iCanTeach[0];
    const skillRequested = match.theyCanTeachYou[0];
    if (!skillOffered || !skillRequested) {
      return toast.error('No direct skill overlap found to build a request from');
    }
    try {
      await api.post('/requests', {
        receiverId: match.user._id,
        skillOffered,
        skillRequested,
        message: `Hi ${match.user.name}, I'd love to trade ${skillOffered} for ${skillRequested}!`
      });
      toast.success('Request sent!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send request');
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Match Recommendations</h1>
          <p className="text-sm text-slate-500">Ranked by how well your skills complement each other.</p>
        </div>
        <select value={minPercentage} onChange={(e) => setMinPercentage(e.target.value)} className="input-field w-40">
          <option value={0}>Any match %</option>
          <option value={25}>25%+</option>
          <option value={50}>50%+</option>
          <option value={75}>75%+</option>
        </select>
      </div>

      {loading ? <Loader /> : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {matches.length === 0 && <p className="text-sm text-slate-500 col-span-full text-center py-8">No matches yet — add skills to your profile to get recommendations.</p>}
          {matches.map((m) => <MatchCard key={m.user._id} match={m} onSendRequest={sendRequest} />)}
        </div>
      )}
    </div>
  );
};

export default Matches;
