import { useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { IndianRupee, CheckCircle2, Hourglass, Calculator } from 'lucide-react';
import { formatINR, parseLocalDate } from '../utils/challenge';

export default function Analytics({ stats }) {
  const {
    days,
    totalSaved,
    completedCount,
    remainingDays,
    averagePerCompletedDay,
  } = stats;

  // Build monthly summary and cumulative progress series
  const { monthlySummary, cumulativeSeries } = useMemo(() => {
    const monthMap = new Map();

    let runningIdeal = 0;
    let runningSaved = 0;

    for (const d of days) {
      const dateObj = parseLocalDate(d.scheduledDate);
      const monthKey = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}`;
      const monthLabel = dateObj.toLocaleDateString('en-IN', {
        month: 'short',
        year: '2-digit',
      });

      if (!monthMap.has(monthKey)) {
        monthMap.set(monthKey, {
          key: monthKey,
          label: monthLabel,
          target: 0,
          saved: 0,
          totalDays: 0,
          completedDays: 0,
        });
      }

      const bucket = monthMap.get(monthKey);
      bucket.target += d.amount;
      bucket.totalDays += 1;
      runningIdeal += d.amount;

      if (d.status === 'completed') {
        bucket.saved += d.amount;
        bucket.completedDays += 1;
        runningSaved += d.amount;
      }

      bucket.idealCumulative = runningIdeal;
      bucket.savedCumulative = runningSaved;
    }

    const months = Array.from(monthMap.values());
    const cumSeries = months.map((m) => ({
      name: m.label,
      Saved: m.savedCumulative,
      TargetPace: m.idealCumulative,
    }));

    return { monthlySummary: months, cumulativeSeries: cumSeries };
  }, [days]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Summary Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-stone-200/80 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Total Saved
            </span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <IndianRupee className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-[#1C2526] font-display">
            {formatINR(totalSaved)}
          </p>
          <p className="text-xs text-stone-500 mt-1">Confirmed deposits</p>
        </div>

        <div className="rounded-2xl bg-white border border-stone-200/80 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Days Completed
            </span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-[#1C2526] font-display">{completedCount}</p>
          <p className="text-xs text-stone-500 mt-1">Out of 365 days</p>
        </div>

        <div className="rounded-2xl bg-white border border-stone-200/80 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Days Remaining
            </span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
              <Hourglass className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-[#1C2526] font-display">{remainingDays}</p>
          <p className="text-xs text-stone-500 mt-1">Days left to complete</p>
        </div>

        <div className="rounded-2xl bg-white border border-stone-200/80 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Avg / Completed Day
            </span>
            <div className="p-2 rounded-xl bg-teal-50 text-teal-600">
              <Calculator className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-[#1C2526] font-display">
            {formatINR(averagePerCompletedDay)}
          </p>
          <p className="text-xs text-stone-500 mt-1">Average deposit size</p>
        </div>
      </section>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Cumulative Progress Chart */}
        <div className="rounded-2xl bg-white border border-stone-200/80 p-5 sm:p-6 shadow-sm">
          <div className="mb-4">
            <h3 className="text-base font-bold text-[#1C2526] font-display">
              Savings Progress Chart
            </h3>
            <p className="text-xs text-stone-500">
              Cumulative savings compared against the ideal 365-day target pace
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={cumulativeSeries} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="savedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#059669" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#059669" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: '#78716C' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => `₹${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`}
                  tick={{ fontSize: 11, fill: '#78716C' }}
                  axisLine={false}
                  tickLine={false}
                  width={48}
                />
                <Tooltip
                  formatter={(value, name) => [
                    formatINR(value),
                    name === 'TargetPace' ? 'Target Pace' : 'Actual Saved',
                  ]}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E7E5E4',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="TargetPace"
                  stroke="#A8A29E"
                  strokeDasharray="4 4"
                  strokeWidth={2}
                  fill="none"
                />
                <Area
                  type="monotone"
                  dataKey="Saved"
                  stroke="#059669"
                  strokeWidth={2.5}
                  fill="url(#savedGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Monthly Savings Bar Chart */}
        <div className="rounded-2xl bg-white border border-stone-200/80 p-5 sm:p-6 shadow-sm">
          <div className="mb-4">
            <h3 className="text-base font-bold text-[#1C2526] font-display">
              Monthly Savings Summary
            </h3>
            <p className="text-xs text-stone-500">
              Amount saved vs monthly challenge target
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlySummary} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: '#78716C' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => `₹${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`}
                  tick={{ fontSize: 11, fill: '#78716C' }}
                  axisLine={false}
                  tickLine={false}
                  width={48}
                />
                <Tooltip
                  formatter={(value, name) => [
                    formatINR(value),
                    name === 'target' ? 'Monthly Target' : 'Saved',
                  ]}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E7E5E4',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="target" fill="#E7E5E4" radius={[6, 6, 0, 0]} />
                <Bar dataKey="saved" fill="#059669" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Monthly Breakdown Table */}
      <div className="rounded-2xl bg-white border border-stone-200/80 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-stone-100">
          <h3 className="text-base font-bold text-[#1C2526] font-display">
            Monthly Breakdown
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#FAF8F3] text-xs font-semibold uppercase tracking-wider text-stone-500">
              <tr>
                <th className="px-6 py-3">Month</th>
                <th className="px-6 py-3">Days Completed</th>
                <th className="px-6 py-3">Saved</th>
                <th className="px-6 py-3">Monthly Target</th>
                <th className="px-6 py-3">Completion</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {monthlySummary.map((m) => {
                const pct = m.target > 0 ? Math.round((m.saved / m.target) * 100) : 0;
                return (
                  <tr key={m.key} className="hover:bg-stone-50/70 transition-colors">
                    <td className="px-6 py-3.5 font-semibold text-[#1C2526]">{m.label}</td>
                    <td className="px-6 py-3.5 text-stone-600">
                      {m.completedDays} / {m.totalDays}
                    </td>
                    <td className="px-6 py-3.5 font-semibold text-emerald-700">
                      {formatINR(m.saved)}
                    </td>
                    <td className="px-6 py-3.5 text-stone-600">{formatINR(m.target)}</td>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-20 h-2 rounded-full bg-stone-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-emerald-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium text-stone-600">{pct}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
