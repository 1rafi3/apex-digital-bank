export type UserRole = "ADMIN" | "STAFF" | "CUSTOMER";
export type UserStatus = "ACTIVE" | "INACTIVE" | "BLOCKED";
export type AccountType = "SAVINGS" | "CURRENT" | "BUSINESS";
export type AccountStatus = "ACTIVE" | "FROZEN" | "CLOSED";
export type TransactionType = "DEPOSIT" | "WITHDRAWAL" | "TRANSFER" | "LOAN_DISBURSEMENT" | "LOAN_REPAYMENT";
export type TransactionStatus = "COMPLETED" | "PENDING" | "FAILED" | "REVERSED";
export type RequestType = "DEPOSIT" | "WITHDRAWAL";
export type RequestStatus = "PENDING" | "APPROVED" | "REJECTED";
export type LoanType = "PERSONAL" | "HOME" | "BUSINESS" | "EDUCATION" | "VEHICLE";
export type LoanStatus = "PENDING" | "UNDER_REVIEW" | "APPROVED" | "REJECTED" | "ACTIVE" | "COMPLETED";
export type RepaymentStatus = "PAID" | "PENDING" | "OVERDUE";
export type NotificationType =
  | "TRANSFER_SENT"
  | "TRANSFER_RECEIVED"
  | "DEPOSIT_APPROVED"
  | "WITHDRAWAL_APPROVED"
  | "WITHDRAWAL_REJECTED"
  | "LOAN_UPDATE"
  | "SECURITY_ALERT"
  | "SYSTEM";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  phone?: string | null;
  address?: string | null;
  avatar?: string | null;
  twoFactorEnabled: boolean;
  createdAt: string;
  updatedAt?: string;
  accounts?: BankAccountItem[];
}

export interface BankAccountItem {
  id: string;
  accountNumber: string;
  userId: string;
  accountType: AccountType;
  balance: number;
  currency: string;
  status: AccountStatus;
  dailyTransferLimit: number;
  maxSingleTransaction: number;
  minBalance: number;
  createdAt: string;
  updatedAt?: string;
  user?: {
    id: string;
    name: string;
    email: string;
  };
}

export interface TransactionItem {
  id: string;
  reference: string;
  type: TransactionType;
  amount: number;
  fee: number;
  status: TransactionStatus;
  description: string;
  senderAccountId?: string | null;
  senderAccount?: {
    id: string;
    accountNumber: string;
    accountType: string;
    user?: { id: string; name: string; email: string };
  } | null;
  receiverAccountId?: string | null;
  receiverAccount?: {
    id: string;
    accountNumber: string;
    accountType: string;
    user?: { id: string; name: string; email: string };
  } | null;
  senderBalanceAfter?: number | null;
  receiverBalanceAfter?: number | null;
  isSuspicious: boolean;
  suspiciousReason?: string | null;
  flaggedBy?: string | null;
  createdAt: string;
}

export interface DepositWithdrawalRequestItem {
  id: string;
  type: RequestType;
  accountId: string;
  amount: number;
  description: string;
  status: RequestStatus;
  reviewedById?: string | null;
  reviewerNotes?: string | null;
  createdAt: string;
  updatedAt?: string;
  account?: {
    id: string;
    accountNumber: string;
    accountType: string;
    balance: number;
    user?: {
      id: string;
      name: string;
      email: string;
    };
  };
}

export interface LoanRepaymentItem {
  id: string;
  loanId: string;
  installmentNumber: number;
  amount: number;
  dueDate: string;
  paidDate?: string | null;
  status: RepaymentStatus;
  transactionReference?: string | null;
  createdAt: string;
}

export interface LoanApplicationItem {
  id: string;
  reference: string;
  userId: string;
  accountId: string;
  loanType: LoanType;
  requestedAmount: number;
  approvedAmount?: number | null;
  durationMonths: number;
  interestRate: number;
  monthlyIncome: number;
  employmentStatus: string;
  purpose: string;
  status: LoanStatus;
  internalNotes?: string | null;
  reviewedById?: string | null;
  remainingBalance?: number | null;
  monthlyInstallment?: number | null;
  createdAt: string;
  updatedAt?: string;
  user?: {
    id: string;
    name: string;
    email: string;
  };
  account?: {
    id: string;
    accountNumber: string;
    balance: number;
  };
  repayments?: LoanRepaymentItem[];
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  link?: string | null;
  createdAt: string;
}

export interface AuditLogItem {
  id: string;
  userId?: string | null;
  action: string;
  details: string;
  ipAddress?: string | null;
  createdAt: string;
  user?: {
    id: string;
    name: string;
    email: string;
  } | null;
}

export interface AdminAnalyticsData {
  totalCustomers: number;
  totalBankAccounts: number;
  totalBankBalance: number;
  totalDepositsVolume: number;
  totalWithdrawalsVolume: number;
  totalTransactionsCount: number;
  pendingLoanApplications: number;
  pendingRequestsCount: number;
  monthlyTransactionVolume: { month: string; volume: number; count: number }[];
  depositVsWithdrawal: { month: string; deposits: number; withdrawals: number }[];
  accountDistribution: { type: string; count: number; totalBalance: number }[];
  loanApprovalStatistics: { status: string; count: number; amount: number }[];
  monthlyBankingActivity: { day: string; transfers: number; deposits: number; withdrawals: number }[];
}

export interface CustomerAnalyticsData {
  totalBalance: number;
  totalDeposits: number;
  totalWithdrawals: number;
  totalTransfersSent: number;
  totalTransfersReceived: number;
  activeLoansCount: number;
  monthlySpending: { month: string; amount: number }[];
  monthlyDeposits: { month: string; amount: number }[];
  transactionDistribution: { name: string; value: number }[];
  balanceTrend: { date: string; balance: number }[];
}
