import { customAlphabet } from "nanoid";

const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const nanoid = customAlphabet(alphabet, 8);

export function createOrderNumber(now = new Date()): string {
  const year = now.getUTCFullYear().toString().slice(-2);
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  return `ON${year}${month}-${nanoid()}`;
}

export function isOrderNumber(value: string): boolean {
  return /^ON\d{4}-[A-Z0-9]{8}$/.test(value);
}
