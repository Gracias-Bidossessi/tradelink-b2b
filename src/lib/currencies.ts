// ISO 4217 currencies - comprehensive list
export interface Currency {
  code: string;
  name: string;
  symbol: string;
}

export const CURRENCIES: Currency[] = [
  { code: 'USD', name: 'Dollar américain', symbol: '$' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'GBP', name: 'Livre sterling', symbol: '£' },
  { code: 'XOF', name: 'Franc CFA (BCEAO)', symbol: 'CFA' },
  { code: 'XAF', name: 'Franc CFA (BEAC)', symbol: 'FCFA' },
  { code: 'NGN', name: 'Naira nigérian', symbol: '₦' },
  { code: 'GHS', name: 'Cedi ghanéen', symbol: '₵' },
  { code: 'KES', name: 'Shilling kényan', symbol: 'KSh' },
  { code: 'ZAR', name: 'Rand sud-africain', symbol: 'R' },
  { code: 'MAD', name: 'Dirham marocain', symbol: 'MAD' },
  { code: 'TND', name: 'Dinar tunisien', symbol: 'DT' },
  { code: 'EGP', name: 'Livre égyptienne', symbol: 'E£' },
  { code: 'CNY', name: 'Yuan chinois', symbol: '¥' },
  { code: 'JPY', name: 'Yen japonais', symbol: '¥' },
  { code: 'INR', name: 'Roupie indienne', symbol: '₹' },
  { code: 'BRL', name: 'Réal brésilien', symbol: 'R$' },
  { code: 'CAD', name: 'Dollar canadien', symbol: 'CA$' },
  { code: 'AUD', name: 'Dollar australien', symbol: 'A$' },
  { code: 'CHF', name: 'Franc suisse', symbol: 'CHF' },
  { code: 'AED', name: 'Dirham des EAU', symbol: 'AED' },
  { code: 'SAR', name: 'Riyal saoudien', symbol: 'SAR' },
  { code: 'TRY', name: 'Livre turque', symbol: '₺' },
  { code: 'RUB', name: 'Rouble russe', symbol: '₽' },
  { code: 'MXN', name: 'Peso mexicain', symbol: 'MX$' },
  { code: 'THB', name: 'Baht thaïlandais', symbol: '฿' },
  { code: 'KRW', name: 'Won sud-coréen', symbol: '₩' },
  { code: 'SGD', name: 'Dollar de Singapour', symbol: 'S$' },
  { code: 'HKD', name: 'Dollar de Hong Kong', symbol: 'HK$' },
  { code: 'NOK', name: 'Couronne norvégienne', symbol: 'kr' },
  { code: 'SEK', name: 'Couronne suédoise', symbol: 'kr' },
  { code: 'DKK', name: 'Couronne danoise', symbol: 'kr' },
  { code: 'PLN', name: 'Zloty polonais', symbol: 'zł' },
  { code: 'CZK', name: 'Couronne tchèque', symbol: 'Kč' },
  { code: 'HUF', name: 'Forint hongrois', symbol: 'Ft' },
  { code: 'ILS', name: 'Shekel israélien', symbol: '₪' },
  { code: 'CLP', name: 'Peso chilien', symbol: 'CL$' },
  { code: 'ARS', name: 'Peso argentin', symbol: 'AR$' },
  { code: 'COP', name: 'Peso colombien', symbol: 'CO$' },
  { code: 'PEN', name: 'Sol péruvien', symbol: 'S/.' },
  { code: 'PKR', name: 'Roupie pakistanaise', symbol: 'Rs' },
  { code: 'BDT', name: 'Taka bangladais', symbol: '৳' },
  { code: 'VND', name: 'Dong vietnamien', symbol: '₫' },
  { code: 'PHP', name: 'Peso philippin', symbol: '₱' },
  { code: 'IDR', name: 'Roupie indonésienne', symbol: 'Rp' },
  { code: 'MYR', name: 'Ringgit malaisien', symbol: 'RM' },
  { code: 'TWD', name: 'Dollar taïwanais', symbol: 'NT$' },
  { code: 'NZD', name: 'Dollar néo-zélandais', symbol: 'NZ$' },
  { code: 'QAR', name: 'Riyal qatarien', symbol: 'QR' },
  { code: 'KWD', name: 'Dinar koweïtien', symbol: 'KD' },
  { code: 'BHD', name: 'Dinar bahreïni', symbol: 'BD' },
  { code: 'OMR', name: 'Rial omanais', symbol: 'OMR' },
  { code: 'JOD', name: 'Dinar jordanien', symbol: 'JD' },
  { code: 'TZS', name: 'Shilling tanzanien', symbol: 'TSh' },
  { code: 'UGX', name: 'Shilling ougandais', symbol: 'USh' },
  { code: 'RWF', name: 'Franc rwandais', symbol: 'RF' },
  { code: 'ETB', name: 'Birr éthiopien', symbol: 'Br' },
  { code: 'GNF', name: 'Franc guinéen', symbol: 'FG' },
  { code: 'AOA', name: 'Kwanza angolais', symbol: 'Kz' },
  { code: 'MZN', name: 'Metical mozambicain', symbol: 'MT' },
  { code: 'CDF', name: 'Franc congolais', symbol: 'FC' },
];

export function getCurrencySymbol(code: string): string {
  return CURRENCIES.find(c => c.code === code)?.symbol || code;
}

export function formatPrice(amount: number, currencyCode: string): string {
  const symbol = getCurrencySymbol(currencyCode);
  return `${symbol} ${amount.toLocaleString()}`;
}

export function formatPriceRange(min: number | null, max: number | null, currencyCode: string): string {
  const symbol = getCurrencySymbol(currencyCode);
  if (min && max) return `${symbol} ${min.toLocaleString()} – ${max.toLocaleString()}`;
  if (min) return `À partir de ${symbol} ${min.toLocaleString()}`;
  if (max) return `Jusqu'à ${symbol} ${max.toLocaleString()}`;
  return '';
}
