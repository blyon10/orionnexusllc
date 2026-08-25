"use server";

import { z } from "zod";
import { auth } from "@/auth";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { prisma } from "@/lib/db";
import { sendContactNotification } from "@/lib/email/templates";
import { headers } from "next/headers";

const contactSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  orderNumber: z.string().max(40).optional(),
  subject: z.string().min(3).max(120),
  message: z.string().min(10).max(4000),
  company_website: z.string().max(0).optional(),
});

export async function submitContact(_prev: unknown, formData: FormData) {
  const headerList = await headers();
  const requestLike = {
    headers: { get: (key: string) => headerList.get(key) },
  } as Request;
  const limited = rateLimit(clientKey(requestLike, "contact"), 5, 10 * 60_000);
  if (!limited.success) {
    return { error: "Please wait a few minutes before sending another message." };
  }

  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    orderNumber: formData.get("orderNumber") || undefined,
    subject: formData.get("subject"),
    message: formData.get("message"),
    company_website: formData.get("company_website") || undefined,
  });
  if (!parsed.success) {
    return { error: "Please complete the form and try again." };
  }
  if (parsed.data.company_website) {
    return { ok: true as const };
  }
  const session = await auth();
  await prisma.contactMessage.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      orderNumber: parsed.data.orderNumber,
      subject: parsed.data.subject,
      message: parsed.data.message,
      userId: session?.user?.id,
    },
  });
  await sendContactNotification(parsed.data);
  return { ok: true as const };
}

const newsletterSchema = z.object({
  email: z.string().email(),
  consent: z.literal("on"),
});

export async function subscribeNewsletter(_prev: unknown, formData: FormData) {
  const headerList = await headers();
  const requestLike = {
    headers: { get: (key: string) => headerList.get(key) },
  } as Request;
  const limited = rateLimit(clientKey(requestLike, "newsletter"), 8, 10 * 60_000);
  if (!limited.success) {
    return { error: "Too many attempts. Please try again later." };
  }
  const parsed = newsletterSchema.safeParse({
    email: formData.get("email"),
    consent: formData.get("consent"),
  });
  if (!parsed.success) {
    return { error: "Enter your email and confirm you want to subscribe." };
  }
  await prisma.newsletterSubscriber.upsert({
    where: { email: parsed.data.email.toLowerCase() },
    update: {},
    create: { email: parsed.data.email.toLowerCase(), source: "footer" },
  });
  return { ok: true as const };
}
