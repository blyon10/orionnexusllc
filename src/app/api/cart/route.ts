import { NextResponse } from "next/server";
import { getCartSnapshot } from "@/app/actions/cart";

export async function GET() {
  const cart = await getCartSnapshot();
  return NextResponse.json(cart);
}
