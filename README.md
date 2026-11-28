# Apex Digital Banking Management System
> An enterprise-grade, full-stack digital banking platform built with **Next.js 14 (App Router)**, **TypeScript**, **Redux Toolkit & RTK Query**, **Prisma ORM**, and **Tailwind CSS**.

---

## 📌 1. Project Overview

**Apex Digital Bank** simulates a real-world commercial banking institution. It delivers atomic transaction consistency, multi-account customer switching, automated loan amortization calculations, fraud detection heuristics, and distinct role workflows for **System Administrators**, **Branch Staff**, and **Retail/Commercial Customers**.

Every financial transaction—such as internal transfers, cash withdrawals, payroll deposits, and loan disbursements—guarantees ACID transactional consistency through server-side database locks, ensuring funds are never deducted or credited in isolation.

---

## 👥 2. Demo Credentials

The login screen (`/login`) includes **1-Click Demo Login** buttons for instant access to each portal:

| Role | Email | Password | Transaction PIN / 2FA |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@bank.com` | `Password123!` | `1234` |
| **Bank Staff** | `staff@bank.com` | `Password123!` | `1234` |
| **Customer (Alex Rivera)** | `customer@bank.com` | `Password123!` | `1234` |
| **Customer 2 (Sarah Jenkins)** | `sarah@bank.com` | `Password123!` | `1234` |
| **Customer 3 (Robert Chen)** | `robert@bank.com` | `Password123!` | `1234` |

---

## 🔑 3. User Roles & Permissions Matrix

| Capability / Module | Customer | Bank Staff | Admin |
| :--- | :---: | :---: | :---: |
| Personalized Financial Dashboard | ✅ | ❌ | ❌ |
| Multi-Account Switching (Savings, Current, Business) | ✅ | ❌ | ❌ |
| Atomic Fund Transfers (Internal & Intra-Bank) | ✅ | ❌ | ❌ |
| Submit Deposit & Withdrawal Requests | ✅ | ❌ | ❌ |
| Apply for Loans & Calculator (EMI) | ✅ | ❌ | ❌ |
| Pay Loan Installments | ✅ | ❌ | ❌ |
| Download Statements (PDF / CSV) | ✅ | ❌ | ❌ |
| Customer Onboarding & KYC Registration | ❌ | ✅ | ✅ |
| Review Deposit & Withdrawal Requests | ❌ | ✅ | ✅ |
| Flag Suspicious Transactions for Audit | ❌ | ✅ | ✅ |
| Add Internal Notes & Forward Loans | ❌ | ✅ | ❌ |
| Approve / Reject Loan Applications | ❌ | ❌ (Forbidden) | ✅ |
| Automatic Loan Disbursement via Ledger | ❌ | ❌ | ✅ |
| Set Transaction Limits (Daily, Single Max, Min Balance) | ❌ | ❌ | ✅ |
| Freeze / Unfreeze Bank Accounts | ❌ | ❌ | ✅ |
| Block / Activate Customer Profiles | ❌ | ❌ | ✅ |
| Executive Recharts Visualizations & Analytics | ❌ | ❌ | ✅ |
| Immutable Security Audit Logs | ❌ | ❌ | ✅ |

---

## ⚙️ 4. Redux Toolkit & RTK Query Architecture

State management is structured strictly according to feature-based Redux Toolkit best practices:

```
src/store/
├── index.ts                # Root store configuration with RTK Query middleware & listeners
├── hooks.ts                # Typed useAppDispatch & useAppSelector hooks
├── StoreProvider.tsx       # Client provider wrapper with theme hydration
├── api/
│   └── apiSlice.ts         # Central RTK Query service with automated tag invalidation
└── slices/
    ├── authSlice.ts        # Authentication state, session, role, 2FA prompt
    ├── accountSlice.ts     # Selected active account ID & multi-account switching state
    ├── transactionSlice.ts # Filter criteria, pagination, receipt modal payload
    ├── loanSlice.ts        # Live loan calculator (EMI formula) & draft application
    └── uiSlice.ts          # Dark/Light theme mode, sidebar toggles, drawers & modals
```

### RTK Query Tag Invalidation
Cache invalidation is automated via `tagTypes`:
- `"Account"`: Invalidated on transfers, limit updates, and freeze toggles.
- `"Transaction"`: Invalidated on transfers, deposits, withdrawals, and disbursements.
- `"Loan"`: Invalidated on loan applications, admin approvals, and installment repayments.
- `"Request"`: Invalidated when customers submit requests and staff reviews them.
- `"Notification"`: Invalidated on all balance-altering actions.
- `"Analytics"`: Kept synchronized across customer and admin dashboards.

---

## 🔒 5. Authentication & Security Strategy

1. **HTTP-Only Secure JWT Cookies**:
   - Authentication tokens are signed using `jose` with `HS256`.
   - Stored in `apex_bank_session` HTTP-only cookies to eliminate XSS token theft.
2. **Two-Factor Authentication (2FA)**:
   - Configurable per user profile.
   - Requires secondary 4-digit verification PIN on sign in.
3. **Transaction Security PIN**:
   - Every debit operation (transfer, withdrawal, loan installment payment) requires the user's 4-digit transaction PIN, verified using `bcryptjs` hashing.
4. **Server-Side Authorization Route Guards**:
   - Route handlers (`src/lib/server-auth.ts`) verify session, user status (`BLOCKED` accounts rejected immediately), and role privileges (`requireAuth`, `forbiddenResponse`).
5. **Suspicious Transaction Rule Engine (`src/lib/fraud-detector.ts`)**:
   - Single transfer >= 85% of account single transaction limit.
   - Velocity check: >= 3 transfers initiated within 15 minutes.
   - 24-hour cumulative transfer volume exceeding 90% of daily limit.
   - Flagged transactions appear on Staff and Admin fraud review queues.

---

## 💸 6. Transaction Processing Logic & Atomic Guarantees

All fund transfers execute within a single **ACID Database Transaction** (`prisma.$transaction`):

```ts
await prisma.$transaction(async (tx) => {
  // 1. Atomically deduct total amount + fee from sender
  const updatedSender = await tx.bankAccount.update({
    where: { id: senderAccount.id },
    data: { balance: { decrement: totalDeduction } },
  });

  // 2. Atomically credit principal to recipient
  const updatedRecipient = await tx.bankAccount.update({
    where: { id: recipientAccount.id },
    data: { balance: { increment: transferAmount } },
  });

  // 3. Create immutable Transaction record with unique TXN reference
  const createdTxn = await tx.transaction.create({ ... });

  // 4. Create in-app notification for sender ("Transfer Sent")
  // 5. Create in-app notification for receiver ("Transfer Received")
});
```

If any step fails (e.g. balance drops below minimum reserve balance, network error, or invalid PIN), the entire transaction rolls back completely—money is never deducted from one account without reaching the other.

---

## 🗄️ 7. Database Structure (Prisma Schema)

```prisma
datasource db {
  provider  = "postgresql" // Powered by Supabase PostgreSQL (or local PostgreSQL)
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}

model User {
  id               String            @id @default(cuid())
  name             String
  email            String            @unique
  password         String
  role             String            @default("CUSTOMER") // ADMIN, STAFF, CUSTOMER
  status           String            @default("ACTIVE")   // ACTIVE, INACTIVE, BLOCKED
  phone            String?
  address          String?
  twoFactorEnabled Boolean           @default(false)
  twoFactorPin     String?           @default("1234")
  createdAt        DateTime          @default(now())
  accounts         BankAccount[]
  loans            LoanApplication[]
  notifications    Notification[]
  auditLogs        AuditLog[]
}

model BankAccount {
  id                   String        @id @default(cuid())
  accountNumber        String        @unique
  userId               String
  user                 User          @relation(fields: [userId], references: [id])
  accountType          String        @default("SAVINGS") // SAVINGS, CURRENT, BUSINESS
  balance              Float         @default(0.0)
  currency             String        @default("USD")
  status               String        @default("ACTIVE")  // ACTIVE, FROZEN, CLOSED
  transactionPin       String
  dailyTransferLimit   Float         @default(5000.0)
  maxSingleTransaction Float         @default(2500.0)
  minBalance           Float         @default(25.0)
  createdAt            DateTime      @default(now())
  sentTransactions     Transaction[] @relation("SenderTransactions")
  receivedTransactions Transaction[] @relation("ReceiverTransactions")
}

model Transaction {
  id                   String        @id @default(cuid())
  reference            String        @unique
  type                 String        // DEPOSIT, WITHDRAWAL, TRANSFER, LOAN_DISBURSEMENT, LOAN_REPAYMENT
  amount               Float
  fee                  Float         @default(0.0)
  status               String        @default("COMPLETED")
  description          String
  senderAccountId      String?
  receiverAccountId    String?
  senderBalanceAfter   Float?
  receiverBalanceAfter Float?
  isSuspicious         Boolean       @default(false)
  suspiciousReason     String?
  flaggedBy            String?
  createdAt            DateTime      @default(now())
}
```

---

## 📊 8. Data Visualization (Recharts)

- **Admin Executive Dashboard**:
  1. *Monthly Transaction Volume* (Area Chart with gradient fill).
  2. *Deposit vs Withdrawal* (Comparative Bar Chart).
  3. *Account Distribution* (Donut Chart of asset distribution).
  4. *Loan Approval Statistics* (Bar Chart of approval distribution).
- **Customer Dashboard**:
  1. *Monthly Cash Flow Trends* (Deposits vs Outflow Spending).
  2. *Transaction Category Distribution* (Donut breakdown of Transfers, Withdrawals, Deposits, and Loan Repayments).

---

## 📄 9. Statement & Receipt Export

- **Electronic Transaction Receipt**: Downloadable PDF certified by Apex Digital Bank with transaction reference, timestamp, direction, fee, and security hash.
- **Account Statement**: Exportable in **PDF** format (with account details and transaction table) or **CSV** spreadsheet format.

---

## 💻 10. Local Setup Instructions

### Prerequisites
- Node.js `v18+` or `v20+` or `v24+`
- npm `v9+` or `v10+` or `v11+`

### Step 1: Clone & Install Dependencies
```bash
git clone https://github.com/your-username/apex-digital-bank.git
cd apex-digital-bank
npm install
```

### Step 2: Configure Environment Variables
Copy `.env.example` to `.env` in the root directory and configure your Supabase PostgreSQL URLs and a strong `JWT_SECRET`:
```bash
cp .env.example .env
```
```env
DATABASE_URL="postgresql://postgres.<project-ref>:[YOUR-PASSWORD]@aws-1-ap-southeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.<project-ref>:[YOUR-PASSWORD]@aws-1-ap-southeast-1.pooler.supabase.com:5432/postgres"
JWT_SECRET="replace-with-a-secure-random-32-character-secret"
NEXT_PUBLIC_APP_NAME="Apex Digital Bank"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### Step 3: Initialize Database & Seed Demo Data
```bash
npx prisma db push
npm run db:seed
```

### Step 4: Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🚀 11. Deployment Instructions (Vercel / Netlify)

### Deploying to Vercel (with Supabase PostgreSQL):
1. Push your repository to GitHub.
2. In the Vercel Dashboard, import the repository.
3. Configure Environment Variables:
   - `DATABASE_URL`: Supabase Transaction Pooler URL (`:6543/postgres?pgbouncer=true`).
   - `DIRECT_URL`: Supabase Session Pooler URL (`:5432/postgres`).
   - `JWT_SECRET`: Random 32+ character secure secret.
   - `NEXT_PUBLIC_APP_NAME`: `Apex Digital Bank`
   - `NEXT_PUBLIC_APP_URL`: Your deployed Vercel URL.
4. Set Build Command: `npx prisma generate && next build` (also runs `postinstall` automatically).
5. Click **Deploy**, and seed your Supabase DB once via `npx prisma db push && npm run db:seed`.

---

## 🛡️ 12. Security & Compliance Checklist

- [x] Server-side balance and limit verification (never trusts client state).
- [x] Zero balance overdraft protection (account balance cannot drop below `minBalance`).
- [x] Customer data isolation (customers cannot query or access other users' transactions).
- [x] Atomic fund transfers with rollback protection.
- [x] Hash-encrypted transaction PIN for sensitive operations.
- [x] Separation of duties (Bank staff cannot approve their own requests or approve loans).
- [x] Complete dark mode support with Tailwind `class` mode.
- [x] Fully responsive fintech UI for mobile, tablet, and desktop.
