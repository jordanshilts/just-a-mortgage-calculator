import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { AmortizationSchedule, MortgageInputs } from '@/types/mortgage';
import { formatCurrency, formatDate, formatPercent } from './formatters';

export function generatePDF(inputs: MortgageInputs, schedule: AmortizationSchedule): void {
  const doc = new jsPDF();

  // Title
  doc.setFontSize(20);
  doc.setTextColor(30, 64, 175);
  doc.text('Mortgage Amortization Report', 14, 20);

  // Summary section
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(`Generated ${new Date().toLocaleDateString()}`, 14, 28);

  doc.setFontSize(12);
  doc.setTextColor(0, 0, 0);
  let y = 38;

  const summaryData = [
    ['Loan Amount', formatCurrency(inputs.loanAmount)],
    ['Interest Rate', formatPercent(inputs.interestRate)],
    ['Loan Term', `${inputs.loanTermYears} years`],
    ['Monthly P&I', formatCurrency(schedule.monthlyPayment)],
    ['Monthly PITI', formatCurrency(schedule.monthlyPITI)],
    ['Total Interest', formatCurrency(schedule.totalInterest)],
    ['Total Cost', formatCurrency(schedule.totalPaid)],
    ['Payoff', `${Math.floor(schedule.totalMonths / 12)} yr ${schedule.totalMonths % 12} mo`],
  ];

  autoTable(doc, {
    startY: y,
    head: [['Loan Summary', '']],
    body: summaryData,
    theme: 'grid',
    headStyles: { fillColor: [30, 64, 175], fontSize: 11 },
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 60 } },
    margin: { left: 14 },
  });

  // Amortization table
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const finalY = (doc as any).lastAutoTable?.finalY || y + 80;

  const tableData = schedule.rows.map((row) => [
    row.month.toString(),
    formatDate(row.date),
    formatCurrency(row.payment),
    formatCurrency(row.principal),
    formatCurrency(row.interest),
    row.extraPayment > 0 ? formatCurrency(row.extraPayment) : '—',
    formatCurrency(row.remainingBalance),
  ]);

  autoTable(doc, {
    startY: finalY + 10,
    head: [['#', 'Date', 'Payment', 'Principal', 'Interest', 'Extra', 'Balance']],
    body: tableData,
    theme: 'striped',
    headStyles: { fillColor: [30, 64, 175], fontSize: 9 },
    styles: { fontSize: 8, cellPadding: 2 },
    columnStyles: {
      0: { cellWidth: 12 },
      2: { halign: 'right' },
      3: { halign: 'right' },
      4: { halign: 'right' },
      5: { halign: 'right' },
      6: { halign: 'right' },
    },
    margin: { left: 14 },
  });

  doc.save('mortgage-amortization.pdf');
}
