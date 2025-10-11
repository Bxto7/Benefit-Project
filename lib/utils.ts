import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
export const toNullable = (value: any) => 
  (value === "" || value === undefined || value === null) ? null : value;
