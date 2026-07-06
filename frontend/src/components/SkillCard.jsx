const levelColors = {
  Beginner: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  Intermediate: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  Advanced: 'bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300',
  Expert: 'bg-accent-400/20 text-accent-600 dark:text-accent-400'
};

const SkillCard = ({ skill, onEdit, onDelete }) => (
  <div className="card flex items-center justify-between p-3">
    <div>
      <p className="font-medium text-sm">{skill.name}</p>
      <div className="mt-1 flex items-center gap-2">
        <span className="badge bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">{skill.category}</span>
        <span className={`badge ${levelColors[skill.level] || levelColors.Beginner}`}>{skill.level}</span>
      </div>
    </div>
    {(onEdit || onDelete) && (
      <div className="flex gap-2 text-xs">
        {onEdit && <button onClick={() => onEdit(skill)} className="text-brand-600 hover:underline">Edit</button>}
        {onDelete && <button onClick={() => onDelete(skill)} className="text-red-500 hover:underline">Delete</button>}
      </div>
    )}
  </div>
);

export default SkillCard;
