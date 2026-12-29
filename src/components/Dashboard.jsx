import { useState } from 'react';
import {
  Flame,
  Target,
  TrendingUp,
  CalendarDays,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Wallet,
  Sparkles,
  Coins,
} from 'lucide-react';
import AnimatedNumber from './AnimatedNumber';
import { TOTAL_DAYS, TOTAL_TARGET, formatDisplayDate, formatINR } from '../utils/challenge';

export default function Dashboard({
  stats,
  startDate,
  onSelectDay,
  onNavigate,
}) {
  const [pickAmount, setPickAmount] = useState('');
  const {
    rawCurrentDay,
    clampedCurrentDay,
    days,
    totalSaved,
    remainingAmount,
    completedCount,
    overdueCount,
    completionPercentage,
    daysPercentage,
    currentStreak,
    longestStreak,
    todayDayObj,
  } = stats;

  const parsedAmount = Number(pickAmount);
  const isValidAmount = Number.isInteger(parsedAmount) && parsedAmount >= 1 && parsedAmount <= TOTAL_DAYS;
  const matchedDay = isValidAmount ? days[parsedAmount - 1] : null;
  const closestAvailable =
    isValidAmount && matchedDay?.status === 'completed'
      ? days
          .filter((d) => d.status !== 'completed')
          .sort((a, b) => Math.abs(a.amount - parsedAmount) - Math.abs(b.amount - parsedAmount))
          .slice(0, 3)
      : [];

  const isBeforeStart = rawCurrentDay < 1;
  const isAfterEnd = rawCurrentDay > TOTAL_DAYS;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Hero Balance & Progress Card */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#132A24] via-[#17362D] to-[#0D4A38] text-white p-6 sm:p-8 shadow-xl shadow-emerald-950/10">
        <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-emerald-400/10 blur-2xl pointer-events-none" />
        <div className="absolute -left-10 -bottom-14 w-44 h-44 rounded-full bg-emerald-300/10 blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm border border-white/15 text-xs font-medium text-emerald-100">
              <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
              <span>Emergency Fund Tracker</span>
              <span className="text-white/40">•</span>
              <span>Started {formatDisplayDate(startDate)}</span>
            </div>

            <p className="text-sm text-emerald-100/80 pt-1">Total Amount Saved</p>
            <div className="flex items-baseline gap-3 flex-wrap">
              <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight font-display">
                <AnimatedNumber value={totalSaved} formatter={formatINR} />
              </h2>
              <span className="text-sm sm:text-base text-emerald-200/80 font-medium">
                of {formatINR(TOTAL_TARGET)} target
              </span>
            </div>
          </div>

          {/* Streak & Challenge Day Pill */}
          <div className="flex flex-wrap sm:flex-nowrap gap-3">
            <div className="flex-1 sm:flex-initial rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 px-4 py-3 min-w-[140px]">
              <div className="flex items-center gap-2 text-emerald-200 text-xs font-medium mb-1">
                <Flame className="w-4 h-4 text-amber-300" />
                <span>Current Streak</span>
              </div>
              <p className="text-2xl font-bold font-display">
                <AnimatedNumber value={currentStreak} />{' '}
                <span className="text-sm font-normal text-emerald-100/80">
                  {currentStreak === 1 ? 'day' : 'days'}
                </span>
              </p>
              <p className="text-[11px] text-emerald-200/70 mt-0.5">
                Best: {longestStreak} {longestStreak === 1 ? 'day' : 'days'}
              </p>
            </div>

            <div className="flex-1 sm:flex-initial rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 px-4 py-3 min-w-[140px]">
              <div className="flex items-center gap-2 text-emerald-200 text-xs font-medium mb-1">
                <CalendarDays className="w-4 h-4 text-emerald-300" />
                <span>Challenge Day</span>
              </div>
              <p className="text-2xl font-bold font-display">
                {isBeforeStart ? (
                  <span className="text-lg">Starts Soon</span>
                ) : isAfterEnd ? (
                  <>
                    365 <span className="text-sm font-normal text-emerald-100/80">/ 365</span>
                  </>
                ) : (
                  <>
                    Day <AnimatedNumber value={clampedCurrentDay} />{' '}
                    <span className="text-sm font-normal text-emerald-100/80">/ 365</span>
                  </>
                )}
              </p>
              <p className="text-[11px] text-emerald-200/70 mt-0.5">
                {isBeforeStart
                  ? `Starts ${formatDisplayDate(startDate)}`
                  : isAfterEnd
                    ? '365-day window complete'
                    : `${TOTAL_DAYS - clampedCurrentDay} days left in cycle`}
              </p>
            </div>
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div className="relative z-10 mt-7 space-y-2">
          <div className="flex items-center justify-between text-xs sm:text-sm font-medium">
            <span className="text-emerald-100">Overall Completion</span>
            <span className="text-white font-semibold">
              {completionPercentage.toFixed(1)}% ({completedCount} / {TOTAL_DAYS} days)
            </span>
          </div>
          <div className="h-3 w-full rounded-full bg-white/15 overflow-hidden p-0.5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-300 transition-all duration-700 ease-out"
              style={{ width: `${Math.min(100, Math.max(completionPercentage, completedCount > 0 ? 2 : 0))}%` }}
            />
          </div>
        </div>
      </section>

      {/* Today's Action Card + Overdue Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-2xl bg-white border border-stone-200/80 p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {isBeforeStart ? (
            <>
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
                  Upcoming Challenge
                </span>
                <h3 className="text-lg font-bold text-[#1C2526] pt-1">
                  Your 365-day challenge starts on {formatDisplayDate(startDate)}
                </h3>
                <p className="text-sm text-stone-500">
                  Day 1 begins with just ₹1. You can adjust your start date anytime in Settings.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('settings')}
                className="shrink-0 px-4 py-2.5 rounded-xl text-sm font-semibold bg-stone-100 hover:bg-stone-200 text-[#1C2526] transition-colors"
              >
                Adjust Start Date
              </button>
            </>
          ) : isAfterEnd ? (
            <>
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  365-Day Window Reached
                </span>
                <h3 className="text-lg font-bold text-[#1C2526] pt-1">
                  {completedCount === TOTAL_DAYS
                    ? 'Congratulations! You completed all 365 days!'
                    : `You have ${TOTAL_DAYS - completedCount} pending days remaining`}
                </h3>
                <p className="text-sm text-stone-500">
                  {completedCount === TOTAL_DAYS
                    ? `You saved the full ${formatINR(TOTAL_TARGET)} emergency fund!`
                    : 'You can still catch up and mark any remaining overdue days as saved.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('grid')}
                className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
              >
                View 365-Day Grid
                <ArrowRight className="w-4 h-4" />
              </button>
            </>
          ) : todayDayObj ? (
            <>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                      todayDayObj.status === 'completed'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}
                  >
                    {todayDayObj.status === 'completed' ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Saved for Today
                      </>
                    ) : (
                      <>
                        <Target className="w-3.5 h-3.5" />
                        Today&apos;s Savings Target • Day {todayDayObj.day}
                      </>
                    )}
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-[#1C2526] font-display">
                  {todayDayObj.status === 'completed'
                    ? `Awesome! You saved ${formatINR(todayDayObj.amount)} today.`
                    : `Save ${formatINR(todayDayObj.amount)} today`}
                </h3>
                <p className="text-sm text-stone-500">
                  {todayDayObj.status === 'completed'
                    ? 'Your emergency fund is growing steadily. Keep the streak alive!'
                    : 'Deposit this amount into your emergency fund, then confirm below.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectDay(todayDayObj)}
                className={`shrink-0 px-5 py-3 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
                  todayDayObj.status === 'completed'
                    ? 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20 active:scale-[0.98]'
                }`}
              >
                {todayDayObj.status === 'completed' ? 'View Entry' : `Mark ${formatINR(todayDayObj.amount)} Saved`}
              </button>
            </>
          ) : null}
        </div>

        {/* Overdue / Catch-up Card */}
        <div
          className={`rounded-2xl border p-5 sm:p-6 shadow-sm flex flex-col justify-between gap-3 ${
            overdueCount > 0
              ? 'bg-rose-50/60 border-rose-200/80'
              : 'bg-white border-stone-200/80'
          }`}
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Catch-Up Status
              </p>
              <p
                className={`text-2xl font-bold font-display mt-1 ${
                  overdueCount > 0 ? 'text-rose-700' : 'text-emerald-700'
                }`}
              >
                {overdueCount > 0 ? `${overdueCount} Overdue` : 'All Caught Up'}
              </p>
            </div>
            <div
              className={`p-2.5 rounded-xl ${
                overdueCount > 0 ? 'bg-rose-100 text-rose-600' : 'bg-emerald-50 text-emerald-600'
              }`}
            >
              {overdueCount > 0 ? (
                <AlertCircle className="w-5 h-5" />
              ) : (
                <CheckCircle2 className="w-5 h-5" />
              )}
            </div>
          </div>
          <p className="text-xs text-stone-600">
            {overdueCount > 0
              ? 'You can complete past overdue days anytime from the 365-Day Grid.'
              : 'Zero missed days so far. Great discipline!'}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('grid')}
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1 w-fit"
          >
            {overdueCount > 0 ? 'Complete overdue days' : 'Explore 365-day grid'}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Quick Pick by Money You Have */}
      <section className="rounded-2xl bg-white border border-stone-200/80 p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 shrink-0">
              <Coins className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1C2526] font-display">
                Pick a Day by the Money You Have
              </h3>
              <p className="text-xs sm:text-sm text-stone-500">
                Enter any amount from ₹1 to ₹365 that you have today to instantly log that day.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-44">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-stone-400">
                ₹
              </span>
              <input
                type="number"
                min={1}
                max={365}
                value={pickAmount}
                onChange={(e) => setPickAmount(e.target.value)}
                placeholder="e.g. 150"
                className="w-full pl-8 pr-3 py-2.5 rounded-xl border border-stone-200 bg-[#FAF8F3] text-sm font-semibold text-[#1C2526] placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
              />
            </div>
            {matchedDay && matchedDay.status !== 'completed' && (
              <button
                type="button"
                onClick={() => onSelectDay(matchedDay)}
                className="shrink-0 px-4 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shadow-emerald-600/20 transition-all"
              >
                Save Day {matchedDay.day}
              </button>
            )}
          </div>
        </div>

        {pickAmount && !isValidAmount && (
          <p className="text-xs text-rose-600 mt-2.5">
            Please enter a whole rupee amount between ₹1 and ₹365.
          </p>
        )}

        {matchedDay && matchedDay.status === 'completed' && (
          <div className="mt-3 pt-3 border-t border-stone-100 flex flex-wrap items-center gap-2 text-xs text-stone-600">
            <span>
              Day {matchedDay.day} ({formatINR(matchedDay.amount)}) is already completed.
            </span>
            {closestAvailable.length > 0 && (
              <>
                <span>Try a nearby available amount:</span>
                {closestAvailable.map((d) => (
                  <button
                    key={d.day}
                    type="button"
                    onClick={() => onSelectDay(d)}
                    className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold border border-emerald-200 transition-colors"
                  >
                    {formatINR(d.amount)} (Day {d.day})
                  </button>
                ))}
              </>
            )}
          </div>
        )}
      </section>

      {/* 4 Key Stat Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-stone-200/80 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
              Target Goal
            </span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <Target className="w-4 h-4" />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-bold text-[#1C2526] font-display">
            {formatINR(TOTAL_TARGET)}
          </p>
          <p className="text-xs text-stone-500 mt-1">Sum of ₹1 to ₹365</p>
        </div>

        <div className="rounded-2xl bg-white border border-stone-200/80 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
              Remaining
            </span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-bold text-[#1C2526] font-display">
            <AnimatedNumber value={remainingAmount} formatter={formatINR} />
          </p>
          <p className="text-xs text-stone-500 mt-1">
            {(100 - completionPercentage).toFixed(1)}% left to goal
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-stone-200/80 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
              Completed Days
            </span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-bold text-[#1C2526] font-display">
            <AnimatedNumber value={completedCount} />{' '}
            <span className="text-sm font-normal text-stone-400">/ {TOTAL_DAYS}</span>
          </p>
          <div className="mt-2 h-1.5 w-full rounded-full bg-stone-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${daysPercentage}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-stone-200/80 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
              Progress
            </span>
            <div className="p-2 rounded-xl bg-teal-50 text-teal-600">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-bold text-[#1C2526] font-display">
            {completionPercentage.toFixed(1)}%
          </p>
          <p className="text-xs text-stone-500 mt-1">
            {TOTAL_DAYS - completedCount} days remaining
          </p>
        </div>
      </section>
    </div>
  );
}
