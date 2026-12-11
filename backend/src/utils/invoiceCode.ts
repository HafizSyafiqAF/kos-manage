import { Prisma, PrismaClient } from '@prisma/client';

/**
 * Generates a collision-resistant sequential invoice code for a given YYYYMM prefix
 * by finding the highest existing sequence number for that month prefix.
 */
export async function generateUniqueInvoiceCode(
  db: PrismaClient | Prisma.TransactionClient,
  yearMonth: string
): Promise<string> {
  const prefix = `INV-${yearMonth}-`;
  const existing = await db.invoice.findMany({
    where: {
      invoiceCode: { startsWith: prefix },
    },
    select: { invoiceCode: true },
  });

  let maxSeq = 0;
  for (const row of existing) {
    const suffix = row.invoiceCode.slice(prefix.length);
    const num = parseInt(suffix, 10);
    if (Number.isFinite(num) && num > maxSeq) {
      maxSeq = num;
    }
  }

  let nextSeq = maxSeq + 1;
  let candidate = `${prefix}${String(nextSeq).padStart(4, '0')}`;
  while (
    await db.invoice.findUnique({
      where: { invoiceCode: candidate },
      select: { id: true },
    })
  ) {
    nextSeq++;
    candidate = `${prefix}${String(nextSeq).padStart(4, '0')}`;
  }

  return candidate;
}
