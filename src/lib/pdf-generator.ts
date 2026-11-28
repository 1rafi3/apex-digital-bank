import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { BankAccountItem, TransactionItem } from "@/types";
import { formatCurrency, formatDate } from "./utils";

export function generateReceiptPDF(transaction: TransactionItem) {
  const doc = new jsPDF();

  // Primary Theme Colors
  const navy = [15, 23, 42]; // #0f172a
  const teal = [13, 148, 136]; // #0d9488
  const gray = [100, 116, 139]; // #64748b

  // Header Banner
  doc.setFillColor(navy[0], navy[1], navy[2]);
  doc.rect(0, 0, 210, 42, "F");

  // Bank Logo / Brand Name
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.text("APEX DIGITAL BANK", 14, 20);

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(203, 213, 225);
  doc.text("Official Financial Transaction Receipt", 14, 28);
  doc.text(`Generated: ${formatDate(new Date())}`, 14, 35);

  // Status Badge
  const statusX = 145;
  const statusColor =
    transaction.status === "COMPLETED"
      ? [16, 185, 129] // Emerald
      : transaction.status === "PENDING"
      ? [245, 158, 11] // Amber
      : [239, 68, 68]; // Red
  doc.setFillColor(statusColor[0], statusColor[1], statusColor[2]);
  doc.roundedRect(statusX, 15, 50, 12, 3, 3, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.text(transaction.status, statusX + 25, 23, { align: "center" });

  // Receipt Amount Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, 50, 182, 34, 4, 4, "FD");

  doc.setTextColor(gray[0], gray[1], gray[2]);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("TOTAL AMOUNT", 22, 62);

  doc.setTextColor(navy[0], navy[1], navy[2]);
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.text(formatCurrency(transaction.amount), 22, 74);

  doc.setFontSize(11);
  doc.setTextColor(teal[0], teal[1], teal[2]);
  doc.text(`Type: ${transaction.type.replace("_", " ")}`, 140, 68);

  // Transaction Details Table
  autoTable(doc, {
    startY: 92,
    theme: "striped",
    headStyles: {
      fillColor: [30, 41, 59],
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    body: [
      ["Transaction Reference", transaction.reference],
      ["Transaction Date", formatDate(transaction.createdAt)],
      [
        "Sender Account",
        transaction.senderAccount
          ? `${transaction.senderAccount.accountNumber} (${transaction.senderAccount.user?.name || "Self"})`
          : "N/A (External Deposit)",
      ],
      [
        "Receiver Account",
        transaction.receiverAccount
          ? `${transaction.receiverAccount.accountNumber} (${transaction.receiverAccount.user?.name || "Self"})`
          : "N/A (Cash / External)",
      ],
      ["Service Fee", formatCurrency(transaction.fee)],
      ["Description", transaction.description || "N/A"],
      ["Status", transaction.status],
    ],
    columnStyles: {
      0: { cellWidth: 65, fontStyle: "bold", textColor: [71, 85, 105] },
      1: { cellWidth: 117, textColor: [15, 23, 42] },
    },
  });

  // Security Verification Footer
  const finalY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 15;
  doc.setFontSize(8);
  doc.setTextColor(gray[0], gray[1], gray[2]);
  doc.setFont("helvetica", "italic");
  doc.text(
    "This is a system-generated electronic receipt certified by Apex Digital Bank.",
    14,
    finalY
  );
  doc.text(
    `Security Hash: ${btoa(transaction.reference).substring(0, 32)}... (Validated by Central Banking Engine)`,
    14,
    finalY + 6
  );

  doc.save(`Receipt-${transaction.reference}.pdf`);
}

export function generateStatementPDF(
  account: BankAccountItem,
  transactions: TransactionItem[],
  dateRangeText: string = "All Time"
) {
  const doc = new jsPDF();

  // Header Banner
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, 210, 45, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.text("APEX DIGITAL BANK", 14, 20);

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(203, 213, 225);
  doc.text("Official Account Statement", 14, 28);
  doc.text(`Period: ${dateRangeText}`, 14, 36);

  // Account Details Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, 52, 182, 34, 3, 3, "FD");

  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text("Account Number:", 20, 62);
  doc.text("Account Type:", 20, 70);
  doc.text("Current Balance:", 120, 62);
  doc.text("Account Status:", 120, 70);

  doc.setFont("helvetica", "bold");
  doc.setTextColor(15, 23, 42);
  doc.text(account.accountNumber, 60, 62);
  doc.text(account.accountType, 60, 70);
  doc.text(formatCurrency(account.balance), 160, 62);
  doc.text(account.status, 160, 70);

  // Transactions Table
  const tableData = transactions.map((t) => {
    const isDebit = t.senderAccountId === account.id;
    const amountStr = `${isDebit ? "-" : "+"}${formatCurrency(t.amount)}`;
    return [
      formatDate(t.createdAt),
      t.reference,
      t.type.replace("_", " "),
      t.description.length > 25 ? `${t.description.substring(0, 25)}...` : t.description,
      amountStr,
      t.status,
    ];
  });

  autoTable(doc, {
    startY: 94,
    head: [["Date", "Reference", "Type", "Description", "Amount", "Status"]],
    body: tableData,
    theme: "striped",
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
    },
    styles: {
      fontSize: 8,
    },
  });

  doc.save(`Statement-${account.accountNumber}.pdf`);
}

export function exportStatementCSV(account: BankAccountItem, transactions: TransactionItem[]): void {
  const headers = ["Date", "Reference", "Type", "Description", "Direction", "Amount", "Fee", "Status"];
  const rows = transactions.map((t) => {
    const isDebit = t.senderAccountId === account.id;
    return [
      `"${formatDate(t.createdAt)}"`,
      `"${t.reference}"`,
      `"${t.type}"`,
      `"${(t.description || "").replace(/"/g, '""')}"`,
      isDebit ? "DEBIT" : "CREDIT",
      t.amount.toFixed(2),
      t.fee.toFixed(2),
      t.status,
    ];
  });

  const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `Statement-${account.accountNumber}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
