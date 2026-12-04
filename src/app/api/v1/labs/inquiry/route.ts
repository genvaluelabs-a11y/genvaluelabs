import { sendContactFormEmail } from "@/lib/contact-email";
import { LABS } from "@/lib/constants";
import {
  buildLabsTeamNotificationEmail,
  buildLabsWaitlistConfirmationEmail,
} from "@/lib/labs-email-templates";
import { labsInquirySchema } from "@/lib/labs-inquiry-schema";
import { checkRateLimit, extractClientIp } from "@/lib/rate-limit";
import { NextResponse } from "next/server";

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_PER_IP = 5;
const MAX_PER_EMAIL = 3;

export async function POST(request: Request) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const parsed = labsInquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", issues: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const data = parsed.data;

    // Silently drop bot submissions that fill the hidden honeypot field
    if (data.website && data.website.trim().length > 0) {
      return NextResponse.json({ ok: true, waitlistSent: true });
    }

    // Per-IP and per-email rate limiting to protect Brevo daily quota
    const clientIp = extractClientIp(request);
    const ipLimit = checkRateLimit(`labs-ip:${clientIp}`, MAX_PER_IP, WINDOW_MS);
    if (!ipLimit.allowed) {
      return NextResponse.json(
        {
          error: `Too many requests. Please wait a few minutes or email us directly at ${LABS.email}.`,
        },
        {
          status: 429,
          headers: { "Retry-After": String(ipLimit.retryAfterSeconds) },
        },
      );
    }

    const normalizedEmail = data.email.trim().toLowerCase();
    const emailLimit = checkRateLimit(`labs-email:${normalizedEmail}`, MAX_PER_EMAIL, WINDOW_MS);
    if (!emailLimit.allowed) {
      return NextResponse.json(
        {
          error: `You've already submitted multiple requests recently. Please check your inbox or email ${LABS.email}.`,
        },
        {
          status: 429,
          headers: { "Retry-After": String(emailLimit.retryAfterSeconds) },
        },
      );
    }

    const teamInbox = process.env.BREVO_TEAM_EMAIL?.trim() || LABS.email;

    const teamMail = buildLabsTeamNotificationEmail(data);
    const waitlistMail = buildLabsWaitlistConfirmationEmail(data);

    // 1. Send notification to GenValue Labs inbox (genvaluelabs@gmail.com)
    const teamResult = await sendContactFormEmail({
      to: [{ email: teamInbox, name: LABS.name }],
      replyTo: { email: data.email, name: data.fullName },
      subject: teamMail.subject,
      htmlContent: teamMail.html,
      textContent: teamMail.text,
    });

    if (!teamResult.ok) {
      console.error("[api/v1/labs/inquiry] team email failed:", teamResult);
      return NextResponse.json(
        {
          error: "Could not send your request right now.",
          hint: `Email us directly at ${LABS.email}.`,
        },
        { status: teamResult.status ?? 502 },
      );
    }

    // 2. Send waitlist confirmation email to the requester
    const waitlistResult = await sendContactFormEmail({
      to: [{ email: data.email, name: data.fullName }],
      replyTo: { email: LABS.email, name: LABS.name },
      subject: waitlistMail.subject,
      htmlContent: waitlistMail.html,
      textContent: waitlistMail.text,
    });

    if (!waitlistResult.ok) {
      console.error("[api/v1/labs/inquiry] waitlist confirmation failed:", waitlistResult);
    }

    return NextResponse.json({
      ok: true,
      waitlistSent: waitlistResult.ok,
    });
  } catch (err) {
    console.error("[api/v1/labs/inquiry]", err);
    return NextResponse.json({ error: "Unexpected server error" }, { status: 500 });
  }
}
