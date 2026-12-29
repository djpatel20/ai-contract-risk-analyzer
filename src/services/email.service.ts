interface MailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
}

interface MailTransport {
  send(msg: MailMessage): Promise<void>;
}

const consoleTransport: MailTransport = {
  async send({ to, subject, text }) {
    console.log(`\n─── EMAIL (dev) ───\nTo: ${to}\nSubject: ${subject}\n${text}\n───────────────────\n`);
  },
};

function resendTransport(apiKey: string): MailTransport {
  return {
    async send({ to, subject, html, text }) {
      const { Resend } = await import("resend");
      const resend = new Resend(apiKey);
      await resend.emails.send({
        from: process.env.RESEND_FROM ?? "onboarding@resend.dev",
        to,
        subject,
        html,
        text,
      });
    },
  };
}

function getTransport(): MailTransport {
  if (process.env.RESEND_API_KEY) {
    return resendTransport(process.env.RESEND_API_KEY);
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("RESEND_API_KEY is required in production.");
  }
  return consoleTransport;
}

function appUrl() {
  return process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderEmailLayout(args: {
  preheader: string;
  heading: string;
  greeting: string;
  body: string;
  ctaLabel: string;
  ctaUrl: string;
  expiryNote: string;
  footerNote: string;
}): string {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(args.heading)}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#18181b;">
    <span style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(args.preheader)}</span>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:40px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;background-color:#ffffff;border:1px solid #e4e4e7;border-radius:12px;overflow:hidden;">
            <tr>
              <td style="padding:24px 32px;border-bottom:1px solid #f4f4f5;background-color:#fafafa;">
                <span style="font-size:15px;font-weight:600;letter-spacing:-0.01em;color:#18181b;">Contract Risk Analyzer</span>
              </td>
            </tr>
            <tr>
              <td style="padding:32px;">
                <h1 style="margin:0 0 12px;font-size:20px;font-weight:600;letter-spacing:-0.02em;color:#18181b;">${escapeHtml(args.heading)}</h1>
                <p style="margin:0 0 12px;font-size:15px;line-height:1.6;color:#3f3f46;">${escapeHtml(args.greeting)}</p>
                <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#3f3f46;">${escapeHtml(args.body)}</p>
                <table role="presentation" cellspacing="0" cellpadding="0" style="margin:0 0 24px;">
                  <tr>
                    <td style="border-radius:8px;background-color:#18181b;">
                      <a href="${args.ctaUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:12px 24px;font-size:14px;font-weight:600;color:#ffffff;text-decoration:none;">${escapeHtml(args.ctaLabel)}</a>
                    </td>
                  </tr>
                </table>
                <p style="margin:0 0 8px;font-size:13px;line-height:1.5;color:#71717a;">${escapeHtml(args.expiryNote)}</p>
                <p style="margin:0 0 16px;font-size:13px;line-height:1.5;color:#71717a;">If the button doesn&apos;t work, copy and paste this link into your browser:</p>
                <p style="margin:0;padding:10px 12px;background-color:#f4f4f5;border-radius:6px;font-size:12px;line-height:1.5;word-break:break-all;color:#3f3f46;">${escapeHtml(args.ctaUrl)}</p>
              </td>
            </tr>
            <tr>
              <td style="padding:20px 32px;border-top:1px solid #f4f4f5;background-color:#fafafa;">
                <p style="margin:0;font-size:12px;line-height:1.5;color:#71717a;">${escapeHtml(args.footerNote)}</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export async function sendVerificationEmail(args: { to: string; name: string; token: string }) {
  const url = `${appUrl()}/verify-email?token=${args.token}`;
  await getTransport().send({
    to: args.to,
    subject: "Verify your email — Contract Risk Analyzer",
    text: `Hi ${args.name},\n\nVerify your email by opening the link below:\n\n${url}\n\nThis link expires in 24 hours. If you didn't create an account, you can safely ignore this email.`,
    html: renderEmailLayout({
      preheader: "Confirm your email address to activate your Contract Risk Analyzer account.",
      heading: "Verify your email address",
      greeting: `Hi ${args.name},`,
      body: "Thanks for signing up for Contract Risk Analyzer. Confirm your email address below to activate your account and start analyzing contracts.",
      ctaLabel: "Verify email address",
      ctaUrl: url,
      expiryNote: "This verification link expires in 24 hours.",
      footerNote: "If you didn't create an account, you can safely ignore this email.",
    }),
  });
}

export async function sendPasswordResetEmail(args: { to: string; name: string; token: string }) {
  const url = `${appUrl()}/reset-password?token=${args.token}`;
  await getTransport().send({
    to: args.to,
    subject: "Reset your password — Contract Risk Analyzer",
    text: `Hi ${args.name},\n\nReset your password by opening the link below:\n\n${url}\n\nThis link expires in 1 hour. If you didn't request this, you can safely ignore this email.`,
    html: renderEmailLayout({
      preheader: "Use this link to reset your Contract Risk Analyzer password.",
      heading: "Reset your password",
      greeting: `Hi ${args.name},`,
      body: "We received a request to reset the password for your Contract Risk Analyzer account. Click the button below to choose a new password.",
      ctaLabel: "Reset password",
      ctaUrl: url,
      expiryNote: "This password reset link expires in 1 hour.",
      footerNote: "If you didn't request a password reset, you can safely ignore this email.",
    }),
  });
}
