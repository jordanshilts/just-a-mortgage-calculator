'use client';

import { useMemo } from 'react';
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  AreaChart, Area,
} from 'recharts';
import { AmortizationSchedule } from '@/types/mortgage';
import { formatCurrency } from '@/lib/formatters';
import { Card } from './ui/Card';
import { Tabs } from './ui/Tabs';

interface ChartsProps {
  schedule: AmortizationSchedule;
  baseSchedule: AmortizationSchedule;
  extraPaymentsEnabled: boolean;
}

const COLORS = ['#3B82F6', '#F97316'];

function CurrencyTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-3 shadow-lg">
      <p className="text-sm text-gray-600 mb-1">{label}</p>
      {payload.map((entry) => (
        <p key={entry.name} className="text-sm font-medium" style={{ color: entry.color }}>
          {entry.name}: {formatCurrency(entry.value)}
        </p>
      ))}
    </div>
  );
}

export function Charts({ schedule, baseSchedule, extraPaymentsEnabled }: ChartsProps) {
  const pieData = useMemo(() => [
    { name: 'Principal', value: schedule.rows[0]?.cumulativePrincipal ? schedule.rows[schedule.rows.length - 1].cumulativePrincipal : 0 },
    { name: 'Interest', value: schedule.totalInterest },
  ], [schedule]);

  const balanceData = useMemo(() => {
    const data: Array<{ month: string; balance: number; baseBalance?: number }> = [];
    const step = Math.max(1, Math.floor(schedule.rows.length / 60));

    for (let i = 0; i < schedule.rows.length; i += step) {
      const row = schedule.rows[i];
      const entry: { month: string; balance: number; baseBalance?: number } = {
        month: `Mo ${row.month}`,
        balance: row.remainingBalance,
      };
      if (extraPaymentsEnabled && baseSchedule.rows[i]) {
        entry.baseBalance = baseSchedule.rows[i].remainingBalance;
      }
      data.push(entry);
    }

    // Always include last row
    const lastRow = schedule.rows[schedule.rows.length - 1];
    if (lastRow && data[data.length - 1]?.month !== `Mo ${lastRow.month}`) {
      data.push({ month: `Mo ${lastRow.month}`, balance: lastRow.remainingBalance });
    }

    return data;
  }, [schedule, baseSchedule, extraPaymentsEnabled]);

  const interestData = useMemo(() => {
    const data: Array<{ month: string; interest: number; baseInterest?: number }> = [];
    const step = Math.max(1, Math.floor(schedule.rows.length / 60));

    for (let i = 0; i < schedule.rows.length; i += step) {
      const row = schedule.rows[i];
      const entry: { month: string; interest: number; baseInterest?: number } = {
        month: `Mo ${row.month}`,
        interest: row.cumulativeInterest,
      };
      if (extraPaymentsEnabled && baseSchedule.rows[i]) {
        entry.baseInterest = baseSchedule.rows[i].cumulativeInterest;
      }
      data.push(entry);
    }

    return data;
  }, [schedule, baseSchedule, extraPaymentsEnabled]);

  const tabs = [
    {
      label: 'Principal vs Interest',
      content: (
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              dataKey="value"
              label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(1)}%`}
            >
              {pieData.map((_, i) => (
                <Cell key={i} fill={COLORS[i]} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => formatCurrency(Number(value))} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      ),
    },
    {
      label: 'Loan Balance',
      content: (
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={balanceData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
            <YAxis tickFormatter={(v) => formatCurrency(v, true)} tick={{ fontSize: 12 }} />
            <Tooltip content={<CurrencyTooltip />} />
            <Legend />
            {extraPaymentsEnabled && (
              <Line
                type="monotone"
                dataKey="baseBalance"
                name="Without Extra"
                stroke="#9CA3AF"
                strokeDasharray="5 5"
                dot={false}
              />
            )}
            <Line
              type="monotone"
              dataKey="balance"
              name="Balance"
              stroke="#3B82F6"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      ),
    },
    {
      label: 'Cumulative Interest',
      content: (
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={interestData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
            <YAxis tickFormatter={(v) => formatCurrency(v, true)} tick={{ fontSize: 12 }} />
            <Tooltip content={<CurrencyTooltip />} />
            <Legend />
            {extraPaymentsEnabled && (
              <Area
                type="monotone"
                dataKey="baseInterest"
                name="Without Extra"
                stroke="#9CA3AF"
                fill="#F3F4F6"
                strokeDasharray="5 5"
              />
            )}
            <Area
              type="monotone"
              dataKey="interest"
              name="Interest Paid"
              stroke="#F97316"
              fill="#FED7AA"
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      ),
    },
  ];

  return (
    <Card>
      <Tabs tabs={tabs} />
    </Card>
  );
}
