const mongoose = require('mongoose');

// Represents a skill exchange request sent from one user to another
const requestSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  skillOffered: { type: String, required: true }, // skill the sender will teach
  skillRequested: { type: String, required: true }, // skill the sender wants to learn
  message: { type: String, default: '', maxlength: 500 },
  status: { type: String, enum: ['Pending', 'Accepted', 'Rejected', 'Completed', 'Cancelled'], default: 'Pending' }
}, { timestamps: true });

requestSchema.index({ sender: 1, receiver: 1, status: 1 });

module.exports = mongoose.model('Request', requestSchema);
