import { useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard,
  Grid3X3,
  BarChart3,
  SlidersHorizontal,
  ShieldCheck,
} from 'lucide-react';
import Dashboard from './components/Dashboard';
import SavingsGrid from './components/SavingsGrid';
import Analytics from './components/Analytics';
import SettingsView from './components/SettingsView';
import DayModal from './components/DayModal';
import {
  DEFAULT_START_DATE,
  buildChallengeState,
  loadStoredChallenge,
  saveStoredChallenge,
  toLocalDateString,
} from './utils/challenge';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'grid', label: '365 Grid', icon: Grid3X3 },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: SlidersHorizontal },
];

export default function App() {
  const [challengeState, setChallengeState] = useState(() => loadStoredChallenge());
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedDayNum, setSelectedDayNum] = useState(null);
  const [todayStr, setTodayStr] = useState(() => toLocalDateString());

  // Persist to LocalStorage whenever state changes
  useEffect(() => {
    saveStoredChallenge(challengeState);
  }, [challengeState]);

  // Keep today's date fresh if the user keeps the app open across midnight or returns to tab
  useEffect(() => {
    const syncDate = () => {
      const current = toLocalDateString();
      setTodayStr((prev) => (prev !== current ? current : prev));
    };
    window.addEventListener('focus', syncDate);
    const timer = setInterval(syncDate, 60000);
    return () => {
      window.removeEventListener('focus', syncDate);
      clearInterval(timer);
    };
  }, []);

  const stats = useMemo(
    () => buildChallengeState(challengeState.startDate, challengeState.entries, todayStr),
    [challengeState.startDate, challengeState.entries, todayStr]
  );

  const selectedDayObj = useMemo(() => {
    if (!selectedDayNum) return null;
    return stats.days[selectedDayNum - 1] || null;
  }, [selectedDayNum, stats.days]);

  const handleMarkSaved = (dayNumber, noteText) => {
    setChallengeState((prev) => {
      // Prevent accidental duplicate entry if already completed
      if (prev.entries[dayNumber]?.completedAt) {
        return prev;
      }
      return {
        ...prev,
        entries: {
          ...prev.entries,
          [dayNumber]: {
            completedAt: new Date().toISOString(),
            note: noteText ?? prev.entries[dayNumber]?.note ?? '',
          },
        },
      };
    });
  };

  const handleUndoSaved = (dayNumber) => {
    setChallengeState((prev) => {
      const nextEntries = { ...prev.entries };
      const existingNote = nextEntries[dayNumber]?.note || '';
      if (existingNote) {
        nextEntries[dayNumber] = { completedAt: null, note: existingNote };
      } else {
        delete nextEntries[dayNumber];
      }
      return {
        ...prev,
        entries: nextEntries,
      };
    });
  };

  const handleSaveNote = (dayNumber, noteText) => {
    setChallengeState((prev) => {
      const existing = prev.entries[dayNumber] || {};
      const nextEntries = { ...prev.entries };
      if (!noteText && !existing.completedAt) {
        delete nextEntries[dayNumber];
      } else {
        nextEntries[dayNumber] = {
          ...existing,
          note: noteText,
        };
      }
      return {
        ...prev,
        entries: nextEntries,
      };
    });
  };

  const handleChangeStartDate = (newStartDate) => {
    setChallengeState((prev) => ({
      ...prev,
      startDate: newStartDate,
    }));
  };

  const handleResetChallenge = () => {
    const fresh = {
      startDate: DEFAULT_START_DATE,
      entries: {},
    };
    setChallengeState(fresh);
    setSelectedDayNum(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F3] text-[#1C2526] pb-24 md:pb-10">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 bg-[#FAF8F3]/85 backdrop-blur-md border-b border-stone-200/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm shadow-emerald-600/25 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-bold text-[#1C2526] font-display truncate">
                My Emergency Fund
              </h1>
              <p className="text-[11px] text-stone-500 truncate">
                365 Days Savings Challenge
              </p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 bg-white border border-stone-200/80 p-1 rounded-2xl shadow-xs">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-[#1C2526] text-white shadow-sm'
                      : 'text-stone-600 hover:text-[#1C2526] hover:bg-stone-100/80'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeTab === 'dashboard' && (
          <Dashboard
            stats={stats}
            startDate={challengeState.startDate}
            onSelectDay={(d) => setSelectedDayNum(d.day)}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === 'grid' && (
          <SavingsGrid
            days={stats.days}
            rawCurrentDay={stats.rawCurrentDay}
            onSelectDay={(d) => setSelectedDayNum(d.day)}
          />
        )}

        {activeTab === 'analytics' && <Analytics stats={stats} />}

        {activeTab === 'settings' && (
          <SettingsView
            startDate={challengeState.startDate}
            onChangeStartDate={handleChangeStartDate}
            onResetChallenge={handleResetChallenge}
            days={stats.days}
            onSelectDay={(d) => setSelectedDayNum(d.day)}
          />
        )}
      </main>

      {/* Subtle Footer */}
      <footer className="max-w-6xl w-full mx-auto px-4 sm:px-6 pt-2 pb-4 text-center text-xs text-stone-400">
        Personal savings tracker only — no bank connections or automatic deductions. Data stored
        locally in your browser.
      </footer>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200 px-2 py-1.5 shadow-[0_-4px_20px_rgba(0,0,0,0.04)]"
      >
        <div className="grid grid-cols-4 gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors ${
                  isActive ? 'text-emerald-700 bg-emerald-50/80' : 'text-stone-500'
                }`}
              >
                <Icon className="w-5 h-5 mb-0.5" />
                <span className="text-[11px] font-semibold">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Day Detail & Confirmation Modal */}
      {selectedDayObj && (
        <DayModal
          dayObj={selectedDayObj}
          onClose={() => setSelectedDayNum(null)}
          onMarkSaved={handleMarkSaved}
          onUndoSaved={handleUndoSaved}
          onSaveNote={handleSaveNote}
        />
      )}
    </div>
  );
}
