import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { PORTFOLIO_DATA } from "@/data/portfolio";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_LENGTHS = {
  name: 120,
  email: 254,
  subject: 180,
  message: 5000,
};

function getValue(value: unknown, maxLength: number): string {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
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

  const gmailUser = process.env.GMAIL_USER;
  const gmailAppPassword = process.env.GMAIL_APP_PASSWORD;
  const recipientEmail =
    process.env.CONTACT_RECIPIENT_EMAIL || PORTFOLIO_DATA.meta.email;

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

      console.log("Contact form submission:", { name, email, subject, message });
      return NextResponse.json({
        ok: true,
        mode: "resend",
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

  if (gmailUser && gmailAppPassword) {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: gmailUser,
        pass: gmailAppPassword,
      },
    });

    try {
      await transporter.sendMail({
        from: gmailUser,
        to: recipientEmail,
        replyTo: email,
        subject: `[Portfolio] ${subject}`,
        text: `New message from ${name} (${email})\n\n${message}`,
      });

      console.log("Contact form submission:", { name, email, subject, message });
      return NextResponse.json({
        ok: true,
        mode: "smtp",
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

  return NextResponse.json(
    { error: "The contact service is not configured yet." },
    { status: 503 }
  );
}
