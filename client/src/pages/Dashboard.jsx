import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { medApi } from '../api/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import Hero from '../components/Hero.jsx';
import WeekStrip from '../components/WeekStrip.jsx';
import MedicineCard from '../components/MedicineCard.jsx';
import AdherencePanel from '../components/AdherencePanel.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import { IconPlus, IconSearch, IconPill } from '../components/Icons.jsx';
import { getReminderStatus, greeting, periodOf, todayStr, formatTime } from '../utils/time.js';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'due', label: 'Due now' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'missed', label: 'Missed' },
  { key: 'taken', label: 'Taken' },
];
const PERIODS = ['Morning', 'Afternoon', 'Evening', 'Night'];

export default function Dashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [selected, setSelected] = useState(() => location.state?.date || todayStr());
  const [meds, setMeds] = useState([]);
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [now, setNow] = useState(new Date());
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Re-check every reminder label twice a minute
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);

  const today = todayStr(now);

  const load = useCallback(async () => {
    try {
      setError('');
      setMeds(await medApi.list({ date: selected }));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [selected]);

  const loadStats = useCallback(async () => {
    try {
      setStats(await medApi.stats(30, todayStr()));
    } catch {
      /* the chart is optional, ignore errors */
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    load();
  }, [load]);
  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const items = useMemo(() => meds.map((m) => ({ ...m, rs: getReminderStatus(m, now) })), [meds, now]);
  const counts = useMemo(() => {
    const c = { taken: 0, due: 0, upcoming: 0, missed: 0 };
    items.forEach((i) => (c[i.rs] += 1));
    return c;
  }, [items]);

  const next = useMemo(() => items.find((i) => i.rs === 'due') || items.find((i) => i.rs === 'upcoming') || null, [items]);

  // Show the number of due doses in the browser tab title
  useEffect(() => {
    document.title = selected === today && counts.due > 0 ? `(${counts.due}) Due now · Dosewise` : 'Dosewise';
    return () => {
      document.title = 'Dosewise';
    };
  }, [counts.due, selected, today]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((i) => (filter === 'all' || i.rs === filter) && (!q || i.medicineName.toLowerCase().includes(q)));
  }, [items, filter, search]);

  const groups = useMemo(
    () => PERIODS.map((p) => ({ period: p, list: visible.filter((i) => periodOf(i.time) === p) })).filter((g) => g.list.length),
    [visible]
  );

  const toggle = async (m) => {
    const nextStatus = m.status === 'Taken' ? 'Pending' : 'Taken';
    setBusyId(m._id);
    try {
      const updated = await medApi.setStatus(m._id, nextStatus);
      setMeds((list) => list.map((x) => (x._id === m._id ? updated : x)));
      toast.success(nextStatus === 'Taken' ? `${m.medicineName} marked as taken` : `${m.medicineName} set back to pending`);
      loadStats();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await medApi.remove(toDelete._id);
      setMeds((list) => list.filter((x) => x._id !== toDelete._id));
      toast.success(`${toDelete.medicineName} deleted`);
      setToDelete(null);
      loadStats();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setDeleting(false);
    }
  };

  const duplicate = (m) =>
    navigate('/medicines/new', { state: { prefill: { medicineName: m.medicineName, dosage: m.dosage, time: m.time, notes: m.notes, date: selected } } });

  const firstName = (user?.name || '').split(' ')[0];

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{greeting(now)}, {firstName}</h1>
          <p className="muted">{counts.due > 0 && selected === today ? `${counts.due} ${counts.due === 1 ? 'dose is' : 'doses are'} due right now.` : 'Here is your medicine plan.'}</p>
        </div>
        <Link to="/medicines/new" state={{ prefill: { date: selected } }} className="btn btn-primary"><IconPlus size={18} /> Add medicine</Link>
      </div>

      <WeekStrip selected={selected} today={today} onSelect={(d) => { setSelected(d); setFilter('all'); }} />

      {error && <div className="alert" role="alert">{error} <button className="link-btn" onClick={load}>Try again</button></div>}

      <div className="dash-grid">
        <div className="dash-main">
          <Hero selected={selected} today={today} next={next} counts={counts} total={items.length} now={now} busy={busyId} onTake={toggle} />

          <div className="stat-row">
            <div className="stat st-taken"><i className="dot" /><strong>{counts.taken}</strong><span>Taken</span></div>
            <div className="stat st-due"><i className="dot" /><strong>{counts.due}</strong><span>Due now</span></div>
            <div className="stat st-upcoming"><i className="dot" /><strong>{counts.upcoming}</strong><span>Upcoming</span></div>
            <div className="stat st-missed"><i className="dot" /><strong>{counts.missed}</strong><span>Missed</span></div>
          </div>

          <div className="toolbar">
            <div className="filters" role="group" aria-label="Filter by status">
              {FILTERS.map((f) => (
                <button key={f.key} className={`filter-chip ${filter === f.key ? 'active' : ''} ${f.key !== 'all' ? `st-${f.key}` : ''}`} onClick={() => setFilter(f.key)} aria-pressed={filter === f.key}>
                  {f.label}
                  <span>{f.key === 'all' ? items.length : counts[f.key]}</span>
                </button>
              ))}
            </div>
            <label className="search">
              <IconSearch size={16} />
              <input type="search" placeholder="Search medicines" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search medicines" />
            </label>
          </div>

          {loading ? (
            <div className="med-list">
              {[1, 2, 3].map((i) => <div key={i} className="skeleton" />)}
            </div>
          ) : groups.length === 0 ? (
            <div className="empty">
              <span className="empty-icon"><IconPill size={28} /></span>
              <h3>{items.length === 0 ? 'No medicines for this day' : 'Nothing matches your filter'}</h3>
              <p>{items.length === 0 ? 'Add a medicine to see it here with a reminder when it is due.' : 'Try another filter or clear the search.'}</p>
              {items.length === 0 ? (
                <Link to="/medicines/new" state={{ prefill: { date: selected } }} className="btn btn-primary"><IconPlus size={18} /> Add medicine</Link>
              ) : (
                <button className="btn btn-ghost" onClick={() => { setFilter('all'); setSearch(''); }}>Clear filters</button>
              )}
            </div>
          ) : (
            groups.map((g) => (
              <section key={g.period} className="group">
                <h2 className="group-title">{g.period}<span>{g.list.length}</span></h2>
                <div className="med-list">
                  {g.list.map((m) => (
                    <MedicineCard
                      key={m._id}
                      med={m}
                      status={m.rs}
                      busy={busyId === m._id}
                      onToggle={() => toggle(m)}
                      onEdit={() => navigate(`/medicines/${m._id}/edit`)}
                      onDuplicate={() => duplicate(m)}
                      onDelete={() => setToDelete(m)}
                    />
                  ))}
                </div>
              </section>
            ))
          )}
        </div>

        <aside className="dash-aside">
          <AdherencePanel stats={stats} today={today} />
          {next && selected === today && (
            <section className="panel">
              <h2>Coming up</h2>
              <ul className="mini-list">
                {items.filter((i) => i.rs === 'upcoming').slice(0, 4).map((i) => (
                  <li key={i._id}><span>{formatTime(i.time)}</span><strong>{i.medicineName}</strong></li>
                ))}
                {items.filter((i) => i.rs === 'upcoming').length === 0 && <li className="muted">Nothing else later today.</li>}
              </ul>
            </section>
          )}
        </aside>
      </div>

      {toDelete && (
        <ConfirmModal
          title={`Delete ${toDelete.medicineName}?`}
          message="This removes the medicine and its reminder. You can't undo this."
          busy={deleting}
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </>
  );
}
