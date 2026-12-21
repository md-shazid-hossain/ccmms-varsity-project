import { createApi, fetchBaseQuery, type BaseQueryFn, type FetchArgs } from "@reduxjs/toolkit/query/react";
import { API_URL, getToken } from "@/lib/api";
import type { SessionUser, UserRole } from "./auth-slice";

// Existing backend responses are kept intact; multipart bodies are sent as FormData.
export interface ReferenceData {
  categories: any[];
  locations: any[];
  priorities: any[];
}
export interface ComplaintFilters { q?: string; status?: string; overdue?: string }
interface ListResult { items: any[] }
interface LoginResult { accessToken: string; user: SessionUser }
interface RegisterInput { name: string; email: string; password: string; locationId: string; phone: string }
interface StaffInput { role: string; name: string; email: string; password: string; phone: string }
type SettingsType = "categories" | "locations" | "priorities";
type JsonBody = Record<string, unknown>;
export type ComplaintAction = "review" | "clarifications" | "clarifications/respond" | "reject";
export interface ApiError { status: number | string; message: string }

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_URL,
  prepareHeaders(headers) {
    const token = getToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
    return headers;
  },
});

// Preserve NestJS validation messages, including arrays of messages.
const baseQuery: BaseQueryFn<string | FetchArgs, unknown, ApiError> = async (args, api, options) => {
  const result = await rawBaseQuery(args, api, options);
  if (result.error) {
    const error = result.error;
    const data = "data" in error ? error.data : undefined;
    const message = data && typeof data === "object" && "message" in data ? data.message : undefined;
    return { error: {
      status: error.status,
      message: Array.isArray(message) ? message.join(", ") : typeof message === "string" ? message :
        "error" in error ? error.error : `Request failed (${error.status})`,
    } };
  }
  return { data: result.data };
};

export const ccmmsApi = createApi({
  reducerPath: "ccmmsApi",
  baseQuery,
  refetchOnMountOrArgChange: 30,
  refetchOnFocus: true,
  refetchOnReconnect: true,
  tagTypes: ["Complaints", "Complaint", "Settings", "Accounts", "Profile"],
  endpoints: (build) => ({
    login: build.mutation<LoginResult, { email: string; password: string }>({
      query: (body) => ({ url: "/auth/login", method: "POST", body }),
    }),
    logout: build.mutation<unknown, void>({ query: () => ({ url: "/auth/logout", method: "POST" }) }),
    register: build.mutation<unknown, RegisterInput>({ query: (body) => ({ url: "/auth/register", method: "POST", body }) }),
    getMe: build.query<SessionUser, void>({ query: () => "/accounts/me", providesTags: ["Profile"] }),
    updateProfile: build.mutation<SessionUser, { name: string; phone: string }>({
      query: (body) => ({ url: "/accounts/me", method: "PATCH", body }),
      invalidatesTags: (_r, error) => error ? [] : ["Profile", "Accounts"],
    }),
    changePassword: build.mutation<unknown, { currentPassword: string; newPassword: string }>({
      query: (body) => ({ url: "/accounts/me/password", method: "PATCH", body }),
      invalidatesTags: (_r, error) => error ? [] : ["Audit"],
    }),
    getAccounts: build.query<any[], UserRole | void>({
      query: (role) => ({ url: "/accounts", params: role ? { role } : undefined }),
      providesTags: ["Accounts"],
    }),
    createAccount: build.mutation<unknown, StaffInput>({
      query: (body) => ({ url: "/accounts", method: "POST", body }),
      invalidatesTags: (_r, error) => error ? [] : ["Accounts"],
    }),
    updateAccount: build.mutation<unknown, { id: string; active: boolean }>({
      query: ({ id, ...body }) => ({ url: `/accounts/${id}`, method: "PATCH", body }),
      invalidatesTags: (_r, error) => error ? [] : ["Accounts"],
    }),
    resetCredential: build.mutation<{ email: string; temporaryCredential: string }, string>({
      query: (id) => ({ url: `/accounts/${id}/reset-credential`, method: "POST" }),
      invalidatesTags: (_r, error) => error ? [] : ["Audit"],
    }),
    getPublicSettings: build.query<ReferenceData, void>({ query: () => "/settings/public", providesTags: ["Settings"] }),
    getAdminSettings: build.query<ReferenceData, void>({ query: () => "/settings/admin", providesTags: ["Settings"] }),
    addSetting: build.mutation<unknown, { type: SettingsType; body: { name: string; targetHours?: number } }>({
      query: ({ type, body }) => ({ url: `/settings/${type}`, method: "POST", body }),
      invalidatesTags: (_r, error) => error ? [] : ["Settings"],
    }),
    updateSetting: build.mutation<unknown, { type: SettingsType; id: string; active: boolean }>({
      query: ({ type, id, active }) => ({ url: `/settings/${type}/${id}`, method: "PATCH", body: { active } }),
      invalidatesTags: (_r, error) => error ? [] : ["Settings"],
    }),
    getComplaints: build.query<ListResult, ComplaintFilters>({
      query: (params) => ({ url: "/complaints", params }),
      providesTags: ["Complaints"],
    }),
    getComplaint: build.query<any, string>({
      query: (id) => `/complaints/${id}`,
      providesTags: (_r, _e, id) => [{ type: "Complaint", id }],
    }),
    createComplaint: build.mutation<{ id: string; reference: string }, FormData>({
      query: (body) => ({ url: "/complaints", method: "POST", body }),
      invalidatesTags: (_r, error) => error ? [] : ["Complaints"],
    }),
    // Current complaint workflow actions share the same related cache dependencies.
    complaintAction: build.mutation<unknown, { id: string; action: ComplaintAction; method?: "POST" | "PATCH"; body: JsonBody | FormData }>({
      query: ({ id, action, method = "POST", body }) => ({ url: `/complaints/${id}/${action}`, method, body }),
      invalidatesTags: (_r, error, { id }) => error ? [] : [{ type: "Complaint", id }, "Complaints"],
    }),
  }),
});

export const {
  useRegisterMutation, useGetMeQuery, useUpdateProfileMutation, useChangePasswordMutation,
  useGetAccountsQuery, useCreateAccountMutation, useUpdateAccountMutation,
  useGetPublicSettingsQuery, useGetAdminSettingsQuery, useAddSettingMutation, useUpdateSettingMutation,
  useGetComplaintsQuery, useGetComplaintQuery, useCreateComplaintMutation, useComplaintActionMutation,
} = ccmmsApi;
