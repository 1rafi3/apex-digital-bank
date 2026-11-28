import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface UIState {
  theme: "light" | "dark";
  isSidebarOpen: boolean;
  isSidebarCollapsed: boolean;
  isNotificationDrawerOpen: boolean;
  activeTransferModal: boolean;
  activeDepositWithdrawModal: boolean;
}

const initialState: UIState = {
  theme: "dark",
  isSidebarOpen: false,
  isSidebarCollapsed: false,
  isNotificationDrawerOpen: false,
  activeTransferModal: false,
  activeDepositWithdrawModal: false,
};

export const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    toggleTheme: (state) => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      if (typeof window !== "undefined") {
        localStorage.setItem("apex_theme", state.theme);
        if (state.theme === "dark") {
          document.documentElement.classList.add("dark");
        } else {
          document.documentElement.classList.remove("dark");
        }
      }
    },
    setTheme: (state, action: PayloadAction<"light" | "dark">) => {
      state.theme = action.payload;
      if (typeof window !== "undefined") {
        localStorage.setItem("apex_theme", action.payload);
        if (action.payload === "dark") {
          document.documentElement.classList.add("dark");
        } else {
          document.documentElement.classList.remove("dark");
        }
      }
    },
    toggleSidebar: (state) => {
      state.isSidebarOpen = !state.isSidebarOpen;
    },
    setSidebarOpen: (state, action: PayloadAction<boolean>) => {
      state.isSidebarOpen = action.payload;
    },
    toggleSidebarCollapsed: (state) => {
      state.isSidebarCollapsed = !state.isSidebarCollapsed;
    },
    toggleNotificationDrawer: (state) => {
      state.isNotificationDrawerOpen = !state.isNotificationDrawerOpen;
    },
    setNotificationDrawerOpen: (state, action: PayloadAction<boolean>) => {
      state.isNotificationDrawerOpen = action.payload;
    },
    setTransferModalOpen: (state, action: PayloadAction<boolean>) => {
      state.activeTransferModal = action.payload;
    },
    setDepositWithdrawModalOpen: (state, action: PayloadAction<boolean>) => {
      state.activeDepositWithdrawModal = action.payload;
    },
  },
});

export const {
  toggleTheme,
  setTheme,
  toggleSidebar,
  setSidebarOpen,
  toggleSidebarCollapsed,
  toggleNotificationDrawer,
  setNotificationDrawerOpen,
  setTransferModalOpen,
  setDepositWithdrawModalOpen,
} = uiSlice.actions;
export default uiSlice.reducer;
