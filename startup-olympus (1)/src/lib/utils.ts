import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function parseDate(dateStr: string | number | Date | null | undefined): Date {
  if (!dateStr) return new Date();
  if (dateStr instanceof Date) return dateStr;
  
  let date = new Date(dateStr);
  if (isNaN(date.getTime()) && typeof dateStr === 'string') {
    // Try parsing PostgreSQL timestamp string (replace space with T and append Z)
    date = new Date(dateStr.replace(' ', 'T') + 'Z');
  }
  
  if (isNaN(date.getTime())) {
    return new Date(); // Fallback to current date to prevent crashes
  }
  return date;
}
