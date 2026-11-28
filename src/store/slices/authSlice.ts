import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { UserProfile, UserRole } from "@/types";

interface AuthState {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  activeRole: UserRole | null;
  requires2FA: boolean;
  pending2FAEmail: string | null;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
  activeRole: null,
  requires2FA: false,
  pending2FAEmail: null,
  error: null,
};

export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<UserProfile | null>) => {
      state.user = action.payload;
      state.isAuthenticated = !!action.payload;
      state.activeRole = action.payload?.role || null;
      state.isLoading = false;
      state.error = null;
      state.requires2FA = false;
      state.pending2FAEmail = null;
    },
    setRequires2FA: (state, action: PayloadAction<{ email: string }>) => {
      state.requires2FA = true;
      state.pending2FAEmail = action.payload.email;
      state.isLoading = false;
    },
    setAuthLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setAuthError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.isLoading = false;
    },
    logoutUser: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.activeRole = null;
      state.isLoading = false;
      state.error = null;
      state.requires2FA = false;
      state.pending2FAEmail = null;
    },
  },
});

export const { setUser, setRequires2FA, setAuthLoading, setAuthError, logoutUser } = authSlice.actions;
export default authSlice.reducer;
