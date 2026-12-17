import { addDays, parseDay } from '../utils/time.js';
import { IconChevronLeft, IconChevronRight } from './Icons.jsx';

export default function WeekStrip({ selected, today, onSelect }) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(selected, i - 3));

  return (
    <div className="week-strip">
      <button className="icon-btn" onClick={() => onSelect(addDays(selected, -1))} aria-label="Previous day"><IconChevronLeft /></button>
      <div className="days" role="tablist" aria-label="Pick a day">
        {days.map((d) => {
          const date = parseDay(d);
          return (
            <button
              key={d}
              role="tab"
              aria-selected={d === selected}
              className={`day ${d === selected ? 'active' : ''} ${d === today ? 'today' : ''}`}
              onClick={() => onSelect(d)}
            >
              <span className="day-name">{date.toLocaleDateString('en-US', { weekday: 'short' })}</span>
              <span className="day-num">{date.getDate()}</span>
            </button>
          );
        })}
      </div>
      <button className="icon-btn" onClick={() => onSelect(addDays(selected, 1))} aria-label="Next day"><IconChevronRight /></button>
      {selected !== today && (
        <button className="btn btn-ghost btn-sm" onClick={() => onSelect(today)}>Back to today</button>
      )}
    </div>
  );
}
