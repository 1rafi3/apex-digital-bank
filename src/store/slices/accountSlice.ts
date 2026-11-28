import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { BankAccountItem } from "@/types";

interface AccountState {
  selectedAccountId: string | null;
  selectedAccount: BankAccountItem | null;
  accounts: BankAccountItem[];
  filterType: string;
  filterStatus: string;
  searchQuery: string;
}

const initialState: AccountState = {
  selectedAccountId: null,
  selectedAccount: null,
  accounts: [],
  filterType: "ALL",
  filterStatus: "ALL",
  searchQuery: "",
};

export const accountSlice = createSlice({
  name: "account",
  initialState,
  reducers: {
    setSelectedAccountId: (state, action: PayloadAction<string>) => {
      state.selectedAccountId = action.payload;
      const found = state.accounts.find((a) => a.id === action.payload);
      if (found) state.selectedAccount = found;
    },
    setAccountsList: (state, action: PayloadAction<BankAccountItem[]>) => {
      state.accounts = action.payload;
      // Default to first account if none selected
      if (!state.selectedAccountId && action.payload.length > 0) {
        state.selectedAccountId = action.payload[0].id;
        state.selectedAccount = action.payload[0];
      } else if (state.selectedAccountId) {
        const found = action.payload.find((a) => a.id === state.selectedAccountId);
        state.selectedAccount = found || action.payload[0] || null;
      }
    },
    setAccountFilters: (
      state,
      action: PayloadAction<{ filterType?: string; filterStatus?: string; searchQuery?: string }>
    ) => {
      if (action.payload.filterType !== undefined) state.filterType = action.payload.filterType;
      if (action.payload.filterStatus !== undefined) state.filterStatus = action.payload.filterStatus;
      if (action.payload.searchQuery !== undefined) state.searchQuery = action.payload.searchQuery;
    },
    resetAccountFilters: (state) => {
      state.filterType = "ALL";
      state.filterStatus = "ALL";
      state.searchQuery = "";
    },
  },
});

export const { setSelectedAccountId, setAccountsList, setAccountFilters, resetAccountFilters } =
  accountSlice.actions;
export default accountSlice.reducer;
