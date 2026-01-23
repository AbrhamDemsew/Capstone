import { createSlice, PayloadAction } from '@reduxjs/toolkit';

type UserRole = 'voter' | 'admin';

export interface AuthUser {
  id: number;
  role: UserRole;
  name?: string;
  FIN_number?: string;
  email?: string;
  hasVoted?: boolean;
  activeElectionId?: number | null;
}

export interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
}

const initialState: AuthState = {
  user: null,
  accessToken: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ accessToken: string; user?: AuthUser }>,
    ) => {
      state.accessToken = action.payload.accessToken;
      if (action.payload.user) {
        state.user = action.payload.user;
      }
    },
    clearAuth: () => initialState,
    updateHasVoted: (state, action: PayloadAction<boolean>) => {
      if (state.user && state.user.role === 'voter') {
        state.user.hasVoted = action.payload;
      }
    },
    updateActiveElection: (state, action: PayloadAction<number | null | undefined>) => {
      if (state.user && state.user.role === 'voter') {
        state.user.activeElectionId = action.payload ?? null;
      }
    },
  },
});

export const { setCredentials, clearAuth, updateHasVoted, updateActiveElection } = authSlice.actions;

export default authSlice.reducer;
