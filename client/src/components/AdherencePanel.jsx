import { addDays, parseDay } from '../utils/time.js';
import { IconFlame } from './Icons.jsx';

// stats: [{ date, total, taken }] for the last ~30 days
export default function AdherencePanel({ stats, today }) {
  const byDate = Object.fromEntries(stats.map((s) => [s.date, s]));
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(today, i - 6);
    const s = byDate[d] || { total: 0, taken: 0 };
    return { date: d, total: s.total, taken: s.taken, pct: s.total ? s.taken / s.total : 0 };
  });

  // Overall adherence for days that have already started (today counts too)
  const totals = week.reduce((a, d) => ({ total: a.total + d.total, taken: a.taken + d.taken }), { total: 0, taken: 0 });
  const overall = totals.total ? Math.round((totals.taken / totals.total) * 100) : null;

  // Streak = consecutive fully completed days, counting back from today (or yesterday if today is unfinished)
  let streak = 0;
  let cursor = today;
  const todayStat = byDate[today];
  if (!todayStat || todayStat.taken < todayStat.total) cursor = addDays(today, -1);
  for (let i = 0; i < 30; i += 1) {
    const s = byDate[cursor];
    if (!s || s.total === 0 || s.taken < s.total) break;
    streak += 1;
    cursor = addDays(cursor, -1);
  }

  return (
    <section className="panel" aria-labelledby="adh-title">
      <div className="panel-head">
        <h2 id="adh-title">Last 7 days</h2>
        {overall !== null && <span className="panel-figure">{overall}%</span>}
      </div>

      <div className="week-chart">
        {week.map((d) => (
          <div key={d.date} className="bar-col" title={d.total ? `${d.taken} of ${d.total} taken` : 'Nothing scheduled'}>
            <div className="bar-track">
              <div className={`bar-fill ${d.total === 0 ? 'empty' : ''} ${d.pct === 1 ? 'full' : ''}`} style={{ height: `${d.total ? Math.max(d.pct * 100, 8) : 6}%` }} />
            </div>
            <span className={`bar-label ${d.date === today ? 'now' : ''}`}>{parseDay(d.date).toLocaleDateString('en-US', { weekday: 'narrow' })}</span>
          </div>
        ))}
      </div>

      <div className="streak">
        <span className={`streak-icon ${streak > 0 ? 'lit' : ''}`}><IconFlame size={20} /></span>
        <div>
          <strong>{streak} {streak === 1 ? 'day' : 'days'}</strong>
          <span>{streak > 0 ? 'of every dose taken in a row' : 'Finish every dose today to start a streak'}</span>
        </div>
      </div>
    </section>
  );
}
