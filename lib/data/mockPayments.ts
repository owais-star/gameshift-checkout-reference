// Mock payment storage - in production, use a database

export interface PaymentRecord {
  id: string;
  userId: string;
  gameshiftPaymentId: string;
  itemId: string;
  status: 'PENDING' | 'INITIATED' | 'COMPLETED' | 'FAILED';
  checkoutUrl: string;
  currencyId: string;
  paymentMethod: 'crypto' | 'card';
  isAutoMinted: boolean;
}

const payments: Record<string, PaymentRecord> = {};

export function createPaymentRecord(payment: Omit<PaymentRecord, 'id'>): PaymentRecord {
  const id = `payment-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  const record: PaymentRecord = { ...payment, id };
  payments[id] = record;
  return record;
}

export function getPaymentByGameshiftId(gameshiftPaymentId: string): PaymentRecord | undefined {
  return Object.values(payments).find(p => p.gameshiftPaymentId === gameshiftPaymentId);
}

export function getPaymentByUserId(userId: string): PaymentRecord | undefined {
  // Get the most recent payment for the user
  const userPayments = Object.values(payments)
    .filter(p => p.userId === userId)
    .sort((a, b) => b.id.localeCompare(a.id));
  return userPayments[0];
}

export function updatePaymentStatus(paymentId: string, status: PaymentRecord['status']): void {
  const payment = Object.values(payments).find(p => p.id === paymentId);
  if (payment) {
    payment.status = status;
  }
}

export function updatePaymentStatusByGameshiftId(
  gameshiftPaymentId: string,
  status: PaymentRecord['status']
): void {
  const payment = getPaymentByGameshiftId(gameshiftPaymentId);
  if (payment) {
    payment.status = status;
  }
}

