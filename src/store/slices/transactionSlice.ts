import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { TransactionItem } from "@/types";

interface TransactionState {
  selectedTransactionForReceipt: TransactionItem | null;
  isReceiptModalOpen: boolean;
  filters: {
    search: string;
    type: string;
    status: string;
    isSuspicious: boolean | undefined;
    startDate: string;
    endDate: string;
    page: number;
    limit: number;
  };
}

const initialState: TransactionState = {
  selectedTransactionForReceipt: null,
  isReceiptModalOpen: false,
  filters: {
    search: "",
    type: "ALL",
    status: "ALL",
    isSuspicious: undefined,
    startDate: "",
    endDate: "",
    page: 1,
    limit: 10,
  },
};

export const transactionSlice = createSlice({
  name: "transaction",
  initialState,
  reducers: {
    openReceiptModal: (state, action: PayloadAction<TransactionItem>) => {
      state.selectedTransactionForReceipt = action.payload;
      state.isReceiptModalOpen = true;
    },
    closeReceiptModal: (state) => {
      state.isReceiptModalOpen = false;
      state.selectedTransactionForReceipt = null;
    },
    setTransactionFilters: (
      state,
      action: PayloadAction<Partial<TransactionState["filters"]>>
    ) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetTransactionFilters: (state) => {
      state.filters = {
        search: "",
        type: "ALL",
        status: "ALL",
        isSuspicious: undefined,
        startDate: "",
        endDate: "",
        page: 1,
        limit: 10,
      };
    },
    setPage: (state, action: PayloadAction<number>) => {
      state.filters.page = action.payload;
    },
  },
});

export const {
  openReceiptModal,
  closeReceiptModal,
  setTransactionFilters,
  resetTransactionFilters,
  setPage,
} = transactionSlice.actions;
export default transactionSlice.reducer;
