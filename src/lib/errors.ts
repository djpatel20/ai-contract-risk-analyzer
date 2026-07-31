import { NextResponse } from "next/server";

export class AppError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

export function toErrorResponse(err: unknown): NextResponse {
  if (err instanceof AppError) {
    return NextResponse.json({ error: err.message }, { status: err.status });
  }
  const message = err instanceof Error ? err.message : "Unexpected error.";
  console.error(err);
  return NextResponse.json({ error: message }, { status: 500 });
}
