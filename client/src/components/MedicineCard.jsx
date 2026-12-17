import StatusChip from './StatusChip.jsx';
import { IconCheck, IconUndo, IconEdit, IconTrash, IconCopy, IconPill } from './Icons.jsx';
import { formatTimeParts } from '../utils/time.js';

export default function MedicineCard({ med, status, busy, preview, onToggle, onEdit, onDelete, onDuplicate }) {
  const taken = med.status === 'Taken';
  const t = formatTimeParts(med.time || '08:00');
  const takenAt = med.takenAt ? new Date(med.takenAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : null;

  return (
    <article className={`med-card st-${status}`}>
      <div className="med-time" aria-label={`${t.main} ${t.ampm}`}>
        <span className="med-time-main">{t.main}</span>
        <span className="med-time-ampm">{t.ampm}</span>
      </div>

      <div className="med-body">
        <div className="med-title">
          <h3>{med.medicineName || 'Medicine name'}</h3>
          <StatusChip status={status} />
        </div>
        <p className="med-dose">
          <IconPill size={15} />
          {med.dosage || 'Dosage'}
        </p>
        {med.notes ? <p className="med-notes">{med.notes}</p> : null}
        {taken && takenAt ? <p className="med-taken-at">Marked as taken at {takenAt}</p> : null}
      </div>

      {!preview && (
        <div className="med-actions">
          <button className={`btn btn-sm ${taken ? 'btn-ghost' : 'btn-take'}`} onClick={onToggle} disabled={busy}>
            {taken ? <><IconUndo size={16} /> Undo</> : <><IconCheck size={16} /> Mark taken</>}
          </button>
          <div className="icon-row">
            <button className="icon-btn sm" onClick={onEdit} aria-label={`Edit ${med.medicineName}`} title="Edit"><IconEdit size={16} /></button>
            <button className="icon-btn sm" onClick={onDuplicate} aria-label={`Duplicate ${med.medicineName}`} title="Duplicate"><IconCopy size={16} /></button>
            <button className="icon-btn sm danger" onClick={onDelete} aria-label={`Delete ${med.medicineName}`} title="Delete"><IconTrash size={16} /></button>
          </div>
        </div>
      )}
    </article>
  );
}
