export interface MortgageInputs {
  loanAmount: number;
  interestRate: number; // annual percentage
  loanTermYears: number;
  propertyTax: number; // annual
  homeInsurance: number; // annual
  pmiRate: number; // annual percentage, drops off at 80% LTV
  homeValue: number; // for PMI calculation
  startDate: Date;
}

export interface ExtraPaymentInputs {
  enabled: boolean;
  monthlyExtra: number;
  oneTimePayments: OneTimePayment[];
}

export interface OneTimePayment {
  id: string;
  month: number; // payment number (1-based)
  amount: number;
}

export interface RefinanceInputs {
  enabled: boolean;
  newRate: number;
  newTermYears: number;
  closingCosts: number;
  monthsPaid: number; // months already paid on current loan
}

export interface AmortizationRow {
  month: number;
  date: Date;
  payment: number;
  principal: number;
  interest: number;
  extraPayment: number;
  totalPayment: number;
  remainingBalance: number;
  cumulativeInterest: number;
  cumulativePrincipal: number;
}

export interface AmortizationSchedule {
  rows: AmortizationRow[];
  totalInterest: number;
  totalPaid: number;
  totalMonths: number;
  monthlyPayment: number;
  monthlyPITI: number;
  monthlyTax: number;
  monthlyInsurance: number;
  monthlyPMI: number;
}

export interface RefinanceResult {
  currentRemaining: AmortizationSchedule;
  refinanced: AmortizationSchedule;
  interestSavings: number;
  totalSavings: number; // interest savings minus closing costs
  breakEvenMonth: number; // month where refinance becomes worth it
  monthlySavings: number;
}
