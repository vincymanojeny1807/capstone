import { STATUS_LABEL } from '../utils/time.js';

export default function StatusChip({ status }) {
  return (
    <span className={`status-chip st-${status}`}>
      <i className="dot" />
      {STATUS_LABEL[status]}
    </span>
  );
}
