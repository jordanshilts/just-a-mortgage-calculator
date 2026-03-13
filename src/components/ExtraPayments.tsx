'use client';

import { ExtraPaymentInputs } from '@/types/mortgage';
import { Card } from './ui/Card';
import { Input } from './ui/Input';
import { Toggle } from './ui/Toggle';

interface ExtraPaymentsProps {
  extraPayments: ExtraPaymentInputs;
  onUpdate: <K extends keyof ExtraPaymentInputs>(key: K, value: ExtraPaymentInputs[K]) => void;
  onAddOneTime: () => void;
  onRemoveOneTime: (id: string) => void;
  onUpdateOneTime: (id: string, field: 'month' | 'amount', value: number) => void;
}

export function ExtraPayments({
  extraPayments,
  onUpdate,
  onAddOneTime,
  onRemoveOneTime,
  onUpdateOneTime,
}: ExtraPaymentsProps) {
  return (
    <Card title="Extra Payments">
      <div className="space-y-4">
        <Toggle
          label="Enable Extra Payments"
          enabled={extraPayments.enabled}
          onChange={(v) => onUpdate('enabled', v)}
        />

        {extraPayments.enabled && (
          <>
            <Input
              label="Monthly Extra Payment"
              prefix="$"
              type="number"
              min={0}
              step={50}
              value={extraPayments.monthlyExtra || ''}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                onUpdate('monthlyExtra', isNaN(val) ? 0 : val);
              }}
            />

            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-gray-700">One-Time Payments</p>
                <button
                  onClick={onAddOneTime}
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  + Add Payment
                </button>
              </div>

              {extraPayments.oneTimePayments.length === 0 && (
                <p className="text-sm text-gray-400 italic">No one-time payments added</p>
              )}

              <div className="space-y-2">
                {extraPayments.oneTimePayments.map((payment) => (
                  <div key={payment.id} className="flex items-end gap-2">
                    <div className="flex-1">
                      <Input
                        label="Month #"
                        type="number"
                        min={1}
                        value={payment.month}
                        onChange={(e) => {
                          const val = parseInt(e.target.value);
                          if (!isNaN(val)) onUpdateOneTime(payment.id, 'month', val);
                        }}
                      />
                    </div>
                    <div className="flex-1">
                      <Input
                        label="Amount"
                        prefix="$"
                        type="number"
                        min={0}
                        value={payment.amount || ''}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value);
                          onUpdateOneTime(payment.id, 'amount', isNaN(val) ? 0 : val);
                        }}
                      />
                    </div>
                    <button
                      onClick={() => onRemoveOneTime(payment.id)}
                      className="px-3 py-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                      aria-label="Remove payment"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </Card>
  );
}
