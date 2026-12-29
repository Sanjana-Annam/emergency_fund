import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  Lock,
  X,
  Calendar,
  StickyNote,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { formatDisplayDate, formatINR } from '../utils/challenge';

const STATUS_META = {
  completed: {
    label: 'Completed',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: CheckCircle2,
  },
  due: {
    label: 'Due Today',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: Clock,
  },
  overdue: {
    label: 'Overdue',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    icon: AlertCircle,
  },
  upcoming: {
    label: 'Upcoming',
    badgeClass: 'bg-stone-100 text-stone-600 border-stone-200',
    icon: Clock,
  },
};

export default function DayModal({ dayObj, onClose, onMarkSaved, onUndoSaved, onSaveNote }) {
  const [confirmingSave, setConfirmingSave] = useState(false);
  const [confirmingUndo, setConfirmingUndo] = useState(false);
  const [note, setNote] = useState(dayObj?.note || '');
  const [noteSavedToast, setNoteSavedToast] = useState(false);

  useEffect(() => {
    setNote(dayObj?.note || '');
    setConfirmingSave(false);
    setConfirmingUndo(false);
    setNoteSavedToast(false);
  }, [dayObj]);

  if (!dayObj) return null;

  const meta = STATUS_META[dayObj.status];
  const StatusIcon = meta.icon;
  const isCompleted = dayObj.status === 'completed';

  const handleSaveNoteClick = () => {
    onSaveNote(dayObj.day, note.trim());
    setNoteSavedToast(true);
    setTimeout(() => setNoteSavedToast(false), 1800);
  };

  const handleConfirmSave = () => {
    onMarkSaved(dayObj.day, note.trim());
    setConfirmingSave(false);
  };

  const handleConfirmUndo = () => {
    onUndoSaved(dayObj.day);
    setConfirmingUndo(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="day-modal-title"
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white shadow-2xl border border-stone-200/80 overflow-hidden animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between px-6 pt-5 pb-4 border-b border-stone-100">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                Day {dayObj.day} of 365
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${meta.badgeClass}`}
              >
                <StatusIcon className="w-3.5 h-3.5" />
                {meta.label}
              </span>
            </div>
            <h3 id="day-modal-title" className="text-2xl font-bold text-[#1C2526] font-display">
              {formatINR(dayObj.amount)}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-4">
          <div className="flex items-center justify-between text-sm bg-[#FAF8F3] rounded-xl px-4 py-3 border border-stone-200/60">
            <div className="flex items-center gap-2 text-stone-600">
              <Calendar className="w-4 h-4 text-emerald-600" />
              <span>Scheduled Date</span>
            </div>
            <span className="font-semibold text-[#1C2526]">
              {formatDisplayDate(dayObj.scheduledDate)}
            </span>
          </div>

          {isCompleted && dayObj.completedAt && (
            <div className="flex items-center justify-between text-sm bg-emerald-50/70 rounded-xl px-4 py-3 border border-emerald-200/70">
              <div className="flex items-center gap-2 text-emerald-800">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Saved On</span>
              </div>
              <span className="font-semibold text-emerald-900">
                {formatDisplayDate(dayObj.completedAt.slice(0, 10))}
              </span>
            </div>
          )}

          {/* Notes */}
          <div>
            <label className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">
              <span className="inline-flex items-center gap-1.5">
                <StickyNote className="w-3.5 h-3.5" />
                Personal Note (Optional)
              </span>
              {noteSavedToast && (
                <span className="text-emerald-600 normal-case font-medium">Note saved</span>
              )}
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g., Transferred to liquid fund"
                maxLength={120}
                className="flex-1 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm text-[#1C2526] placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
              />
              {note !== (dayObj.note || '') && (
                <button
                  type="button"
                  onClick={handleSaveNoteClick}
                  className="px-3 py-2 rounded-xl text-xs font-semibold bg-stone-100 hover:bg-stone-200 text-stone-700 transition-colors"
                >
                  Save Note
                </button>
              )}
            </div>
          </div>

          {/* Action / Confirmation Area */}
          {!isCompleted ? (
            confirmingSave ? (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 space-y-3 animate-fade-in">
                <p className="text-sm font-semibold text-emerald-950 text-center">
                  Have you saved {formatINR(dayObj.amount)} today?
                </p>
                <p className="text-xs text-emerald-700 text-center">
                  Confirming will record this deposit in your emergency fund tracker.
                </p>
                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => setConfirmingSave(false)}
                    className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-white border border-stone-200 text-stone-700 hover:bg-stone-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmSave}
                    className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shadow-emerald-600/20 transition-all"
                  >
                    Yes, Saved {formatINR(dayObj.amount)}
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingSave(true)}
                className="w-full py-3 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                Mark as Saved
              </button>
            )
          ) : confirmingUndo ? (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 space-y-3 animate-fade-in">
              <p className="text-sm font-semibold text-rose-900 text-center">
                Undo saved entry for Day {dayObj.day} ({formatINR(dayObj.amount)})?
              </p>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfirmingUndo(false)}
                  className="flex-1 py-2 rounded-xl text-sm font-semibold bg-white border border-stone-200 text-stone-700 hover:bg-stone-50 transition-colors"
                >
                  Keep Entry
                </button>
                <button
                  type="button"
                  onClick={handleConfirmUndo}
                  className="flex-1 py-2 rounded-xl text-sm font-semibold bg-rose-600 hover:bg-rose-700 text-white transition-colors"
                >
                  Yes, Undo
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmingUndo(true)}
              className="w-full py-2.5 rounded-xl text-sm font-semibold bg-stone-100 hover:bg-rose-50 text-stone-600 hover:text-rose-700 border border-stone-200 hover:border-rose-200 transition-all flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Undo / Correct Entry
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
