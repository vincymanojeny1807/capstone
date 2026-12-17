import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { medApi } from '../api/api.js';
import { useToast } from '../context/ToastContext.jsx';
import MedicineCard from '../components/MedicineCard.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import { IconPlus, IconSearch, IconPill } from '../components/Icons.jsx';
import { dayOf, getReminderStatus, relativeDayLabel, todayStr } from '../utils/time.js';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'due', label: 'Due now' },
  { key: 'missed', label: 'Missed' },
  { key: 'taken', label: 'Taken' },
];

export default function AllMedicines() {
  const toast = useToast();
  const navigate = useNavigate();
  const [meds, setMeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [newestFirst, setNewestFirst] = useState(false);
  const [now, setNow] = useState(new Date());
  const [busyId, setBusyId] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);

  const load = async () => {
    try {
      setError('');
      setMeds(await medApi.list());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, []);

  const today = todayStr(now);
  const items = useMemo(() => meds.map((m) => ({ ...m, rs: getReminderStatus(m, now) })), [meds, now]);
  const counts = useMemo(() => {
    const c = { all: items.length, taken: 0, due: 0, upcoming: 0, missed: 0 };
    items.forEach((i) => (c[i.rs] += 1));
    return c;
  }, [items]);

  const groups = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = items.filter((i) => (filter === 'all' || i.rs === filter) && (!q || i.medicineName.toLowerCase().includes(q)));
    const map = new Map();
    filtered.forEach((i) => {
      const d = dayOf(i);
      if (!map.has(d)) map.set(d, []);
      map.get(d).push(i);
    });
    const days = [...map.keys()].sort();
    if (newestFirst) days.reverse();
    return days.map((d) => ({ day: d, list: map.get(d) }));
  }, [items, filter, search, newestFirst]);

  const toggle = async (m) => {
    const nextStatus = m.status === 'Taken' ? 'Pending' : 'Taken';
    setBusyId(m._id);
    try {
      const updated = await medApi.setStatus(m._id, nextStatus);
      setMeds((list) => list.map((x) => (x._id === m._id ? updated : x)));
      toast.success(nextStatus === 'Taken' ? `${m.medicineName} marked as taken` : `${m.medicineName} set back to pending`);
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
    } catch (e) {
      toast.error(e.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>All medicines</h1>
          <p className="muted">{items.length} {items.length === 1 ? 'entry' : 'entries'} across every day.</p>
        </div>
        <Link to="/medicines/new" className="btn btn-primary"><IconPlus size={18} /> Add medicine</Link>
      </div>

      {error && <div className="alert" role="alert">{error} <button className="link-btn" onClick={load}>Try again</button></div>}

      <div className="toolbar">
        <div className="filters" role="group" aria-label="Filter by status">
          {FILTERS.map((f) => (
            <button key={f.key} className={`filter-chip ${filter === f.key ? 'active' : ''} ${f.key !== 'all' ? `st-${f.key}` : ''}`} onClick={() => setFilter(f.key)} aria-pressed={filter === f.key}>
              {f.label}<span>{counts[f.key]}</span>
            </button>
          ))}
        </div>
        <div className="toolbar-right">
          <label className="search">
            <IconSearch size={16} />
            <input type="search" placeholder="Search medicines" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search medicines" />
          </label>
          <button className="btn btn-ghost btn-sm" onClick={() => setNewestFirst((v) => !v)}>{newestFirst ? 'Newest first' : 'Oldest first'}</button>
        </div>
      </div>

      {loading ? (
        <div className="med-list">{[1, 2, 3, 4].map((i) => <div key={i} className="skeleton" />)}</div>
      ) : groups.length === 0 ? (
        <div className="empty">
          <span className="empty-icon"><IconPill size={28} /></span>
          <h3>{items.length === 0 ? 'You have not added any medicines yet' : 'Nothing matches your filter'}</h3>
          <p>{items.length === 0 ? 'Add your first medicine to start getting reminders.' : 'Try another filter or clear the search.'}</p>
          {items.length === 0 ? <Link to="/medicines/new" className="btn btn-primary"><IconPlus size={18} /> Add medicine</Link> : <button className="btn btn-ghost" onClick={() => { setFilter('all'); setSearch(''); }}>Clear filters</button>}
        </div>
      ) : (
        groups.map((g) => (
          <section key={g.day} className="group">
            <h2 className="group-title">{relativeDayLabel(g.day, today)}<span>{g.list.filter((i) => i.rs === 'taken').length} of {g.list.length} taken</span></h2>
            <div className="med-list">
              {g.list.map((m) => (
                <MedicineCard
                  key={m._id}
                  med={m}
                  status={m.rs}
                  busy={busyId === m._id}
                  onToggle={() => toggle(m)}
                  onEdit={() => navigate(`/medicines/${m._id}/edit`)}
                  onDuplicate={() => navigate('/medicines/new', { state: { prefill: { medicineName: m.medicineName, dosage: m.dosage, time: m.time, notes: m.notes, date: today } } })}
                  onDelete={() => setToDelete(m)}
                />
              ))}
            </div>
          </section>
        ))
      )}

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
