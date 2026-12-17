import { currency } from '../config/site'

/** 25000 -> "25,000 rwf" */
export function formatRwf(amount: number): string {
  return amount.toLocaleString(currency.locale) + currency.suffix
}
