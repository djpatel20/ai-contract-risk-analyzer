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

if (process.env.NODE_ENV === "production" && !process.env.RESEND_API_KEY) {
  throw new Error("RESEND_API_KEY is required in production.");
}

const transport: MailTransport = process.env.RESEND_API_KEY
  ? resendTransport(process.env.RESEND_API_KEY)
  : consoleTransport;

function appUrl() {
  return process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
}

export async function sendVerificationEmail(args: { to: string; name: string; token: string }) {
  const url = `${appUrl()}/verify-email?token=${args.token}`;
  await transport.send({
    to: args.to,
    subject: "Verify your email",
    text: `Hi ${args.name},\n\nVerify your email: ${url}\n\nThis link expires in 24 hours.`,
    html: `<p>Hi ${args.name},</p><p><a href="${url}">Verify your email</a></p><p>This link expires in 24 hours.</p>`,
  });
}

export async function sendPasswordResetEmail(args: { to: string; name: string; token: string }) {
  const url = `${appUrl()}/reset-password?token=${args.token}`;
  await transport.send({
    to: args.to,
    subject: "Reset your password",
    text: `Hi ${args.name},\n\nReset your password: ${url}\n\nThis link expires in 1 hour. If you didn't request this, ignore this email.`,
    html: `<p>Hi ${args.name},</p><p><a href="${url}">Reset your password</a></p><p>This link expires in 1 hour. If you didn't request this, ignore this email.</p>`,
  });
}
