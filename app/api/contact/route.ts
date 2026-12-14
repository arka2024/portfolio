import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { promises as fs } from "node:fs";
import path from "node:path";
import { PORTFOLIO_DATA } from "@/data/portfolio";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_LENGTHS = {
  name: 120,
  email: 254,
  subject: 180,
  message: 5000,
};

interface ContactDispatchRecord {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  deliveryMode: "resend" | "smtp" | "local";
}

function getValue(value: unknown, maxLength: number): string {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

async function saveDispatchRecord(record: ContactDispatchRecord): Promise<boolean> {
  try {
    const filePath = path.join(process.cwd(), "data", "dispatches.json");
    let existing: ContactDispatchRecord[] = [];
    try {
      const raw = await fs.readFile(filePath, "utf8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        existing = parsed;
      }
    } catch {
      existing = [];
    }
    existing.unshift(record);
    await fs.writeFile(filePath, JSON.stringify(existing.slice(0, 200), null, 2), "utf8");
    return true;
  } catch (err) {
    console.warn("Unable to write local dispatch log:", err);
    return false;
  }
}

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  if (!payload || typeof payload !== "object") {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const body = payload as Record<string, unknown>;
  const name = getValue(body.name, MAX_LENGTHS.name);
  const email = getValue(body.email, MAX_LENGTHS.email);
  const subject = getValue(body.subject, MAX_LENGTHS.subject);
  const message = getValue(body.message, MAX_LENGTHS.message);

  if (!name || !email || !subject || !message || !EMAIL_PATTERN.test(email)) {
    return NextResponse.json(
      { error: "Please provide a valid name, email, subject, and message." },
      { status: 400 }
    );
  }

  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = Number(process.env.SMTP_PORT || "587");
  const smtpUser = process.env.SMTP_USER;
  const smtpPassword = process.env.SMTP_PASSWORD;
  const recipientEmail =
    process.env.CONTACT_RECIPIENT_EMAIL || PORTFOLIO_DATA.meta.email;

  const dispatchId = `DSP-${Date.now().toString(36).toUpperCase()}`;
  const mailtoUrl = `mailto:${encodeURIComponent(
    recipientEmail
  )}?subject=${encodeURIComponent(`[Portfolio] ${subject}`)}&body=${encodeURIComponent(
    `From: ${name} (${email})\n\n${message}`
  )}`;

  const resendApiKey = process.env.RESEND_API_KEY;
  if (resendApiKey) {
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev",
          to: [recipientEmail],
          reply_to: email,
          subject: `[Portfolio] ${subject}`,
          text: `New message from ${name} (${email})\n\n${message}`,
        }),
      });

      if (!response.ok) {
        console.error("Resend contact delivery failed with status:", response.status);
        return NextResponse.json(
          { error: "The message could not be sent. Please try again later." },
          { status: 502 }
        );
      }

      await saveDispatchRecord({
        id: dispatchId,
        createdAt: new Date().toISOString(),
        name,
        email,
        subject,
        message,
        deliveryMode: "resend",
      });

      return NextResponse.json({
        ok: true,
        mode: "resend",
        dispatchId,
        message: "Email delivered directly!",
      });
    } catch (error) {
      console.error("Resend contact delivery failed:", error);
      return NextResponse.json(
        { error: "The message could not be sent. Please try again later." },
        { status: 502 }
      );
    }
  }

  // If full SMTP credentials are configured, send email directly via Nodemailer
  if (smtpHost && smtpUser && smtpPassword) {
    if (!Number.isInteger(smtpPort) || smtpPort < 1 || smtpPort > 65535) {
      return NextResponse.json(
        { error: "The SMTP service has an invalid port configuration." },
        { status: 500 }
      );
    }

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPassword,
      },
    });

    try {
      await transporter.sendMail({
        from: smtpUser,
        to: recipientEmail,
        replyTo: email,
        subject: `[Portfolio] ${subject}`,
        text: `New message from ${name} (${email})\n\n${message}`,
      });

      await saveDispatchRecord({
        id: dispatchId,
        createdAt: new Date().toISOString(),
        name,
        email,
        subject,
        message,
        deliveryMode: "smtp",
      });

      return NextResponse.json({
        ok: true,
        mode: "smtp",
        dispatchId,
        message: "Email delivered directly!",
      });
    } catch (error) {
      console.error("SMTP contact delivery failed:", error);
      return NextResponse.json(
        { error: "The message could not be sent via SMTP. Please try again later." },
        { status: 502 }
      );
    }
  }

  // Otherwise store the verified dispatch in the server-side local inbox
  const saved = await saveDispatchRecord({
    id: dispatchId,
    createdAt: new Date().toISOString(),
    name,
    email,
    subject,
    message,
    deliveryMode: "local",
  });

  if (!saved) {
    return NextResponse.json(
      { error: "Unable to record dispatch locally. Please email directly." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    mode: "local",
    dispatchId,
    mailtoUrl,
    message: `Dispatch saved (${dispatchId})!`,
  });
}
