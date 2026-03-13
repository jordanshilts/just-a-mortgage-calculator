'use client';

import { MortgageInputs } from '@/types/mortgage';
import { Input } from './ui/Input';
import { Card } from './ui/Card';

interface MortgageFormProps {
  inputs: MortgageInputs;
  onUpdate: <K extends keyof MortgageInputs>(key: K, value: MortgageInputs[K]) => void;
}

export function MortgageForm({ inputs, onUpdate }: MortgageFormProps) {
  const handleNumber = (key: keyof MortgageInputs, value: string) => {
    const parsed = parseFloat(value);
    if (!isNaN(parsed)) {
      onUpdate(key, parsed);
    } else if (value === '') {
      onUpdate(key, 0);
    }
  };

  return (
    <Card title="Loan Details">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Home Value"
          prefix="$"
          type="number"
          min={0}
          step={1000}
          value={inputs.homeValue || ''}
          onChange={(e) => handleNumber('homeValue', e.target.value)}
        />
        <Input
          label="Loan Amount"
          prefix="$"
          type="number"
          min={0}
          step={1000}
          value={inputs.loanAmount || ''}
          onChange={(e) => handleNumber('loanAmount', e.target.value)}
        />
        <Input
          label="Interest Rate"
          suffix="%"
          type="number"
          min={0}
          max={30}
          step={0.125}
          value={inputs.interestRate || ''}
          onChange={(e) => handleNumber('interestRate', e.target.value)}
        />
        <Input
          label="Loan Term"
          suffix="years"
          type="number"
          min={1}
          max={50}
          step={1}
          value={inputs.loanTermYears || ''}
          onChange={(e) => handleNumber('loanTermYears', e.target.value)}
        />
        <Input
          label="Annual Property Tax"
          prefix="$"
          type="number"
          min={0}
          step={100}
          value={inputs.propertyTax || ''}
          onChange={(e) => handleNumber('propertyTax', e.target.value)}
        />
        <Input
          label="Annual Home Insurance"
          prefix="$"
          type="number"
          min={0}
          step={100}
          value={inputs.homeInsurance || ''}
          onChange={(e) => handleNumber('homeInsurance', e.target.value)}
        />
        <Input
          label="PMI Rate"
          suffix="%"
          type="number"
          min={0}
          max={5}
          step={0.1}
          value={inputs.pmiRate || ''}
          onChange={(e) => handleNumber('pmiRate', e.target.value)}
        />
      </div>
    </Card>
  );
}
