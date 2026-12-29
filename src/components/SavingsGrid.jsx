import { useMemo, useState } from 'react';
import { Check, Clock, AlertCircle, StickyNote, Search } from 'lucide-react';
import { formatINR } from '../utils/challenge';

const FILTERS = [
  { id: 'all', label: 'All 365' },
  { id: 'completed', label: 'Completed' },
  { id: 'actionable', label: 'Due & Overdue' },
  { id: 'upcoming', label: 'Upcoming' },
];

const CARD_STYLES = {
  completed:
    'bg-emerald-50/90 border-emerald-300 text-emerald-950 hover:border-emerald-500 hover:shadow-md hover:shadow-emerald-500/10',
  due: 'bg-amber-50 border-amber-400 text-amber-950 ring-2 ring-amber-400/40 hover:border-amber-500 hover:shadow-md',
  overdue:
    'bg-rose-50/90 border-rose-300 text-rose-950 hover:border-rose-500 hover:shadow-md hover:shadow-rose-500/10',
  upcoming:
    'bg-stone-100/80 border-stone-200/90 text-stone-500 hover:border-stone-300',
};

const ICON_MAP = {
  completed: Check,
  due: Clock,
  overdue: AlertCircle,
  upcoming: Clock,
};

export default function SavingsGrid({ days, rawCurrentDay, onSelectDay }) {
  const [filter, setFilter] = useState('all');
  const [searchDay, setSearchDay] = useState('');

  const filteredDays = useMemo(() => {
    return days.filter((d) => {
      if (filter === 'completed' && d.status !== 'completed') return false;
      if (filter === 'actionable' && d.status !== 'due' && d.status !== 'overdue') return false;
      if (filter === 'upcoming' && d.status !== 'upcoming') return false;

      if (searchDay.trim()) {
        const q = searchDay.trim();
        if (!String(d.day).includes(q) && !String(d.amount).includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [days, filter, searchDay]);

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header & Controls */}
      <div className="rounded-2xl bg-white border border-stone-200/80 p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#1C2526] font-display">
              365-Day Savings Grid
            </h2>
            <p className="text-sm text-stone-500">
              Pick any day matching the money you have today, or follow the daily schedule.
            </p>
          </div>

          {/* Search Day */}
          <div className="relative w-full sm:w-52">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              inputMode="numeric"
              value={searchDay}
              onChange={(e) => setSearchDay(e.target.value)}
              placeholder="Search day or ₹ amount..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-200 bg-[#FAF8F3] text-sm text-[#1C2526] placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
            />
          </div>
        </div>

        {/* Filters + Legend */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1 border-t border-stone-100">
          <div className="flex flex-wrap gap-1.5">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  filter === f.id
                    ? 'bg-[#1C2526] text-white shadow-sm'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-stone-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              Completed
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              Due Today
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              Overdue
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-stone-300" />
              Upcoming
            </span>
          </div>
        </div>
      </div>

      {/* Grid */}
      {filteredDays.length === 0 ? (
        <div className="rounded-2xl bg-white border border-stone-200/80 p-10 text-center text-stone-500 text-sm">
          No days match the selected filter.
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-10 gap-2.5">
          {filteredDays.map((d) => {
            const Icon = ICON_MAP[d.status];
            const isToday = d.day === rawCurrentDay;
            return (
              <button
                key={d.day}
                type="button"
                onClick={() => onSelectDay(d)}
                className={`group relative flex flex-col justify-between rounded-xl border p-2.5 text-left transition-all duration-150 active:scale-[0.97] ${CARD_STYLES[d.status]}`}
              >
                <div className="flex items-center justify-between w-full mb-1.5">
                  <span className="text-[11px] font-semibold opacity-75">
                    D{d.day}
                  </span>
                  <div className="flex items-center gap-1">
                    {d.note && (
                      <StickyNote
                        className="w-3 h-3 opacity-60"
                        aria-label="Has note"
                      />
                    )}
                    <Icon className="w-3.5 h-3.5 shrink-0 opacity-85" />
                  </div>
                </div>

                <div className="flex items-baseline justify-between gap-1">
                  <span className="text-sm font-bold font-display tracking-tight">
                    {formatINR(d.amount)}
                  </span>
                  {isToday && (
                    <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-400/30 text-amber-900">
                      Today
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
