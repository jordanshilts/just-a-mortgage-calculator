'use client';

import { useState, useMemo } from 'react';
import {
  MortgageInputs,
  ExtraPaymentInputs,
  RefinanceInputs,
  OneTimePayment,
} from '@/types/mortgage';
import { generateAmortizationSchedule, calculateRefinance } from '@/lib/mortgage';

const defaultInputs: MortgageInputs = {
  loanAmount: 300000,
  interestRate: 6.5,
  loanTermYears: 30,
  propertyTax: 3600,
  homeInsurance: 1200,
  pmiRate: 0.5,
  homeValue: 375000,
  startDate: new Date(),
};

const defaultExtraPayments: ExtraPaymentInputs = {
  enabled: false,
  monthlyExtra: 0,
  oneTimePayments: [],
};

const defaultRefinance: RefinanceInputs = {
  enabled: false,
  newRate: 5.5,
  newTermYears: 30,
  closingCosts: 5000,
  monthsPaid: 60,
};

export function useMortgageState() {
  const [inputs, setInputs] = useState<MortgageInputs>(defaultInputs);
  const [extraPayments, setExtraPayments] = useState<ExtraPaymentInputs>(defaultExtraPayments);
  const [refinance, setRefinance] = useState<RefinanceInputs>(defaultRefinance);

  const updateInput = <K extends keyof MortgageInputs>(key: K, value: MortgageInputs[K]) => {
    setInputs((prev) => ({ ...prev, [key]: value }));
  };

  const updateExtraPayments = <K extends keyof ExtraPaymentInputs>(
    key: K,
    value: ExtraPaymentInputs[K]
  ) => {
    setExtraPayments((prev) => ({ ...prev, [key]: value }));
  };

  const addOneTimePayment = () => {
    const newPayment: OneTimePayment = {
      id: crypto.randomUUID(),
      month: 12,
      amount: 1000,
    };
    setExtraPayments((prev) => ({
      ...prev,
      oneTimePayments: [...prev.oneTimePayments, newPayment],
    }));
  };

  const removeOneTimePayment = (id: string) => {
    setExtraPayments((prev) => ({
      ...prev,
      oneTimePayments: prev.oneTimePayments.filter((p) => p.id !== id),
    }));
  };

  const updateOneTimePayment = (id: string, field: 'month' | 'amount', value: number) => {
    setExtraPayments((prev) => ({
      ...prev,
      oneTimePayments: prev.oneTimePayments.map((p) =>
        p.id === id ? { ...p, [field]: value } : p
      ),
    }));
  };

  const updateRefinance = <K extends keyof RefinanceInputs>(key: K, value: RefinanceInputs[K]) => {
    setRefinance((prev) => ({ ...prev, [key]: value }));
  };

  const schedule = useMemo(
    () => generateAmortizationSchedule(inputs, extraPayments),
    [inputs, extraPayments]
  );

  const baseSchedule = useMemo(
    () =>
      generateAmortizationSchedule(inputs, {
        enabled: false,
        monthlyExtra: 0,
        oneTimePayments: [],
      }),
    [inputs]
  );

  const refinanceResult = useMemo(() => {
    if (!refinance.enabled) return null;
    return calculateRefinance(inputs, refinance, extraPayments);
  }, [inputs, refinance, extraPayments]);

  return {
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
  };
}
