'use client';

import dynamic from 'next/dynamic';
import { useMortgageState } from '@/hooks/useMortgageState';
import { MortgageForm } from '@/components/MortgageForm';
import { PaymentSummary } from '@/components/PaymentSummary';
import { AmortizationTable } from '@/components/AmortizationTable';
import { ExtraPayments } from '@/components/ExtraPayments';
import { RefinanceComparison } from '@/components/RefinanceComparison';
import { PdfExportButton } from '@/components/PdfExportButton';

const Charts = dynamic(() => import('@/components/Charts').then((m) => ({ default: m.Charts })), {
  ssr: false,
  loading: () => <div className="h-[400px] bg-white rounded-2xl animate-pulse" />,
});

export default function Home() {
  const {
    inputs,
    extraPayments,
    refinance,
    schedule,
    baseSchedule,
    refinanceResult,
    updateInput,
    updateExtraPayments,
    addOneTimePayment,
    removeOneTimePayment,
    updateOneTimePayment,
    updateRefinance,
  } = useMortgageState();

  return (
    <div className="min-h-screen">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Mortgage Calculator</h1>
            <p className="text-sm text-gray-500">Calculate payments, amortization & more</p>
          </div>
          <PdfExportButton inputs={inputs} schedule={schedule} />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column: inputs */}
          <div className="lg:col-span-2 space-y-6">
            <MortgageForm inputs={inputs} onUpdate={updateInput} />
            <ExtraPayments
              extraPayments={extraPayments}
              onUpdate={updateExtraPayments}
              onAddOneTime={addOneTimePayment}
              onRemoveOneTime={removeOneTimePayment}
              onUpdateOneTime={updateOneTimePayment}
            />
            <RefinanceComparison
              refinance={refinance}
              result={refinanceResult}
              onUpdate={updateRefinance}
            />
          </div>

          {/* Right column: results */}
          <div className="space-y-6">
            <PaymentSummary
              schedule={schedule}
              extraPaymentsEnabled={extraPayments.enabled}
              baseSchedule={baseSchedule}
            />
          </div>
        </div>

        {/* Charts */}
        <div className="mt-6">
          <Charts
            schedule={schedule}
            baseSchedule={baseSchedule}
            extraPaymentsEnabled={extraPayments.enabled}
          />
        </div>

        {/* Amortization Table */}
        <div className="mt-6">
          <AmortizationTable rows={schedule.rows} />
        </div>

        {/* Bottom PDF export */}
        <div className="mt-6 flex justify-center">
          <PdfExportButton inputs={inputs} schedule={schedule} />
        </div>
      </main>
    </div>
  );
}
