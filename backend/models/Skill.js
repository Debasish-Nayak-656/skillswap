const mongoose = require('mongoose');

// Global master list of skills (used for search/autocomplete/category filters),
// distinct from the skillsOffered/skillsWanted arrays embedded on each User.
const skillSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  category: {
    type: String,
    enum: [
      'Programming', 'Web Development', 'Mobile Development', 'Graphic Design',
      'UI/UX', 'Cybersecurity', 'AI/ML', 'Data Science', 'Communication Skills',
      'Public Speaking', 'Languages', 'Music', 'Video Editing', 'Photography', 'Other'
    ],
    default: 'Other'
  },
  timesOffered: { type: Number, default: 0 },
  timesWanted: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Skill', skillSchema);
