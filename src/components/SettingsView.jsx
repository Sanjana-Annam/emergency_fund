import { useMemo, useState } from 'react';
import {
  Calendar,
  Download,
  RotateCcw,
  CheckCircle2,
  Clock,
  AlertCircle,
  StickyNote,
  ChevronRight,
} from 'lucide-react';
import { exportChallengeCSV, formatDisplayDate, formatINR } from '../utils/challenge';

export default function SettingsView({
  startDate,
  onChangeStartDate,
  onResetChallenge,
  days,
  onSelectDay,
}) {
  const [ledgerTab, setLedgerTab] = useState('pending');
  const [confirmReset, setConfirmReset] = useState(false);

  const completedDays = useMemo(
    () => days.filter((d) => d.status === 'completed').reverse(),
    [days]
  );

  const pendingDays = useMemo(
    () => days.filter((d) => d.status === 'due' || d.status === 'overdue'),
    [days]
  );

  const displayedList = ledgerTab === 'completed' ? completedDays : pendingDays;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Personalization & Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Start Date */}
        <div className="rounded-2xl bg-white border border-stone-200/80 p-6 shadow-sm space-y-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1C2526] font-display">
                Challenge Start Date
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                Day 1 begins on this date. Changing it automatically recalculates today&apos;s
                challenge day and overdue status.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                if (e.target.value) onChangeStartDate(e.target.value);
              }}
              className="rounded-xl border border-stone-200 bg-[#FAF8F3] px-4 py-2.5 text-sm font-medium text-[#1C2526] focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
            />
            <span className="text-xs text-stone-500">
              Current start: <strong className="text-stone-700">{formatDisplayDate(startDate)}</strong>
            </span>
          </div>
        </div>

        {/* Export & Reset */}
        <div className="rounded-2xl bg-white border border-stone-200/80 p-6 shadow-sm space-y-4">
          <div>
            <h3 className="text-base font-bold text-[#1C2526] font-display">
              Data &amp; Backup
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              All progress is saved automatically in your browser. Export a CSV copy anytime.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => exportChallengeCSV(days)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shadow-emerald-600/20 transition-all"
            >
              <Download className="w-4 h-4" />
              Export CSV History
            </button>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-stone-100 hover:bg-rose-50 text-stone-700 hover:text-rose-700 border border-stone-200 hover:border-rose-200 transition-all"
              >
                <RotateCcw className="w-4 h-4" />
                Reset Challenge
              </button>
            ) : (
              <div className="w-full rounded-xl bg-rose-50 border border-rose-200 p-3.5 space-y-2.5 animate-fade-in">
                <p className="text-xs font-semibold text-rose-900">
                  Are you sure? This will clear all saved days and notes permanently.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-stone-200 text-stone-700 hover:bg-stone-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onResetChallenge();
                      setConfirmReset(false);
                    }}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white"
                  >
                    Yes, Reset Everything
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Completed & Pending Savings Ledger */}
      <div className="rounded-2xl bg-white border border-stone-200/80 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-[#1C2526] font-display">
              Completed &amp; Pending Savings
            </h3>
            <p className="text-xs text-stone-500">
              Review your confirmed deposits or catch up on pending days.
            </p>
          </div>

          <div className="flex gap-1.5 bg-stone-100 p-1 rounded-xl w-fit">
            <button
              type="button"
              onClick={() => setLedgerTab('pending')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                ledgerTab === 'pending'
                  ? 'bg-white text-[#1C2526] shadow-sm'
                  : 'text-stone-600 hover:text-[#1C2526]'
              }`}
            >
              Pending &amp; Overdue ({pendingDays.length})
            </button>
            <button
              type="button"
              onClick={() => setLedgerTab('completed')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                ledgerTab === 'completed'
                  ? 'bg-white text-[#1C2526] shadow-sm'
                  : 'text-stone-600 hover:text-[#1C2526]'
              }`}
            >
              Completed ({completedDays.length})
            </button>
          </div>
        </div>

        {displayedList.length === 0 ? (
          <div className="p-10 text-center text-sm text-stone-500">
            {ledgerTab === 'pending'
              ? 'No pending or overdue savings right now. Great job!'
              : 'No completed savings logged yet. Start with Day 1!'}
          </div>
        ) : (
          <div className="divide-y divide-stone-100 max-h-[420px] overflow-y-auto">
            {displayedList.map((d) => (
              <button
                key={d.day}
                type="button"
                onClick={() => onSelectDay(d)}
                className="w-full px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-[#FAF8F3] transition-colors text-left"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`p-2 rounded-xl shrink-0 ${
                      d.status === 'completed'
                        ? 'bg-emerald-50 text-emerald-600'
                        : d.status === 'due'
                          ? 'bg-amber-50 text-amber-600'
                          : 'bg-rose-50 text-rose-600'
                    }`}
                  >
                    {d.status === 'completed' ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : d.status === 'due' ? (
                      <Clock className="w-4 h-4" />
                    ) : (
                      <AlertCircle className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#1C2526]">
                        Day {d.day}
                      </span>
                      <span className="text-xs text-stone-400">•</span>
                      <span className="text-xs text-stone-500">
                        {formatDisplayDate(d.scheduledDate)}
                      </span>
                    </div>
                    {d.note && (
                      <p className="text-xs text-stone-500 truncate flex items-center gap-1 mt-0.5">
                        <StickyNote className="w-3 h-3 shrink-0" />
                        {d.note}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <p className="text-sm font-bold text-[#1C2526] font-display">
                      {formatINR(d.amount)}
                    </p>
                    <p className="text-[11px] text-stone-400 capitalize">{d.status}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-stone-400" />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
