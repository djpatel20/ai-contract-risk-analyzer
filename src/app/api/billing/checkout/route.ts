import { NextResponse } from "next/server";
import { requireUserApi } from "@/lib/auth-guards";
import { enforceRateLimit } from "@/lib/rate-limit";
import { createProOrder } from "@/services/billing.service";
import { toErrorResponse } from "@/lib/errors";

export const runtime = "nodejs";

export async function POST() {
  try {
    const user = await requireUserApi();
    await enforceRateLimit(`billing-checkout:${user.id}`, { limit: 10, windowMs: 60 * 60 * 1000 });

    const order = await createProOrder(user.id);
    return NextResponse.json(order);
  } catch (err) {
    return toErrorResponse(err);
  }
}
