import prisma from "./prisma";

export interface FraudCheckResult {
  isSuspicious: boolean;
  reasons: string[];
}

export async function checkSuspiciousTransaction(
  senderAccountId: string,
  amount: number,
  maxSingleTransaction: number,
  dailyTransferLimit: number
): Promise<FraudCheckResult> {
  const reasons: string[] = [];

  // Rule 1: High Single Transfer (Near or at single transaction limit >= 85%)
  if (amount >= maxSingleTransaction * 0.85) {
    reasons.push(
      `High-volume transfer: $${amount.toFixed(2)} is within 85% of max single transaction limit ($${maxSingleTransaction.toFixed(2)})`
    );
  }

  // Rule 2: Velocity Check - multiple transfers within last 15 minutes
  const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);
  const recentTransfersCount = await prisma.transaction.count({
    where: {
      senderAccountId,
      createdAt: { gte: fifteenMinutesAgo },
    },
  });

  if (recentTransfersCount >= 3) {
    reasons.push(`High transfer velocity: ${recentTransfersCount + 1} transfers initiated within 15 minutes`);
  }

  // Rule 3: 24-Hour Cumulative Volume nearing daily limit
  const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const dailyTransactions = await prisma.transaction.findMany({
    where: {
      senderAccountId,
      type: "TRANSFER",
      status: "COMPLETED",
      createdAt: { gte: twentyFourHoursAgo },
    },
    select: { amount: true },
  });

  const dailyTotal = dailyTransactions.reduce((acc, t) => acc + t.amount, 0) + amount;
  if (dailyTotal >= dailyTransferLimit * 0.9) {
    reasons.push(
      `Daily limit threshold alert: $${dailyTotal.toFixed(2)} reaches 90% of daily limit ($${dailyTransferLimit.toFixed(2)})`
    );
  }

  return {
    isSuspicious: reasons.length > 0,
    reasons,
  };
}
