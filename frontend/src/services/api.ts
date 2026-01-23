import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '@/store';
import { clearAuth, setCredentials } from '@/store/slices/authSlice';
import type { AuthUser } from '@/store/slices/authSlice';

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000/api';

const rawBaseQuery = fetchBaseQuery({
  baseUrl: BASE_URL,
  credentials: 'include',
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.accessToken;
    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }
    headers.set('Content-Type', 'application/json');
    return headers;
  },
});

type RefreshResponse = {
  success?: boolean;
  accessToken?: string;
  user?: AuthUser;
};

const baseQueryWithReauth: typeof rawBaseQuery = async (args, api, extraOptions) => {
  let result = await rawBaseQuery(args, api, extraOptions);

  if (result.error && result.error.status === 401) {
    const refreshResult = await rawBaseQuery(
      { url: '/auth/refresh', method: 'POST' },
      api,
      extraOptions,
    );

    if (refreshResult.data && typeof refreshResult.data === 'object') {
      const data = refreshResult.data as RefreshResponse;
      if (data.accessToken) {
        api.dispatch(setCredentials({ accessToken: data.accessToken, user: data.user }));
        result = await rawBaseQuery(args, api, extraOptions);
      } else {
        api.dispatch(clearAuth());
      }
    } else {
      api.dispatch(clearAuth());
    }
  }

  return result;
};

export interface Election {
  id: number;
  name?: string;
  title?: string;
  description?: string;
  date?: string;
  start_date?: string;
  end_date?: string;
  is_active?: boolean;
}

export interface Candidate {
  id: number;
  name: string;
  party?: string;
  description?: string;
}

export const api = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Elections', 'Votes', 'Results'],
  endpoints: (builder) => ({
    verifyFayda: builder.mutation<{ success: boolean; name: string; FIN_number: string }, { FIN_number: string; phone_number: string }>(
      {
        query: (body) => ({
          url: '/auth/verify-fayda',
          method: 'POST',
          body,
        }),
      },
    ),
    verifyOtp: builder.mutation<
      { success: boolean; accessToken: string; voter: { id: number; FIN_number: string; name: string; hasVoted?: boolean; activeElectionId?: number | null } },
      { FIN_number: string; OTP: string }
    >({
      query: (body) => ({
        url: '/auth/verify-otp',
        method: 'POST',
        body,
      }),
    }),
    adminLogin: builder.mutation<
      { success: boolean; accessToken: string; admin: { id: number; email: string; name: string } },
      { email: string; password: string }
    >({
      query: (body) => ({
        url: '/admin/login',
        method: 'POST',
        body,
      }),
    }),
    refreshSession: builder.mutation<{ success: boolean; accessToken: string; user?: AuthUser }, void>({
      query: () => ({
        url: '/auth/refresh',
        method: 'POST',
      }),
    }),
    getElections: builder.query<Election[], void>({
      query: () => ({ url: '/elections' }),
      providesTags: ['Elections'],
    }),
    getElectionCandidates: builder.query<{ success: boolean; election_id: number | string; candidates: Candidate[] }, number | string>({
      query: (id) => ({ url: `/elections/${id}/candidates` }),
      providesTags: (result, error, id) => [{ type: 'Votes', id }],
    }),
    getVoterStatus: builder.query<{ success: boolean; hasVoted: boolean; candidate?: Candidate }, number | string>({
      query: (id) => ({ url: `/vote/${id}/status` }),
      providesTags: (result, error, id) => [{ type: 'Votes', id }],
    }),
    castVote: builder.mutation<
      { success: boolean; message: string; candidate: Candidate },
      { election_id: number; candidate_id: number }
    >({
      query: (body) => ({
        url: '/vote/submit',
        method: 'POST',
        body,
      }),
      invalidatesTags: (result, error, arg) => [
        { type: 'Votes', id: arg.election_id },
        { type: 'Results', id: arg.election_id },
      ],
    }),
    getResults: builder.query<{ success: boolean; election_id: number | string; results: Array<{ id: number; name: string; party: string; vote_count: string }> }, number | string>({
      query: (id) => ({ url: `/results/${id}` }),
      providesTags: (result, error, id) => [{ type: 'Results', id }],
    }),
    logout: builder.mutation<{ success?: boolean }, void>({
      query: () => ({
        url: '/auth/logout',
        method: 'POST',
      }),
    }),
  }),
});

export const {
  useVerifyFaydaMutation,
  useVerifyOtpMutation,
  useAdminLoginMutation,
  useRefreshSessionMutation,
  useGetElectionsQuery,
  useGetElectionCandidatesQuery,
  useGetVoterStatusQuery,
  useCastVoteMutation,
  useGetResultsQuery,
  useLogoutMutation,
} = api;
