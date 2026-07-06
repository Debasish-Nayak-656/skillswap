import { Link } from 'react-router-dom';

const MatchCard = ({ match, onSendRequest }) => {
  const { user, matchPercentage, canTeachMe, iCanTeach } = match;
  return (
    <div className="card p-4 flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <img
          src={user.profileImage || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.name)}`}
          className="h-12 w-12 rounded-full object-cover"
          alt={user.name}
        />
        <div className="flex-1">
          <Link to={`/profile/${user._id}`} className="font-semibold hover:text-brand-600">{user.name}</Link>
          <p className="text-xs text-slate-500 dark:text-slate-400">{user.college || 'Independent learner'}</p>
        </div>
        <div className="text-right">
          <p className="text-lg font-bold text-brand-600">{matchPercentage}%</p>
          <p className="text-[10px] text-slate-500">match</p>
        </div>
      </div>

      {canTeachMe.length > 0 && (
        <p className="text-xs text-slate-600 dark:text-slate-300">
          <span className="font-medium text-emerald-600">Can teach you:</span> {canTeachMe.join(', ')}
        </p>
      )}
      {iCanTeach.length > 0 && (
        <p className="text-xs text-slate-600 dark:text-slate-300">
          <span className="font-medium text-brand-600">You can teach them:</span> {iCanTeach.join(', ')}
        </p>
      )}

      <button onClick={() => onSendRequest(match)} className="btn-primary !py-2 text-xs mt-1">
        Send Exchange Request
      </button>
    </div>
  );
};

export default MatchCard;
