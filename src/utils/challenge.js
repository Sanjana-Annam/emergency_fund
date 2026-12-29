export const TOTAL_DAYS = 365;
export const TOTAL_TARGET = (TOTAL_DAYS * (TOTAL_DAYS + 1)) / 2; // 66,795
export const STORAGE_KEY = 'emergency_fund_365_v1';
export const DEFAULT_START_DATE = '2027-01-01';

/**
 * Format a Date object as YYYY-MM-DD in local time.
 */
export function toLocalDateString(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Parse a YYYY-MM-DD string into a local midnight Date.
 */
export function parseLocalDate(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }
  return new Date(y, m - 1, d);
}

/**
 * Add `days` to a YYYY-MM-DD string and return a new YYYY-MM-DD string.
 */
export function addDaysToDateStr(dateStr, days) {
  const d = parseLocalDate(dateStr);
  d.setDate(d.getDate() + days);
  return toLocalDateString(d);
}

/**
 * Format a YYYY-MM-DD string into a readable date like "29 Dec 2026".
 */
export function formatDisplayDate(dateStr) {
  if (!dateStr) return '—';
  const d = parseLocalDate(dateStr);
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Format an amount in INR with Indian numbering system (e.g., ₹66,795).
 */
export function formatINR(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}

/**
 * Calculate the current challenge day (1-based) relative to `todayStr` and `startDateStr`.
 * Returns:
 * - <= 0 if challenge hasn't started yet
 * - 1..365 during the challenge
 * - > 365 if the 365-day window has passed
 */
export function getRawChallengeDay(startDateStr, todayStr = toLocalDateString()) {
  const start = parseLocalDate(startDateStr);
  const today = parseLocalDate(todayStr);
  const diffMs = today.getTime() - start.getTime();
  const diffDays = Math.floor(diffMs / 86400000);
  return diffDays + 1;
}

/**
 * Determine the status of a specific day (1..365).
 * Statuses: 'completed' | 'due' | 'overdue' | 'upcoming'
 */
export function getDayStatus(dayNumber, rawCurrentDay, entries) {
  if (entries[dayNumber]?.completedAt) {
    return 'completed';
  }
  if (rawCurrentDay < 1) {
    return 'upcoming';
  }
  if (dayNumber < rawCurrentDay) {
    return 'overdue';
  }
  if (dayNumber === rawCurrentDay) {
    return 'due';
  }
  return 'upcoming';
}

/**
 * Compute current savings streak.
 * Counts consecutive completed days ending at today (or yesterday if today is not yet completed,
 * plus any consecutive completed days up to the latest active challenge day).
 */
export function calculateCurrentStreak(rawCurrentDay, entries) {
  if (rawCurrentDay < 1) return 0;
  const maxDay = Math.min(rawCurrentDay, TOTAL_DAYS);

  // If today (maxDay) is completed, count backwards from maxDay.
  // If today is not completed yet, count backwards from maxDay - 1 so an active streak isn't zeroed before end-of-day.
  let cursor = entries[maxDay]?.completedAt ? maxDay : maxDay - 1;
  let streak = 0;

  while (cursor >= 1 && entries[cursor]?.completedAt) {
    streak += 1;
    cursor -= 1;
  }
  return streak;
}

/**
 * Compute longest streak across all 365 days.
 */
export function calculateLongestStreak(entries) {
  let longest = 0;
  let current = 0;
  for (let day = 1; day <= TOTAL_DAYS; day++) {
    if (entries[day]?.completedAt) {
      current += 1;
      if (current > longest) longest = current;
    } else {
      current = 0;
    }
  }
  return longest;
}

/**
 * Build full derived data for all 365 days and aggregate statistics.
 */
export function buildChallengeState(startDateStr, entries, todayStr = toLocalDateString()) {
  const rawCurrentDay = getRawChallengeDay(startDateStr, todayStr);
  const clampedCurrentDay = Math.max(0, Math.min(rawCurrentDay, TOTAL_DAYS));

  let totalSaved = 0;
  let completedCount = 0;
  let overdueCount = 0;
  let dueCount = 0;
  let upcomingCount = 0;

  const days = [];
  for (let day = 1; day <= TOTAL_DAYS; day++) {
    const amount = day;
    const entry = entries[day] || null;
    const status = getDayStatus(day, rawCurrentDay, entries);
    const scheduledDate = addDaysToDateStr(startDateStr, day - 1);

    if (status === 'completed') {
      totalSaved += amount;
      completedCount += 1;
    } else if (status === 'overdue') {
      overdueCount += 1;
    } else if (status === 'due') {
      dueCount += 1;
    } else {
      upcomingCount += 1;
    }

    days.push({
      day,
      amount,
      status,
      scheduledDate,
      completedAt: entry?.completedAt || null,
      note: entry?.note || '',
    });
  }

  const remainingAmount = TOTAL_TARGET - totalSaved;
  const remainingDays = TOTAL_DAYS - completedCount;
  const completionPercentage = (totalSaved / TOTAL_TARGET) * 100;
  const daysPercentage = (completedCount / TOTAL_DAYS) * 100;
  const averagePerCompletedDay = completedCount > 0 ? Math.round(totalSaved / completedCount) : 0;
  const currentStreak = calculateCurrentStreak(rawCurrentDay, entries);
  const longestStreak = calculateLongestStreak(entries);

  const todayDayObj =
    rawCurrentDay >= 1 && rawCurrentDay <= TOTAL_DAYS ? days[rawCurrentDay - 1] : null;

  return {
    rawCurrentDay,
    clampedCurrentDay,
    days,
    totalSaved,
    remainingAmount,
    completedCount,
    remainingDays,
    overdueCount,
    dueCount,
    upcomingCount,
    completionPercentage,
    daysPercentage,
    averagePerCompletedDay,
    currentStreak,
    longestStreak,
    todayDayObj,
  };
}

/**
 * Load state from LocalStorage safely.
 */
export function loadStoredChallenge() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        startDate: DEFAULT_START_DATE,
        entries: {},
      };
    }
    const parsed = JSON.parse(raw);
    return {
      startDate: parsed.startDate || DEFAULT_START_DATE,
      entries: parsed.entries && typeof parsed.entries === 'object' ? parsed.entries : {},
    };
  } catch {
    return {
      startDate: DEFAULT_START_DATE,
      entries: {},
    };
  }
}

/**
 * Save state to LocalStorage safely.
 */
export function saveStoredChallenge(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Export all 365 days (or history) to a downloadable CSV file.
 */
export function exportChallengeCSV(days) {
  const headers = ['Day', 'Amount (INR)', 'Scheduled Date', 'Status', 'Completed Date', 'Notes'];
  const rows = days.map((d) => [
    d.day,
    d.amount,
    d.scheduledDate,
    d.status.toUpperCase(),
    d.completedAt ? d.completedAt.slice(0, 10) : '',
    `"${(d.note || '').replace(/"/g, '""')}"`,
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `emergency-fund-365-${toLocalDateString()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
