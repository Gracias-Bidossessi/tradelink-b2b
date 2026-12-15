export const COMMISSION_RATE = 0.03; // 3%

export function calculateCommission(amountService: number) {
  const commission = Math.round(amountService * COMMISSION_RATE);
  return {
    amountService,
    commission,
    amountTotal: amountService + commission,
  };
}
