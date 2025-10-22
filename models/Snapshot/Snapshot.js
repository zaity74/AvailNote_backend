// models/Snapshot.js
import mongoose from 'mongoose';

const SnapshotSchema = new mongoose.Schema({
  entity_type:  { type: String, required: true },              // 'league', 'match', 'player', ...
  entity_id:    { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  payload:      { type: mongoose.Schema.Types.Mixed, required: true, select: false },
  hash:         { type: String, required: true, index: true },
  operation:    { type: String, enum: ['create','update','upsert','save'], default: 'save' },
  source_url:   { type: String, maxlength: 500, select: false },
  fetched_at:   { type: Date, select: false },                 // quand la page a été scrapée
  snapshot_at:  { type: Date, required: true, default: () => new Date() }
}, {
  collection: 'snapshots',
  timestamps: true
});

// lecture rapide du dernier snapshot
SnapshotSchema.index({ entity_type: 1, entity_id: 1, snapshot_at: -1 });

export default mongoose.model('Snapshot', SnapshotSchema);
