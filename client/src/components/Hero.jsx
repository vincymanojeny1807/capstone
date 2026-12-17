import StatsRing from './StatsRing.jsx';
import { IconCheck, IconPlus, IconClock } from './Icons.jsx';
import { countdownLabel, formatTime, formatDayLong, relativeDayLabel } from '../utils/time.js';
import { Link } from 'react-router-dom';

export default function Hero({ selected, today, next, counts, total, now, busy, onTake }) {
  const isToday = selected === today;
  const isPast = selected < today;

  let body;
  if (isToday && next) {
    const due = counts.due > 0 && next.rs === 'due';
    body = (
      <>
        <span className="hero-tag"><IconClock size={15} /> Next dose</span>
        <h2 className="hero-name">{next.medicineName}</h2>
        <div className="hero-meta">
          <span>{next.dosage}</span>
          <span>{formatTime(next.time)}</span>
          {next.notes ? <span>{next.notes}</span> : null}
        </div>
        <div className="hero-foot">
          <span className={`countdown ${due ? 'due' : ''}`}>{countdownLabel(next, now)}</span>
          <button className="btn btn-primary" onClick={() => onTake(next)} disabled={busy === next._id}>
            <IconCheck size={18} /> Mark taken
          </button>
        </div>
      </>
    );
  } else if (isToday && total === 0) {
    body = (
      <>
        <h2 className="hero-name">Nothing scheduled today</h2>
        <p className="hero-sub">Add a medicine and it will show up here with a reminder when it is due.</p>
        <div className="hero-foot"><Link className="btn btn-primary" to="/medicines/new" state={{ prefill: { date: selected } }}><IconPlus size={18} /> Add medicine</Link></div>
      </>
    );
  } else if (isToday) {
    const allDone = counts.taken === total;
    body = (
      <>
        <span className="hero-tag">{allDone ? 'All done' : 'No more doses today'}</span>
        <h2 className="hero-name">{allDone ? 'Every dose taken. Nice work.' : 'Nothing left for the rest of today'}</h2>
        <p className="hero-sub">
          {allDone ? 'Your streak grows when you finish a full day.' : `${counts.missed} ${counts.missed === 1 ? 'dose was' : 'doses were'} missed. You can still mark ${counts.missed === 1 ? 'it' : 'them'} as taken below.`}
        </p>
      </>
    );
  } else {
    body = (
      <>
        <span className="hero-tag">{relativeDayLabel(selected, today)}</span>
        <h2 className="hero-name">{formatDayLong(selected)}</h2>
        <p className="hero-sub">
          {total === 0
            ? 'No medicines are scheduled for this day.'
            : isPast
              ? `${counts.taken} of ${total} doses were taken${counts.missed ? `, ${counts.missed} missed` : ''}.`
              : `${total} ${total === 1 ? 'dose is' : 'doses are'} scheduled.`}
        </p>
      </>
    );
  }

  return (
    <section className={`hero ${isToday && next?.rs === 'due' ? 'hero-due' : ''}`}>
      <span className="hero-capsule" aria-hidden="true" />
      <div className="hero-main">{body}</div>
      <StatsRing taken={counts.taken} total={total} />
    </section>
  );
}
