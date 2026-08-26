export type EmailMessage = {
  to: string;
  subject: string;
  text: string;
  html?: string;
};

export type EmailProvider = {
  send: (message: EmailMessage) => Promise<void>;
};

export function createConsoleEmailProvider(): EmailProvider {
  return {
    async send(message) {
      console.info("[email:dev]", {
        to: message.to,
        subject: message.subject,
        text: message.text,
      });
    },
  };
}

function getFromAddress(): string {
  return process.env.EMAIL_FROM ?? "PASTA STACK <seller.pastastack.usa@outlook.com>";
}

let cached: EmailProvider | null = null;

export function getEmailProvider(): EmailProvider {
  if (cached) return cached;
  const key = process.env.RESEND_API_KEY;
  if (key) {
    cached = {
      async send(message) {
        const response = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${key}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: getFromAddress(),
            to: [message.to],
            subject: message.subject,
            text: message.text,
            html: message.html ?? undefined,
          }),
        });
        if (!response.ok) {
          const body = await response.text();
          throw new Error(`Email provider failed: ${response.status} ${body}`);
        }
      },
    };
    return cached;
  }
  cached = createConsoleEmailProvider();
  return cached;
}

export async function sendEmail(message: EmailMessage): Promise<void> {
  await getEmailProvider().send(message);
}
