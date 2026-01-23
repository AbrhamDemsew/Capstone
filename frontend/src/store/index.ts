import { configureStore } from '@reduxjs/toolkit';
import authReducer, { AuthState } from './slices/authSlice';
import { api } from '@/services/api';

const AUTH_STORAGE_KEY = 'fayda-auth';

const loadAuthState = (): AuthState | undefined => {
  if (typeof window === 'undefined') return undefined;
  try {
    const serialized = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!serialized) return undefined;
    return JSON.parse(serialized) as AuthState;
  } catch (error) {
    console.warn('Failed to load auth state from storage:', error);
    return undefined;
  }
};

const saveAuthState = (state: AuthState) => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn('Failed to persist auth state:', error);
  }
};

const preloadedAuthState = loadAuthState();

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [api.reducerPath]: api.reducer,
  },
  preloadedState: preloadedAuthState ? { auth: preloadedAuthState } : undefined,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }).concat(api.middleware),
});

if (typeof window !== 'undefined') {
  store.subscribe(() => {
    saveAuthState(store.getState().auth);
  });
}

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
