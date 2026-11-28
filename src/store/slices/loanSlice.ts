import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { LoanApplicationItem } from "@/types";

interface LoanState {
  calculator: {
    requestedAmount: number;
    durationMonths: number;
    interestRate: number;
    estimatedMonthlyPayment: number;
    totalInterest: number;
    totalPayment: number;
  };
  selectedLoan: LoanApplicationItem | null;
  isRepaymentModalOpen: boolean;
  isApplyModalOpen: boolean;
}

function calculateEMI(amount: number, months: number, annualRate: number) {
  if (amount <= 0 || months <= 0) {
    return { estimatedMonthlyPayment: 0, totalInterest: 0, totalPayment: 0 };
  }
  const monthlyRate = annualRate / 12 / 100;
  if (monthlyRate === 0) {
    const payment = amount / months;
    return { estimatedMonthlyPayment: payment, totalInterest: 0, totalPayment: amount };
  }
  const emi =
    (amount * monthlyRate * Math.pow(1 + monthlyRate, months)) /
    (Math.pow(1 + monthlyRate, months) - 1);
  const total = emi * months;
  const interest = total - amount;
  return {
    estimatedMonthlyPayment: Math.round(emi * 100) / 100,
    totalInterest: Math.round(interest * 100) / 100,
    totalPayment: Math.round(total * 100) / 100,
  };
}

const defaultCalc = calculateEMI(15000, 24, 7.5);

const initialState: LoanState = {
  calculator: {
    requestedAmount: 15000,
    durationMonths: 24,
    interestRate: 7.5,
    ...defaultCalc,
  },
  selectedLoan: null,
  isRepaymentModalOpen: false,
  isApplyModalOpen: false,
};

export const loanSlice = createSlice({
  name: "loan",
  initialState,
  reducers: {
    updateCalculator: (
      state,
      action: PayloadAction<{ requestedAmount?: number; durationMonths?: number; interestRate?: number }>
    ) => {
      if (action.payload.requestedAmount !== undefined) {
        state.calculator.requestedAmount = action.payload.requestedAmount;
      }
      if (action.payload.durationMonths !== undefined) {
        state.calculator.durationMonths = action.payload.durationMonths;
      }
      if (action.payload.interestRate !== undefined) {
        state.calculator.interestRate = action.payload.interestRate;
      }
      const calc = calculateEMI(
        state.calculator.requestedAmount,
        state.calculator.durationMonths,
        state.calculator.interestRate
      );
      state.calculator.estimatedMonthlyPayment = calc.estimatedMonthlyPayment;
      state.calculator.totalInterest = calc.totalInterest;
      state.calculator.totalPayment = calc.totalPayment;
    },
    setSelectedLoan: (state, action: PayloadAction<LoanApplicationItem | null>) => {
      state.selectedLoan = action.payload;
    },
    setIsRepaymentModalOpen: (state, action: PayloadAction<boolean>) => {
      state.isRepaymentModalOpen = action.payload;
    },
    setIsApplyModalOpen: (state, action: PayloadAction<boolean>) => {
      state.isApplyModalOpen = action.payload;
    },
  },
});

export const { updateCalculator, setSelectedLoan, setIsRepaymentModalOpen, setIsApplyModalOpen } =
  loanSlice.actions;
export default loanSlice.reducer;
