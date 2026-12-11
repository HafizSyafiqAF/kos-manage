export interface BankAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  accountNumberRaw: string;
  accountHolder: string;
}

export const PROPERTY_CONFIG = {
  brandName: 'KosManage',
  managerName: 'Ibu Hj. Hendrawan',
  managerRole: 'Pengelola Kos',
  whatsappNumber: '6281234567890',
  serviceHours: '08:00 – 21:00 WIB',
  bankAccounts: [
    {
      id: 'bca',
      bankName: 'Bank Central Asia (BCA)',
      accountNumber: '8730-1928-33',
      accountNumberRaw: '8730192833',
      accountHolder: 'Ibu Hj. Hendrawan',
    },
    {
      id: 'mandiri',
      bankName: 'Bank Mandiri',
      accountNumber: '137-00-9821-445',
      accountNumberRaw: '137009821445',
      accountHolder: 'Ibu Hj. Hendrawan',
    },
  ] as BankAccount[],
} as const;

export function buildWhatsAppUrl(message?: string): string {
  const base = `https://wa.me/${PROPERTY_CONFIG.whatsappNumber}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}
