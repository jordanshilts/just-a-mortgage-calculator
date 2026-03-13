import {
  MortgageInputs,
  ExtraPaymentInputs,
  AmortizationRow,
  AmortizationSchedule,
  RefinanceInputs,
  RefinanceResult,
} from '@/types/mortgage';

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function calculateMonthlyPayment(
  principal: number,
  annualRate: number,
  termYears: number
): number {
  if (principal <= 0 || termYears <= 0) return 0;
  if (annualRate <= 0) return round2(principal / (termYears * 12));

  const r = annualRate / 100 / 12;
  const n = termYears * 12;
  const payment = principal * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  return round2(payment);
}

export function calculateMonthlyPMI(
  loanAmount: number,
  homeValue: number,
  pmiRate: number
): number {
  if (homeValue <= 0 || pmiRate <= 0) return 0;
  const ltv = loanAmount / homeValue;
  if (ltv <= 0.8) return 0;
  return round2((loanAmount * (pmiRate / 100)) / 12);
}

export function generateAmortizationSchedule(
  inputs: MortgageInputs,
  extraPayments: ExtraPaymentInputs = { enabled: false, monthlyExtra: 0, oneTimePayments: [] }
): AmortizationSchedule {
  const { loanAmount, interestRate, loanTermYears, propertyTax, homeInsurance, pmiRate, homeValue, startDate } = inputs;

  const monthlyPayment = calculateMonthlyPayment(loanAmount, interestRate, loanTermYears);
  const monthlyRate = interestRate / 100 / 12;
  const monthlyTax = round2(propertyTax / 12);
  const monthlyInsurance = round2(homeInsurance / 12);

  const rows: AmortizationRow[] = [];
  let balance = loanAmount;
  let cumulativeInterest = 0;
  let cumulativePrincipal = 0;
  let totalPaid = 0;

  const maxMonths = loanTermYears * 12;

  // Build a map of one-time payments for quick lookup
  const oneTimeMap = new Map<number, number>();
  if (extraPayments.enabled) {
    for (const otp of extraPayments.oneTimePayments) {
      oneTimeMap.set(otp.month, (oneTimeMap.get(otp.month) || 0) + otp.amount);
    }
  }

  for (let month = 1; month <= maxMonths && balance > 0; month++) {
    const interestPayment = round2(balance * monthlyRate);
    let principalPayment = round2(monthlyPayment - interestPayment);

    // Clamp to remaining balance
    if (principalPayment > balance) {
      principalPayment = balance;
    }

    let extraPayment = 0;
    if (extraPayments.enabled) {
      extraPayment += extraPayments.monthlyExtra;
      extraPayment += oneTimeMap.get(month) || 0;
    }

    // Clamp extra payment to remaining balance after principal
    const remainingAfterPrincipal = round2(balance - principalPayment);
    if (extraPayment > remainingAfterPrincipal) {
      extraPayment = remainingAfterPrincipal;
    }

    const totalPrincipal = round2(principalPayment + extraPayment);
    const newBalance = round2(balance - totalPrincipal);

    cumulativeInterest = round2(cumulativeInterest + interestPayment);
    cumulativePrincipal = round2(cumulativePrincipal + totalPrincipal);

    const actualPayment = round2(interestPayment + principalPayment);
    const totalPayment = round2(actualPayment + extraPayment);
    totalPaid = round2(totalPaid + totalPayment);

    const date = new Date(startDate);
    date.setMonth(date.getMonth() + month);

    rows.push({
      month,
      date,
      payment: actualPayment,
      principal: principalPayment,
      interest: interestPayment,
      extraPayment,
      totalPayment,
      remainingBalance: newBalance,
      cumulativeInterest,
      cumulativePrincipal,
    });

    balance = newBalance;
  }

  // Calculate PMI for display (based on initial values)
  const monthlyPMI = calculateMonthlyPMI(loanAmount, homeValue, pmiRate);
  const monthlyPITI = round2(monthlyPayment + monthlyTax + monthlyInsurance + monthlyPMI);

  return {
    rows,
    totalInterest: cumulativeInterest,
    totalPaid: round2(totalPaid + monthlyTax * rows.length + monthlyInsurance * rows.length + monthlyPMI * rows.length),
    totalMonths: rows.length,
    monthlyPayment,
    monthlyPITI,
    monthlyTax,
    monthlyInsurance,
    monthlyPMI,
  };
}

export function calculateRefinance(
  inputs: MortgageInputs,
  refinance: RefinanceInputs,
  extraPayments: ExtraPaymentInputs
): RefinanceResult {
  // Calculate remaining balance after monthsPaid
  const currentSchedule = generateAmortizationSchedule(inputs, extraPayments);
  const paidRow = currentSchedule.rows[refinance.monthsPaid - 1];

  if (!paidRow) {
    // If months paid exceeds schedule, return empty result
    return {
      currentRemaining: currentSchedule,
      refinanced: currentSchedule,
      interestSavings: 0,
      totalSavings: 0,
      breakEvenMonth: 0,
      monthlySavings: 0,
    };
  }

  const remainingBalance = paidRow.remainingBalance;

  // Current remaining schedule (from monthsPaid onward)
  const currentRemainingInputs: MortgageInputs = {
    ...inputs,
    loanAmount: remainingBalance,
    loanTermYears: (currentSchedule.totalMonths - refinance.monthsPaid) / 12,
  };
  const currentRemaining = generateAmortizationSchedule(currentRemainingInputs, extraPayments);

  // Refinanced schedule
  const refinancedInputs: MortgageInputs = {
    ...inputs,
    loanAmount: remainingBalance,
    interestRate: refinance.newRate,
    loanTermYears: refinance.newTermYears,
  };
  const refinanced = generateAmortizationSchedule(refinancedInputs, {
    enabled: false,
    monthlyExtra: 0,
    oneTimePayments: [],
  });

  const interestSavings = round2(currentRemaining.totalInterest - refinanced.totalInterest);
  const totalSavings = round2(interestSavings - refinance.closingCosts);
  const monthlySavings = round2(currentRemaining.monthlyPayment - refinanced.monthlyPayment);

  // Break-even month: when cumulative savings exceed closing costs
  let breakEvenMonth = 0;
  if (monthlySavings > 0) {
    breakEvenMonth = Math.ceil(refinance.closingCosts / monthlySavings);
  }

  return {
    currentRemaining,
    refinanced,
    interestSavings,
    totalSavings,
    breakEvenMonth,
    monthlySavings,
  };
}
