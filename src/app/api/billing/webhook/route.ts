import { NextResponse } from "next/server";
import {
  markPaymentCaptured,
  markPaymentFailed,
  verifyRazorpayWebhookSignature,
} from "@/services/billing.service";
import { toErrorResponse, AppError } from "@/lib/errors";

export const runtime = "nodejs";

interface RazorpayWebhookPayload {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
      };
    };
  };
}

export async function POST(req: Request) {
  try {
    const signature = req.headers.get("x-razorpay-signature") ?? "";
    const rawBody = await req.text();

    if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
      throw new AppError("Invalid webhook signature.", 401);
    }

    const body = JSON.parse(rawBody) as RazorpayWebhookPayload;
    const payment = body.payload?.payment?.entity;

    if (body.event === "payment.captured" && payment?.order_id && payment.id) {
      await markPaymentCaptured({
        razorpayOrderId: payment.order_id,
        razorpayPaymentId: payment.id,
      });
    } else if (body.event === "payment.failed" && payment?.order_id) {
      await markPaymentFailed(payment.order_id);
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    return toErrorResponse(err);
  }
}
