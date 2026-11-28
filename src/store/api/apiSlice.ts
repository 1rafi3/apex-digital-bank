import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import {
  UserProfile,
  BankAccountItem,
  TransactionItem,
  DepositWithdrawalRequestItem,
  LoanApplicationItem,
  NotificationItem,
  AuditLogItem,
  AdminAnalyticsData,
  CustomerAnalyticsData,
} from "@/types";

export const apiSlice = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: "/api",
    credentials: "include",
  }),
  tagTypes: [
    "User",
    "Account",
    "Transaction",
    "Request",
    "Loan",
    "Notification",
    "Analytics",
    "AuditLog",
    "CustomerList",
  ],
  endpoints: (builder) => ({
    // Auth Endpoints
    getMe: builder.query<{ success: boolean; user: UserProfile; accounts: BankAccountItem[] }, void>({
      query: () => "/auth/me",
      providesTags: ["User", "Account"],
    }),
    login: builder.mutation<
      { success: boolean; user: UserProfile; requires2FA?: boolean; message?: string },
      { email: string; password: string; twoFactorPin?: string }
    >({
      query: (credentials) => ({
        url: "/auth/login",
        method: "POST",
        body: credentials,
      }),
      invalidatesTags: ["User", "Account", "Transaction", "Loan", "Notification", "Analytics"],
    }),
    verify2FA: builder.mutation<
      { success: boolean; user: UserProfile },
      { pin: string; email?: string }
    >({
      query: (body) => ({
        url: "/auth/verify-2fa",
        method: "POST",
        body,
      }),
      invalidatesTags: ["User", "Account", "Transaction", "Loan", "Notification", "Analytics"],
    }),
    register: builder.mutation<
      { success: boolean; user: UserProfile; message?: string },
      {
        name: string;
        email: string;
        password: string;
        phone?: string;
        address?: string;
        initialAccountType?: string;
        transactionPin: string;
      }
    >({
      query: (data) => ({
        url: "/auth/register",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["User", "Account"],
    }),
    logout: builder.mutation<{ success: boolean }, void>({
      query: () => ({
        url: "/auth/logout",
        method: "POST",
      }),
      invalidatesTags: ["User", "Account", "Transaction", "Loan", "Notification", "Analytics"],
    }),

    // Bank Accounts
    getAccounts: builder.query<
      { success: boolean; accounts: BankAccountItem[] },
      { userId?: string; search?: string; type?: string; status?: string } | void
    >({
      query: (params) => {
        const queryParams = new URLSearchParams();
        if (params?.userId) queryParams.set("userId", params.userId);
        if (params?.search) queryParams.set("search", params.search);
        if (params?.type) queryParams.set("type", params.type);
        if (params?.status) queryParams.set("status", params.status);
        const queryStr = queryParams.toString();
        return `/accounts${queryStr ? `?${queryStr}` : ""}`;
      },
      providesTags: ["Account"],
    }),
    getAccountById: builder.query<{ success: boolean; account: BankAccountItem }, string>({
      query: (id) => `/accounts/${id}`,
      providesTags: (result, error, id) => [{ type: "Account", id }],
    }),
    createAccount: builder.mutation<
      { success: boolean; account: BankAccountItem; message?: string },
      { userId?: string; accountType: string; initialDeposit: number; transactionPin: string }
    >({
      query: (data) => ({
        url: "/accounts",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Account", "Analytics", "Transaction", "CustomerList"],
    }),
    updateAccountLimits: builder.mutation<
      { success: boolean; account: BankAccountItem },
      {
        id: string;
        dailyTransferLimit: number;
        maxSingleTransaction: number;
        minBalance: number;
      }
    >({
      query: ({ id, ...body }) => ({
        url: `/accounts/${id}`,
        method: "PATCH",
        body: { action: "LIMITS", ...body },
      }),
      invalidatesTags: ["Account", "Analytics"],
    }),
    toggleFreezeAccount: builder.mutation<
      { success: boolean; account: BankAccountItem },
      { id: string; status: "ACTIVE" | "FROZEN" }
    >({
      query: ({ id, status }) => ({
        url: `/accounts/${id}`,
        method: "PATCH",
        body: { action: "STATUS", status },
      }),
      invalidatesTags: ["Account", "Analytics"],
    }),

    // Transactions
    getTransactions: builder.query<
      {
        success: boolean;
        transactions: TransactionItem[];
        totalCount: number;
        page: number;
        totalPages: number;
      },
      {
        accountId?: string;
        search?: string;
        type?: string;
        status?: string;
        isSuspicious?: boolean;
        startDate?: string;
        endDate?: string;
        page?: number;
        limit?: number;
      } | void
    >({
      query: (params) => {
        const queryParams = new URLSearchParams();
        if (params?.accountId) queryParams.set("accountId", params.accountId);
        if (params?.search) queryParams.set("search", params.search);
        if (params?.type) queryParams.set("type", params.type);
        if (params?.status) queryParams.set("status", params.status);
        if (params?.isSuspicious !== undefined) queryParams.set("isSuspicious", String(params.isSuspicious));
        if (params?.startDate) queryParams.set("startDate", params.startDate);
        if (params?.endDate) queryParams.set("endDate", params.endDate);
        if (params?.page) queryParams.set("page", String(params.page));
        if (params?.limit) queryParams.set("limit", String(params.limit));
        const queryStr = queryParams.toString();
        return `/transactions${queryStr ? `?${queryStr}` : ""}`;
      },
      providesTags: ["Transaction"],
    }),
    getTransactionById: builder.query<{ success: boolean; transaction: TransactionItem }, string>({
      query: (id) => `/transactions/${id}`,
      providesTags: (result, error, id) => [{ type: "Transaction", id }],
    }),
    createTransfer: builder.mutation<
      { success: boolean; transaction: TransactionItem; message?: string },
      {
        senderAccountId: string;
        recipientAccountNumber: string;
        amount: number;
        description: string;
        transactionPin: string;
      }
    >({
      query: (data) => ({
        url: "/transactions/transfer",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Transaction", "Account", "Notification", "Analytics"],
    }),
    flagTransaction: builder.mutation<
      { success: boolean; transaction: TransactionItem },
      { id: string; reason: string }
    >({
      query: ({ id, reason }) => ({
        url: `/transactions/${id}/flag`,
        method: "POST",
        body: { reason },
      }),
      invalidatesTags: ["Transaction", "AuditLog"],
    }),

    // Deposit & Withdrawal Requests
    getDepositWithdrawalRequests: builder.query<
      { success: boolean; requests: DepositWithdrawalRequestItem[] },
      { status?: string; type?: string } | void
    >({
      query: (params) => {
        const queryParams = new URLSearchParams();
        if (params?.status) queryParams.set("status", params.status);
        if (params?.type) queryParams.set("type", params.type);
        const queryStr = queryParams.toString();
        return `/transactions/requests${queryStr ? `?${queryStr}` : ""}`;
      },
      providesTags: ["Request"],
    }),
    submitDepositWithdrawal: builder.mutation<
      { success: boolean; request: DepositWithdrawalRequestItem; message?: string },
      {
        accountId: string;
        type: "DEPOSIT" | "WITHDRAWAL";
        amount: number;
        description: string;
        transactionPin?: string;
      }
    >({
      query: (data) => ({
        url: "/transactions/requests",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Request", "Notification"],
    }),
    reviewDepositWithdrawalRequest: builder.mutation<
      { success: boolean; request: DepositWithdrawalRequestItem; message?: string },
      { id: string; status: "APPROVED" | "REJECTED"; reviewerNotes?: string }
    >({
      query: ({ id, ...body }) => ({
        url: `/transactions/requests/${id}/review`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Request", "Account", "Transaction", "Analytics", "Notification"],
    }),

    // Loans
    getLoans: builder.query<
      { success: boolean; loans: LoanApplicationItem[] },
      { status?: string; userId?: string } | void
    >({
      query: (params) => {
        const queryParams = new URLSearchParams();
        if (params?.status) queryParams.set("status", params.status);
        if (params?.userId) queryParams.set("userId", params.userId);
        const queryStr = queryParams.toString();
        return `/loans${queryStr ? `?${queryStr}` : ""}`;
      },
      providesTags: ["Loan"],
    }),
    getLoanById: builder.query<{ success: boolean; loan: LoanApplicationItem }, string>({
      query: (id) => `/loans/${id}`,
      providesTags: (result, error, id) => [{ type: "Loan", id }],
    }),
    applyLoan: builder.mutation<
      { success: boolean; loan: LoanApplicationItem; message?: string },
      {
        accountId: string;
        loanType: string;
        requestedAmount: number;
        durationMonths: number;
        monthlyIncome: number;
        employmentStatus: string;
        purpose: string;
      }
    >({
      query: (data) => ({
        url: "/loans",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Loan", "Analytics", "Notification"],
    }),
    reviewLoan: builder.mutation<
      { success: boolean; loan: LoanApplicationItem; message?: string },
      {
        id: string;
        action: "APPROVE" | "REJECT" | "FORWARD" | "UPDATE_NOTES";
        notes?: string;
        approvedAmount?: number;
        interestRate?: number;
      }
    >({
      query: ({ id, ...body }) => ({
        url: `/loans/${id}/review`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Loan", "Account", "Transaction", "Analytics", "Notification"],
    }),
    repayLoanInstallment: builder.mutation<
      { success: boolean; message?: string; loan: LoanApplicationItem },
      { loanId: string; repaymentId: string; accountId: string; amount: number; transactionPin: string }
    >({
      query: ({ loanId, ...body }) => ({
        url: `/loans/${loanId}/repay`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Loan", "Account", "Transaction", "Analytics", "Notification"],
    }),

    // Analytics
    getAdminAnalytics: builder.query<{ success: boolean; analytics: AdminAnalyticsData }, void>({
      query: () => "/analytics/admin",
      providesTags: ["Analytics"],
    }),
    getCustomerAnalytics: builder.query<
      { success: boolean; analytics: CustomerAnalyticsData },
      { accountId?: string } | void
    >({
      query: (params) => {
        const queryParams = new URLSearchParams();
        if (params?.accountId) queryParams.set("accountId", params.accountId);
        const queryStr = queryParams.toString();
        return `/analytics/customer${queryStr ? `?${queryStr}` : ""}`;
      },
      providesTags: ["Analytics"],
    }),

    // Customer Management (Staff / Admin)
    getCustomers: builder.query<
      { success: boolean; customers: UserProfile[]; totalCount: number },
      { search?: string; status?: string; role?: string } | void
    >({
      query: (params) => {
        const queryParams = new URLSearchParams();
        if (params?.search) queryParams.set("search", params.search);
        if (params?.status) queryParams.set("status", params.status);
        if (params?.role) queryParams.set("role", params.role);
        const queryStr = queryParams.toString();
        return `/customers${queryStr ? `?${queryStr}` : ""}`;
      },
      providesTags: ["CustomerList"],
    }),
    getCustomerDetails: builder.query<
      {
        success: boolean;
        customer: UserProfile;
        accounts: BankAccountItem[];
        transactions: TransactionItem[];
        loans: LoanApplicationItem[];
      },
      string
    >({
      query: (id) => `/customers/${id}`,
      providesTags: (result, error, id) => [{ type: "CustomerList", id }, "Account", "Transaction", "Loan"],
    }),
    registerCustomerByStaff: builder.mutation<
      { success: boolean; customer: UserProfile; account: BankAccountItem },
      {
        name: string;
        email: string;
        password?: string;
        phone: string;
        address: string;
        initialAccountType: string;
        initialDeposit: number;
        transactionPin: string;
      }
    >({
      query: (data) => ({
        url: "/customers",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["CustomerList", "Account", "Analytics"],
    }),
    updateUserStatus: builder.mutation<
      { success: boolean; user: UserProfile },
      { id: string; status: "ACTIVE" | "INACTIVE" | "BLOCKED" }
    >({
      query: ({ id, status }) => ({
        url: `/customers/${id}`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["CustomerList", "User"],
    }),

    // Notifications
    getNotifications: builder.query<{ success: boolean; notifications: NotificationItem[] }, void>({
      query: () => "/notifications",
      providesTags: ["Notification"],
    }),
    markNotificationRead: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({
        url: `/notifications/${id}`,
        method: "PATCH",
      }),
      invalidatesTags: ["Notification"],
    }),
    markAllNotificationsRead: builder.mutation<{ success: boolean }, void>({
      query: () => ({
        url: "/notifications",
        method: "PATCH",
      }),
      invalidatesTags: ["Notification"],
    }),

    // Audit Logs (Admin)
    getAuditLogs: builder.query<{ success: boolean; logs: AuditLogItem[] }, { limit?: number } | void>({
      query: (params) => `/audit-logs${params?.limit ? `?limit=${params.limit}` : ""}`,
      providesTags: ["AuditLog"],
    }),
  }),
});

export const {
  useGetMeQuery,
  useLoginMutation,
  useVerify2FAMutation,
  useRegisterMutation,
  useLogoutMutation,
  useGetAccountsQuery,
  useGetAccountByIdQuery,
  useCreateAccountMutation,
  useUpdateAccountLimitsMutation,
  useToggleFreezeAccountMutation,
  useGetTransactionsQuery,
  useGetTransactionByIdQuery,
  useCreateTransferMutation,
  useFlagTransactionMutation,
  useGetDepositWithdrawalRequestsQuery,
  useSubmitDepositWithdrawalMutation,
  useReviewDepositWithdrawalRequestMutation,
  useGetLoansQuery,
  useGetLoanByIdQuery,
  useApplyLoanMutation,
  useReviewLoanMutation,
  useRepayLoanInstallmentMutation,
  useGetAdminAnalyticsQuery,
  useGetCustomerAnalyticsQuery,
  useGetCustomersQuery,
  useGetCustomerDetailsQuery,
  useRegisterCustomerByStaffMutation,
  useUpdateUserStatusMutation,
  useGetNotificationsQuery,
  useMarkNotificationReadMutation,
  useMarkAllNotificationsReadMutation,
  useGetAuditLogsQuery,
} = apiSlice;
