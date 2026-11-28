import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Clear existing data
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.loanRepayment.deleteMany();
  await prisma.loanApplication.deleteMany();
  await prisma.depositWithdrawalRequest.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.bankAccount.deleteMany();
  await prisma.user.deleteMany();

  const defaultPasswordHash = await bcrypt.hash("Password123!", 10);
  const defaultPinHash = await bcrypt.hash("1234", 10);

  // 1. Create Admin
  const admin = await prisma.user.create({
    data: {
      name: "David Vance (Admin)",
      email: "admin@bank.com",
      password: defaultPasswordHash,
      role: "ADMIN",
      status: "ACTIVE",
      phone: "+1 (555) 019-2831",
      address: "100 Financial Way, New York, NY 10005",
      twoFactorEnabled: true,
      twoFactorPin: "1234",
    },
  });

  // 2. Create Staff
  const staff = await prisma.user.create({
    data: {
      name: "Eleanor Brooks (Staff)",
      email: "staff@bank.com",
      password: defaultPasswordHash,
      role: "STAFF",
      status: "ACTIVE",
      phone: "+1 (555) 014-9922",
      address: "240 Wall Street, Suite 400, New York, NY 10005",
      twoFactorEnabled: false,
    },
  });

  // 3. Create Customer 1 (Alex Rivera)
  const alex = await prisma.user.create({
    data: {
      name: "Alex Rivera",
      email: "customer@bank.com",
      password: defaultPasswordHash,
      role: "CUSTOMER",
      status: "ACTIVE",
      phone: "+1 (555) 892-4110",
      address: "742 Evergreen Terrace, Springfield, OR 97477",
      twoFactorEnabled: true,
      twoFactorPin: "1234",
    },
  });

  // 4. Create Customer 2 (Sarah Jenkins)
  const sarah = await prisma.user.create({
    data: {
      name: "Sarah Jenkins",
      email: "sarah@bank.com",
      password: defaultPasswordHash,
      role: "CUSTOMER",
      status: "ACTIVE",
      phone: "+1 (555) 641-7890",
      address: "512 Market Street, San Francisco, CA 94105",
      twoFactorEnabled: false,
    },
  });

  // 5. Create Customer 3 (Robert Chen)
  const robert = await prisma.user.create({
    data: {
      name: "Robert Chen",
      email: "robert@bank.com",
      password: defaultPasswordHash,
      role: "CUSTOMER",
      status: "ACTIVE",
      phone: "+1 (555) 323-9081",
      address: "1200 Lake Shore Drive, Chicago, IL 60611",
      twoFactorEnabled: false,
    },
  });

  // 6. Create Bank Accounts
  // Alex Checking
  const alexChecking = await prisma.bankAccount.create({
    data: {
      accountNumber: "BANK-10023490",
      userId: alex.id,
      accountType: "CURRENT",
      balance: 14850.0,
      currency: "USD",
      status: "ACTIVE",
      transactionPin: defaultPinHash,
      dailyTransferLimit: 5000.0,
      maxSingleTransaction: 2500.0,
      minBalance: 50.0,
    },
  });

  // Alex Savings
  const alexSavings = await prisma.bankAccount.create({
    data: {
      accountNumber: "BANK-10023491",
      userId: alex.id,
      accountType: "SAVINGS",
      balance: 48200.0,
      currency: "USD",
      status: "ACTIVE",
      transactionPin: defaultPinHash,
      dailyTransferLimit: 10000.0,
      maxSingleTransaction: 5000.0,
      minBalance: 100.0,
    },
  });

  // Sarah Savings
  const sarahSavings = await prisma.bankAccount.create({
    data: {
      accountNumber: "BANK-20098412",
      userId: sarah.id,
      accountType: "SAVINGS",
      balance: 9420.0,
      currency: "USD",
      status: "ACTIVE",
      transactionPin: defaultPinHash,
      dailyTransferLimit: 5000.0,
      maxSingleTransaction: 2500.0,
      minBalance: 25.0,
    },
  });

  // Robert Business
  const robertBusiness = await prisma.bankAccount.create({
    data: {
      accountNumber: "BANK-30045187",
      userId: robert.id,
      accountType: "BUSINESS",
      balance: 87600.0,
      currency: "USD",
      status: "ACTIVE",
      transactionPin: defaultPinHash,
      dailyTransferLimit: 25000.0,
      maxSingleTransaction: 15000.0,
      minBalance: 500.0,
    },
  });

  // 7. Transactions
  const dateBase = new Date();

  // Alex deposit
  await prisma.transaction.create({
    data: {
      reference: "TXN-20261101-00129",
      type: "DEPOSIT",
      amount: 5000.0,
      fee: 0.0,
      status: "COMPLETED",
      description: "Direct Payroll Deposit - TechCorp Systems",
      receiverAccountId: alexChecking.id,
      receiverBalanceAfter: 14850.0,
      createdAt: new Date(dateBase.getTime() - 20 * 24 * 60 * 60 * 1000),
    },
  });

  // Alex transfer to Sarah
  await prisma.transaction.create({
    data: {
      reference: "TXN-20261108-00431",
      type: "TRANSFER",
      amount: 750.0,
      fee: 2.5,
      status: "COMPLETED",
      description: "Consulting fees reimbursement",
      senderAccountId: alexChecking.id,
      receiverAccountId: sarahSavings.id,
      senderBalanceAfter: 14850.0,
      receiverBalanceAfter: 9420.0,
      createdAt: new Date(dateBase.getTime() - 12 * 24 * 60 * 60 * 1000),
    },
  });

  // Alex internal transfer between accounts
  await prisma.transaction.create({
    data: {
      reference: "TXN-20261114-00982",
      type: "TRANSFER",
      amount: 2000.0,
      fee: 0.0,
      status: "COMPLETED",
      description: "Monthly Savings Allocation",
      senderAccountId: alexChecking.id,
      receiverAccountId: alexSavings.id,
      senderBalanceAfter: 14850.0,
      receiverBalanceAfter: 48200.0,
      createdAt: new Date(dateBase.getTime() - 7 * 24 * 60 * 60 * 1000),
    },
  });

  // Alex withdrawal
  await prisma.transaction.create({
    data: {
      reference: "TXN-20261118-01204",
      type: "WITHDRAWAL",
      amount: 400.0,
      fee: 3.0,
      status: "COMPLETED",
      description: "ATM Cash Withdrawal - Midtown Branch",
      senderAccountId: alexChecking.id,
      senderBalanceAfter: 14850.0,
      createdAt: new Date(dateBase.getTime() - 3 * 24 * 60 * 60 * 1000),
    },
  });

  // Robert high-value business deposit
  await prisma.transaction.create({
    data: {
      reference: "TXN-20261119-01552",
      type: "DEPOSIT",
      amount: 25000.0,
      fee: 0.0,
      status: "COMPLETED",
      description: "Q4 Client Invoice Payment - Apex Global",
      receiverAccountId: robertBusiness.id,
      receiverBalanceAfter: 87600.0,
      createdAt: new Date(dateBase.getTime() - 2 * 24 * 60 * 60 * 1000),
    },
  });

  // Suspicious Transaction flagged for Staff / Admin review
  await prisma.transaction.create({
    data: {
      reference: "TXN-20261120-99881",
      type: "TRANSFER",
      amount: 2450.0,
      fee: 5.0,
      status: "COMPLETED",
      description: "Urgent International Wire Order",
      senderAccountId: alexChecking.id,
      receiverAccountId: robertBusiness.id,
      senderBalanceAfter: 14850.0,
      receiverBalanceAfter: 87600.0,
      isSuspicious: true,
      suspiciousReason: "Transaction near single transfer limit within 1 hour of location change",
      flaggedBy: "SYSTEM_RISK_RULE",
      createdAt: new Date(dateBase.getTime() - 1 * 24 * 60 * 60 * 1000),
    },
  });

  // 8. Deposit / Withdrawal Requests
  await prisma.depositWithdrawalRequest.create({
    data: {
      type: "DEPOSIT",
      accountId: alexChecking.id,
      amount: 1500.0,
      description: "Check deposit from freelance project",
      status: "PENDING",
      createdAt: new Date(dateBase.getTime() - 6 * 60 * 60 * 1000),
    },
  });

  await prisma.depositWithdrawalRequest.create({
    data: {
      type: "WITHDRAWAL",
      accountId: sarahSavings.id,
      amount: 800.0,
      description: "Branch teller cash pickup",
      status: "PENDING",
      createdAt: new Date(dateBase.getTime() - 14 * 60 * 60 * 1000),
    },
  });

  // 9. Loans
  // Alex: Active Approved Loan
  const alexLoan = await prisma.loanApplication.create({
    data: {
      reference: "LOAN-2026-0081",
      userId: alex.id,
      accountId: alexChecking.id,
      loanType: "HOME",
      requestedAmount: 24000.0,
      approvedAmount: 24000.0,
      durationMonths: 24,
      interestRate: 6.5,
      monthlyIncome: 8500.0,
      employmentStatus: "Full-Time Employed",
      purpose: "Home energy efficiency upgrade & solar installation",
      status: "ACTIVE",
      internalNotes: "Verified credit score 790 and stable employment proof.",
      reviewedById: admin.id,
      remainingBalance: 21000.0,
      monthlyInstallment: 1069.25,
      createdAt: new Date(dateBase.getTime() - 60 * 24 * 60 * 60 * 1000),
    },
  });

  // Repayment entries for Alex's active loan
  await prisma.loanRepayment.create({
    data: {
      loanId: alexLoan.id,
      installmentNumber: 1,
      amount: 1069.25,
      dueDate: new Date(dateBase.getTime() - 30 * 24 * 60 * 60 * 1000),
      paidDate: new Date(dateBase.getTime() - 31 * 24 * 60 * 60 * 1000),
      status: "PAID",
      transactionReference: "TXN-20261021-LP001",
    },
  });

  await prisma.loanRepayment.create({
    data: {
      loanId: alexLoan.id,
      installmentNumber: 2,
      amount: 1069.25,
      dueDate: new Date(dateBase.getTime() + 10 * 24 * 60 * 60 * 1000),
      status: "PENDING",
    },
  });

  // Sarah: Pending Loan Application
  await prisma.loanApplication.create({
    data: {
      reference: "LOAN-2026-0145",
      userId: sarah.id,
      accountId: sarahSavings.id,
      loanType: "PERSONAL",
      requestedAmount: 12000.0,
      durationMonths: 18,
      interestRate: 7.2,
      monthlyIncome: 6200.0,
      employmentStatus: "Full-Time Employed",
      purpose: "Professional certification & career advancement",
      status: "PENDING",
      internalNotes: "Documents received. Pending income verification by staff.",
      createdAt: new Date(dateBase.getTime() - 2 * 24 * 60 * 60 * 1000),
    },
  });

  // Robert: Under Review Business Loan
  await prisma.loanApplication.create({
    data: {
      reference: "LOAN-2026-0202",
      userId: robert.id,
      accountId: robertBusiness.id,
      loanType: "BUSINESS",
      requestedAmount: 50000.0,
      durationMonths: 36,
      interestRate: 8.0,
      monthlyIncome: 28000.0,
      employmentStatus: "Business Owner",
      purpose: "Inventory expansion for new retail store branch",
      status: "UNDER_REVIEW",
      internalNotes: "Staff reviewed 2-year profit & loss statements. Recommended for approval.",
      reviewedById: staff.id,
      createdAt: new Date(dateBase.getTime() - 5 * 24 * 60 * 60 * 1000),
    },
  });

  // 10. Notifications
  await prisma.notification.createMany({
    data: [
      {
        userId: alex.id,
        title: "Loan Approved & Disbursed",
        message: "Your Home Improvement Loan LOAN-2026-0081 was approved and $24,000.00 was disbursed.",
        type: "LOAN_UPDATE",
        read: true,
      },
      {
        userId: alex.id,
        title: "Funds Transferred",
        message: "You successfully transferred $750.00 to Sarah Jenkins (BANK-20098412).",
        type: "TRANSFER_SENT",
        read: false,
      },
      {
        userId: sarah.id,
        title: "Funds Received",
        message: "You received $750.00 from Alex Rivera (BANK-10023490).",
        type: "TRANSFER_RECEIVED",
        read: false,
      },
      {
        userId: alex.id,
        title: "Security Alert: Unusual Transfer Flagged",
        message: "A recent transfer of $2,450.00 was flagged for security review. No action needed unless contacted.",
        type: "SECURITY_ALERT",
        read: false,
      },
    ],
  });

  // 11. Audit Logs
  await prisma.auditLog.createMany({
    data: [
      {
        userId: admin.id,
        action: "SYSTEM_INITIALIZED",
        details: "Bank core management database initialized with standard baseline configuration.",
        ipAddress: "127.0.0.1",
      },
      {
        userId: staff.id,
        action: "CUSTOMER_VERIFIED",
        details: "Customer Alex Rivera KYC verification documents approved.",
        ipAddress: "192.168.1.45",
      },
      {
        userId: admin.id,
        action: "LOAN_APPROVED",
        details: "Approved loan LOAN-2026-0081 for $24,000.00 to Alex Rivera.",
        ipAddress: "192.168.1.10",
      },
    ],
  });

  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
