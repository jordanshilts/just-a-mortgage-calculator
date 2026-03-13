'use client';

import { AmortizationRow } from '@/types/mortgage';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { Card } from './ui/Card';

interface AmortizationTableProps {
  rows: AmortizationRow[];
}

export function AmortizationTable({ rows }: AmortizationTableProps) {
  return (
    <Card title="Amortization Schedule">
      <div className="overflow-auto max-h-[500px] rounded-lg border border-gray-200">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-gray-50 z-10">
            <tr>
              <th className="text-left px-3 py-2 font-medium text-gray-600">#</th>
              <th className="text-left px-3 py-2 font-medium text-gray-600">Date</th>
              <th className="text-right px-3 py-2 font-medium text-gray-600">Payment</th>
              <th className="text-right px-3 py-2 font-medium text-gray-600">Principal</th>
              <th className="text-right px-3 py-2 font-medium text-gray-600">Interest</th>
              <th className="text-right px-3 py-2 font-medium text-gray-600">Extra</th>
              <th className="text-right px-3 py-2 font-medium text-gray-600">Balance</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.month}
                className={`border-t border-gray-100 ${
                  row.month % 2 === 0 ? 'bg-gray-50/50' : ''
                }`}
              >
                <td className="px-3 py-2 text-gray-500">{row.month}</td>
                <td className="px-3 py-2 text-gray-700">{formatDate(row.date)}</td>
                <td className="px-3 py-2 text-right text-gray-900">{formatCurrency(row.payment)}</td>
                <td className="px-3 py-2 text-right text-blue-600">{formatCurrency(row.principal)}</td>
                <td className="px-3 py-2 text-right text-orange-600">{formatCurrency(row.interest)}</td>
                <td className="px-3 py-2 text-right text-green-600">
                  {row.extraPayment > 0 ? formatCurrency(row.extraPayment) : '—'}
                </td>
                <td className="px-3 py-2 text-right font-medium text-gray-900">
                  {formatCurrency(row.remainingBalance)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
