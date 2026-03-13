'use client';

import { RefinanceInputs, RefinanceResult } from '@/types/mortgage';
import { formatCurrency } from '@/lib/formatters';
import { Card } from './ui/Card';
import { Input } from './ui/Input';
import { Toggle } from './ui/Toggle';

interface RefinanceComparisonProps {
  refinance: RefinanceInputs;
  result: RefinanceResult | null;
  onUpdate: <K extends keyof RefinanceInputs>(key: K, value: RefinanceInputs[K]) => void;
}

export function RefinanceComparison({ refinance, result, onUpdate }: RefinanceComparisonProps) {
  const handleNumber = (key: keyof RefinanceInputs, value: string) => {
    const parsed = parseFloat(value);
    if (!isNaN(parsed)) {
      onUpdate(key, parsed as never);
    } else if (value === '') {
      onUpdate(key, 0 as never);
    }
  };

  return (
    <Card title="Refinance Comparison">
      <div className="space-y-4">
        <Toggle
          label="Compare Refinance Scenario"
          enabled={refinance.enabled}
          onChange={(v) => onUpdate('enabled', v)}
        />

        {refinance.enabled && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="New Interest Rate"
                suffix="%"
                type="number"
                min={0}
                max={30}
                step={0.125}
                value={refinance.newRate || ''}
                onChange={(e) => handleNumber('newRate', e.target.value)}
              />
              <Input
                label="New Loan Term"
                suffix="years"
                type="number"
                min={1}
                max={50}
                value={refinance.newTermYears || ''}
                onChange={(e) => handleNumber('newTermYears', e.target.value)}
              />
              <Input
                label="Closing Costs"
                prefix="$"
                type="number"
                min={0}
                step={500}
                value={refinance.closingCosts || ''}
                onChange={(e) => handleNumber('closingCosts', e.target.value)}
              />
              <Input
                label="Months Already Paid"
                type="number"
                min={1}
                value={refinance.monthsPaid || ''}
                onChange={(e) => handleNumber('monthsPaid', e.target.value)}
              />
            </div>

            {result && (
              <div className="mt-4 space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <ComparisonCard
                    title="Current Loan"
                    payment={formatCurrency(result.currentRemaining.monthlyPayment)}
                    totalInterest={formatCurrency(result.currentRemaining.totalInterest)}
                    months={result.currentRemaining.totalMonths}
                  />
                  <ComparisonCard
                    title="Refinanced"
                    payment={formatCurrency(result.refinanced.monthlyPayment)}
                    totalInterest={formatCurrency(result.refinanced.totalInterest)}
                    months={result.refinanced.totalMonths}
                    highlight
                  />
                </div>

                <div
                  className={`rounded-xl p-4 ${
                    result.totalSavings > 0
                      ? 'bg-green-50 border border-green-200'
                      : 'bg-red-50 border border-red-200'
                  }`}
                >
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <p className="text-xs text-gray-500">Monthly Savings</p>
                      <p className={`text-lg font-bold ${result.monthlySavings > 0 ? 'text-green-700' : 'text-red-700'}`}>
                        {formatCurrency(result.monthlySavings)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Total Savings</p>
                      <p className={`text-lg font-bold ${result.totalSavings > 0 ? 'text-green-700' : 'text-red-700'}`}>
                        {formatCurrency(result.totalSavings)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Break-Even</p>
                      <p className="text-lg font-bold text-gray-700">
                        {result.breakEvenMonth > 0
                          ? `${Math.floor(result.breakEvenMonth / 12)} yr ${result.breakEvenMonth % 12} mo`
                          : 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </Card>
  );
}

function ComparisonCard({
  title,
  payment,
  totalInterest,
  months,
  highlight = false,
}: {
  title: string;
  payment: string;
  totalInterest: string;
  months: number;
  highlight?: boolean;
}) {
  return (
    <div className={`rounded-xl p-4 ${highlight ? 'bg-blue-50 border border-blue-200' : 'bg-gray-50 border border-gray-200'}`}>
      <p className="text-sm font-medium text-gray-600 mb-2">{title}</p>
      <p className="text-xl font-bold text-gray-900">{payment}<span className="text-sm font-normal text-gray-500">/mo</span></p>
      <p className="text-xs text-gray-500 mt-1">Interest: {totalInterest}</p>
      <p className="text-xs text-gray-500">Term: {Math.floor(months / 12)} yr {months % 12} mo</p>
    </div>
  );
}
