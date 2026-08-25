import { siteConfig } from "@/config/site";
import { formatMoney } from "@/lib/commerce/money";
import { sendEmail } from "./provider";

type OrderEmailItem = {
  name: string;
  quantity: number;
  totalCents: number;
};

type OrderEmailPayload = {
  email: string;
  orderNumber: string;
  items: OrderEmailItem[];
  totalCents: number;
  currency: string;
};

function itemsList(items: OrderEmailItem[]): string {
  return items
    .map((item) => `${item.quantity} × ${item.name}`)
    .join("\n");
}

export async function sendOrderConfirmation(payload: OrderEmailPayload) {
  await sendEmail({
    to: payload.email,
    subject: `${siteConfig.name} order ${payload.orderNumber}`,
    text: [
      `Thank you for your order ${payload.orderNumber}.`,
      "",
      itemsList(payload.items),
      "",
      `Total: ${formatMoney(payload.totalCents, payload.currency)}`,
      "",
      "We will send another message when your order ships.",
    ].join("\n"),
  });
}

export async function sendAdminNewOrder(payload: OrderEmailPayload) {
  await sendEmail({
    to: siteConfig.email,
    subject: `New order ${payload.orderNumber}`,
    text: [
      `A new paid order was received.`,
      `Order: ${payload.orderNumber}`,
      `Customer: ${payload.email}`,
      `Total: ${formatMoney(payload.totalCents, payload.currency)}`,
      "",
      itemsList(payload.items),
    ].join("\n"),
  });
}

export async function sendShipmentNotice(payload: {
  email: string;
  orderNumber: string;
}) {
  await sendEmail({
    to: payload.email,
    subject: `${siteConfig.name} order ${payload.orderNumber} has shipped`,
    text: `Order ${payload.orderNumber} is on its way. Tracking details will be provided by the fulfillment team when available.`,
  });
}

export async function sendRefundNotice(payload: {
  email: string;
  orderNumber: string;
}) {
  await sendEmail({
    to: payload.email,
    subject: `${siteConfig.name} refund for order ${payload.orderNumber}`,
    text: `A refund has been processed for order ${payload.orderNumber}. It may take several business days to appear on the original payment method.`,
  });
}

export async function sendPasswordResetEmail(payload: {
  email: string;
  url: string;
}) {
  await sendEmail({
    to: payload.email,
    subject: `Reset your ${siteConfig.name} password`,
    text: `Reset your password using this link. It expires in 1 hour.\n\n${payload.url}\n\nIf you did not request this, you can ignore this message.`,
  });
}

export async function sendEmailVerification(payload: {
  email: string;
  url: string;
}) {
  await sendEmail({
    to: payload.email,
    subject: `Verify your ${siteConfig.name} email`,
    text: `Confirm your email address:\n\n${payload.url}`,
  });
}

export async function sendContactNotification(payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
}) {
  await sendEmail({
    to: siteConfig.email,
    subject: `Contact form: ${payload.subject}`,
    text: `${payload.name} <${payload.email}>\n\n${payload.message}`,
  });
}

export async function sendLowInventoryAlert(payload: {
  sku: string;
  name: string;
  available: number;
}) {
  await sendEmail({
    to: siteConfig.email,
    subject: `Low inventory: ${payload.sku}`,
    text: `${payload.name} (${payload.sku}) has ${payload.available} units remaining.`,
  });
}
