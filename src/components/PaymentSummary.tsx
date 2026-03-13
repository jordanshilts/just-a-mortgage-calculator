'use client';

import { AmortizationSchedule } from '@/types/mortgage';
import { formatCurrency } from '@/lib/formatters';
import { Card } from './ui/Card';

interface PaymentSummaryProps {
  schedule: AmortizationSchedule;
  extraPaymentsEnabled: boolean;
  baseSchedule: AmortizationSchedule;
}

export function PaymentSummary({ schedule, extraPaymentsEnabled, baseSchedule }: PaymentSummaryProps) {
  const interestSaved = extraPaymentsEnabled
    ? baseSchedule.totalInterest - schedule.totalInterest
    : 0;
  const monthsSaved = extraPaymentsEnabled
    ? baseSchedule.totalMonths - schedule.totalMonths
    : 0;

  return (
    <Card>
      <div className="text-center mb-6">
        <p className="text-sm text-gray-500 mb-1">Monthly Payment (PITI)</p>
        <p className="text-4xl font-bold text-blue-600">
          {formatCurrency(schedule.monthlyPITI)}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <SummaryItem label="Principal & Interest" value={formatCurrency(schedule.monthlyPayment)} />
        <SummaryItem label="Property Tax" value={formatCurrency(schedule.monthlyTax)} />
        <SummaryItem label="Home Insurance" value={formatCurrency(schedule.monthlyInsurance)} />
        <SummaryItem label="PMI" value={formatCurrency(schedule.monthlyPMI)} />
      </div>

      <div className="border-t border-gray-100 mt-4 pt-4 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Total Interest</span>
          <span className="font-semibold text-gray-900">{formatCurrency(schedule.totalInterest)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Total Cost of Loan</span>
          <span className="font-semibold text-gray-900">{formatCurrency(schedule.totalPaid)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Payoff Time</span>
          <span className="font-semibold text-gray-900">
            {Math.floor(schedule.totalMonths / 12)} yr {schedule.totalMonths % 12} mo
          </span>
        </div>
      </div>

      {extraPaymentsEnabled && interestSaved > 0 && (
        <div className="border-t border-gray-100 mt-4 pt-4 bg-green-50 -mx-6 -mb-6 px-6 pb-6 rounded-b-2xl">
          <p className="text-sm font-medium text-green-800 mb-2">Extra Payment Savings</p>
          <div className="flex justify-between text-sm">
            <span className="text-green-700">Interest Saved</span>
            <span className="font-semibold text-green-800">{formatCurrency(interestSaved)}</span>
          </div>
          <div className="flex justify-between text-sm mt-1">
            <span className="text-green-700">Time Saved</span>
            <span className="font-semibold text-green-800">
              {Math.floor(monthsSaved / 12)} yr {monthsSaved % 12} mo
            </span>
          </div>
        </div>
      )}
    </Card>
  );
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-gray-50 rounded-lg p-3">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-sm font-semibold text-gray-900">{value}</p>
    </div>
  );
}
