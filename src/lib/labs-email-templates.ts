import { escapeHtml } from "@/lib/html-escape";
import { LABS, SITE } from "@/lib/constants";
import type { LabsInquiryValues } from "@/lib/labs-inquiry-schema";

const TYPE_META: Record<
  string,
  {
    readonly label: string;
    readonly trackCopy: string;
    readonly accent: string;
    readonly pillBg: string;
    readonly pillBorder: string;
  }
> = {
  bootcamp: {
    label: "Team Bootcamp",
    trackCopy:
      "Intensive workshops for product, ops, and engineering teams tailored to your workflows and governance.",
    accent: "#C85A28",
    pillBg: "#FFF3EC",
    pillBorder: "#F5C6AE",
  },
  demo: {
    label: "Live Product Demo",
    trackCopy:
      "Walk through working agent architectures, evaluation pipelines, and custom deployment options.",
    accent: "#12266E",
    pillBg: "#EEF2FF",
    pillBorder: "#C7D2FE",
  },
};

function wrapEmailShell(params: {
  preheader: string;
  badgeText: string;
  badgeColor: string;
  badgeBg: string;
  badgeBorder: string;
  bodyHtml: string;
}): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light dark" />
  <meta name="supported-color-schemes" content="light dark" />
  <title>${escapeHtml(LABS.name)}</title>
  <style>
    @media (prefers-color-scheme: dark) {
      .gv-body { background-color: #09090D !important; color: #F5F2EE !important; }
      .gv-card { background-color: #111118 !important; border-color: #272533 !important; }
      .gv-header { border-bottom-color: #22202C !important; }
      .gv-footer { background-color: #0C0C12 !important; border-top-color: #22202C !important; }
      .gv-surface { background-color: #181722 !important; border-color: #2A2838 !important; }
      .gv-ink { color: #FFF5EB !important; }
      .gv-muted { color: #C9BEB8 !important; }
      .gv-cta { background-color: #FFF5EB !important; color: #14121B !important; }
    }
  </style>
</head>
<body class="gv-body" style="margin:0;padding:0;background-color:#F4F1EC;color:#14121B;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(params.preheader)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="gv-body" style="background-color:#F4F1EC;padding:32px 14px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="gv-card" style="max-width:600px;background-color:#FFFFFF;border:1px solid #E4DFD7;border-radius:16px;overflow:hidden;">
          <!-- Top Brand Gradient Accent Bar -->
          <tr>
            <td style="height:4px;background:linear-gradient(90deg,#12266E 0%,#F29A6B 55%,#10B981 100%);font-size:0;line-height:0;">&nbsp;</td>
          </tr>

          <!-- Clean Text-Only Header (No Broken Image) -->
          <tr>
            <td class="gv-header" style="padding:20px 24px 16px 24px;border-bottom:1px solid #ECE8E1;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="left" style="vertical-align:middle;">
                    <span class="gv-ink" style="font-size:18px;font-weight:700;letter-spacing:-0.02em;color:#14121B;">GenValue <span style="font-weight:500;color:#C85A28;">Labs</span></span>
                  </td>
                  <td align="right" style="vertical-align:middle;">
                    <span style="display:inline-block;padding:4px 10px;border-radius:999px;background-color:${params.badgeBg};border:1px solid ${params.badgeBorder};font-family:'SF Mono',Monaco,Menlo,Consolas,monospace;font-size:10px;font-weight:700;letter-spacing:0.1em;color:${params.badgeColor};text-transform:uppercase;">
                      ● ${escapeHtml(params.badgeText)}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding:26px 24px;">
              ${params.bodyHtml}
            </td>
          </tr>

          <!-- Footer Matching Landing Page -->
          <tr>
            <td class="gv-footer" style="padding:18px 24px 22px 24px;background-color:#FAF8F5;border-top:1px solid #ECE8E1;">
              <p class="gv-muted" style="margin:0 0 10px 0;font-family:'SF Mono',Monaco,Menlo,Consolas,monospace;font-size:10px;line-height:1.6;color:#4B4554;">
                <span style="color:#C85A28;font-weight:700;">✦</span> 4–6 Week Production Deployment &nbsp;&nbsp;
                <span style="color:#C85A28;font-weight:700;">✦</span> Zero Data Retention Privacy &nbsp;&nbsp;
                <span style="color:#C85A28;font-weight:700;">✦</span> 100% Repositories Owned
              </p>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td class="gv-muted" style="font-family:'SF Mono',Monaco,Menlo,Consolas,monospace;font-size:11px;line-height:1.6;color:#5A5362;">
                    <strong class="gv-ink" style="color:#14121B;">${escapeHtml(LABS.name)}</strong> · ${escapeHtml(LABS.location)}<br />
                    <a href="mailto:${escapeHtml(LABS.email)}" style="color:#C85A28;text-decoration:none;font-weight:600;">${escapeHtml(LABS.email)}</a>
                  </td>
                  <td align="right" class="gv-muted" style="vertical-align:bottom;font-family:'SF Mono',Monaco,Menlo,Consolas,monospace;font-size:10px;color:#6E6675;">
                    ${escapeHtml(LABS.tagline)}
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildLabsTeamNotificationEmail(data: LabsInquiryValues): {
  subject: string;
  html: string;
  text: string;
} {
  const meta = TYPE_META[data.inquiryType] ?? {
    label: data.inquiryType,
    trackCopy: LABS.description,
    accent: "#C85A28",
    pillBg: "#FFF3EC",
    pillBorder: "#F5C6AE",
  };
  const firstName = data.fullName.trim().split(/\s+/)[0] || data.fullName;
  const teamSize = data.teamSize?.trim() || "Not specified";
  const submittedAt = new Date().toISOString().replace("T", " ").slice(0, 16) + " UTC";

  const bodyHtml = `
    <!-- Lead Hero Card -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="gv-surface" style="background-color:#FAF8F5;border:1px solid #E6E0D6;border-radius:14px;margin-bottom:18px;">
      <tr>
        <td style="padding:20px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td align="left" style="vertical-align:middle;">
                <span style="display:inline-block;padding:4px 10px;border-radius:6px;background-color:${meta.pillBg};border:1px solid ${meta.pillBorder};font-family:'SF Mono',Monaco,Menlo,Consolas,monospace;font-size:10px;font-weight:700;letter-spacing:0.1em;color:${meta.accent};text-transform:uppercase;">
                  ${escapeHtml(meta.label)}
                </span>
              </td>
              <td align="right" class="gv-muted" style="vertical-align:middle;font-family:'SF Mono',Monaco,Menlo,Consolas,monospace;font-size:10px;color:#5A5362;">
                ${escapeHtml(submittedAt)}
              </td>
            </tr>
          </table>

          <h1 class="gv-ink" style="margin:12px 0 4px 0;font-size:24px;line-height:1.2;font-weight:700;letter-spacing:-0.025em;color:#14121B;">
            ${escapeHtml(data.organization)}
          </h1>
          <p class="gv-muted" style="margin:0;font-size:14px;color:#4B4554;">
            Requested by <strong class="gv-ink" style="color:#14121B;">${escapeHtml(data.fullName)}</strong>
            &nbsp;·&nbsp;
            <a href="mailto:${escapeHtml(data.email)}" style="color:#12266E;font-weight:600;text-decoration:none;">${escapeHtml(data.email)}</a>
          </p>
        </td>
      </tr>
    </table>

    <!-- 2-Column Metadata Cards -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:18px;">
      <tr>
        <td width="48%" class="gv-surface" style="background-color:#FAF8F5;border:1px solid #E6E0D6;border-radius:12px;padding:14px 16px;vertical-align:top;">
          <span style="display:block;font-family:'SF Mono',Monaco,Menlo,Consolas,monospace;font-size:10px;font-weight:700;letter-spacing:0.1em;color:#C85A28;text-transform:uppercase;">Contact</span>
          <span class="gv-ink" style="display:block;margin-top:6px;font-size:14px;font-weight:600;color:#14121B;">${escapeHtml(data.fullName)}</span>
          <a href="mailto:${escapeHtml(data.email)}" class="gv-muted" style="display:block;margin-top:3px;font-size:12px;color:#4B4554;text-decoration:none;word-break:break-all;">${escapeHtml(data.email)}</a>
        </td>
        <td width="4%" style="font-size:0;line-height:0;">&nbsp;</td>
        <td width="48%" class="gv-surface" style="background-color:#FAF8F5;border:1px solid #E6E0D6;border-radius:12px;padding:14px 16px;vertical-align:top;">
          <span style="display:block;font-family:'SF Mono',Monaco,Menlo,Consolas,monospace;font-size:10px;font-weight:700;letter-spacing:0.1em;color:#C85A28;text-transform:uppercase;">Organization &amp; Size</span>
          <span class="gv-ink" style="display:block;margin-top:6px;font-size:14px;font-weight:600;color:#14121B;">${escapeHtml(data.organization)}</span>
          <span class="gv-muted" style="display:block;margin-top:3px;font-family:'SF Mono',Monaco,Menlo,Consolas,monospace;font-size:12px;color:#4B4554;">Team: ${escapeHtml(teamSize)}</span>
        </td>
      </tr>
    </table>

    <!-- Workflow Brief Block -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="gv-surface" style="background-color:#FAF8F5;border:1px solid #E6E0D6;border-left:4px solid ${meta.accent};border-radius:12px;margin-bottom:24px;">
      <tr>
        <td style="padding:16px 18px;">
          <span style="display:block;margin-bottom:8px;font-family:'SF Mono',Monaco,Menlo,Consolas,monospace;font-size:10px;font-weight:700;letter-spacing:0.12em;color:${meta.accent};text-transform:uppercase;">
            Workflow &amp; Scope Notes
          </span>
          <p class="gv-ink" style="margin:0;font-size:14px;line-height:1.65;color:#14121B;white-space:pre-wrap;">${escapeHtml(data.message)}</p>
        </td>
      </tr>
    </table>

    <!-- Action Bar -->
    <table role="presentation" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td>
          <a href="mailto:${escapeHtml(data.email)}?subject=${encodeURIComponent(`Re: ${LABS.name} ${meta.label} — ${data.organization}`)}" class="gv-cta" style="display:inline-block;padding:12px 24px;border-radius:999px;background-color:#14121B;color:#FFF5EB;font-size:14px;font-weight:700;text-decoration:none;">
            Reply to ${escapeHtml(firstName)} →
          </a>
        </td>
      </tr>
    </table>
  `;

  return {
    subject: `[${LABS.name}] New ${meta.label}: ${data.organization}`,
    html: wrapEmailShell({
      preheader: `${data.fullName} (${data.organization}) requested a ${meta.label}.`,
      badgeText: "NEW INBOUND LEAD",
      badgeColor: "#C85A28",
      badgeBg: "#FFF3EC",
      badgeBorder: "#F5C6AE",
      bodyHtml,
    }),
    text: [
      `${LABS.name} — New ${meta.label}`,
      `Organization: ${data.organization}`,
      `Contact: ${data.fullName} (${data.email})`,
      `Team size: ${teamSize}`,
      `Submitted: ${submittedAt}`,
      "",
      "Workflow & Scope Notes:",
      data.message,
    ].join("\n"),
  };
}

export function buildLabsWaitlistConfirmationEmail(data: LabsInquiryValues): {
  subject: string;
  html: string;
  text: string;
} {
  const isBootcamp = data.inquiryType === "bootcamp";
  const meta = TYPE_META[data.inquiryType] ?? TYPE_META.demo!;
  const firstName = data.fullName.trim().split(/\s+/)[0] || "there";

  const leadParagraph = isBootcamp
    ? `We&rsquo;ve added <strong class="gv-ink" style="color:#14121B;">${escapeHtml(data.organization)}</strong> to our <strong style="color:#C85A28;">Team Bootcamp waitlist</strong>. ${escapeHtml(meta.trackCopy)} Our engineering leads will follow up within <strong class="gv-ink" style="color:#14121B;">one business day</strong>.`
    : `We&rsquo;ve added <strong class="gv-ink" style="color:#14121B;">${escapeHtml(data.organization)}</strong> to our <strong style="color:#12266E;">Live Product Demo waitlist</strong>. ${escapeHtml(meta.trackCopy)} Our solutions architects will reply within <strong class="gv-ink" style="color:#14121B;">one business day</strong>.`;

  const bodyHtml = `
    <!-- Hero Confirmation Card -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="gv-surface" style="background-color:#FAF8F5;border:1px solid #E6E0D6;border-radius:14px;margin-bottom:22px;">
      <tr>
        <td style="padding:22px;">
          <p style="margin:0 0 8px 0;font-family:'SF Mono',Monaco,Menlo,Consolas,monospace;font-size:11px;font-weight:700;letter-spacing:0.14em;color:${meta.accent};text-transform:uppercase;">
            ${escapeHtml(meta.label)}
          </p>
          <h1 class="gv-ink" style="margin:0 0 12px 0;font-size:26px;line-height:1.2;font-weight:700;letter-spacing:-0.025em;color:#14121B;">
            You&rsquo;re on the list, <span style="color:#C85A28;">${escapeHtml(firstName)}</span>.
          </h1>
          <p class="gv-muted" style="margin:0;font-size:15px;line-height:1.65;color:#4B4554;">
            ${leadParagraph}
          </p>
        </td>
      </tr>
    </table>

    <!-- Landing Page Copy: About & Execution Model -->
    <p class="gv-muted" style="margin:0 0 18px 0;font-size:14px;line-height:1.65;color:#4B4554;">
      ${escapeHtml(LABS.description)}
    </p>

    <p style="margin:0 0 10px 0;font-family:'SF Mono',Monaco,Menlo,Consolas,monospace;font-size:11px;font-weight:700;letter-spacing:0.14em;color:#C85A28;text-transform:uppercase;">
      Execution Model · How It Works
    </p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:24px;">
      <tr>
        <td class="gv-surface" style="padding:12px 16px;background-color:#FAF8F5;border:1px solid #E6E0D6;border-radius:12px;">
          <span style="font-family:'SF Mono',Monaco,Menlo,Consolas,monospace;font-size:11px;font-weight:700;color:#C85A28;">01 DISCOVER</span>
          <span class="gv-muted" style="font-size:13px;color:#4B4554;"> — We map one high leverage workflow, data boundaries, and clear success criteria.</span>
        </td>
      </tr>
      <tr><td style="height:8px;font-size:0;line-height:0;">&nbsp;</td></tr>
      <tr>
        <td class="gv-surface" style="padding:12px 16px;background-color:#FAF8F5;border:1px solid #E6E0D6;border-radius:12px;">
          <span style="font-family:'SF Mono',Monaco,Menlo,Consolas,monospace;font-size:11px;font-weight:700;color:#12266E;">02 ARCHITECT</span>
          <span class="gv-muted" style="font-size:13px;color:#4B4554;"> — We prototype the agent interface, model routing, and safety evaluations with your team.</span>
        </td>
      </tr>
      <tr><td style="height:8px;font-size:0;line-height:0;">&nbsp;</td></tr>
      <tr>
        <td class="gv-surface" style="padding:12px 16px;background-color:#FAF8F5;border:1px solid #E6E0D6;border-radius:12px;">
          <span style="font-family:'SF Mono',Monaco,Menlo,Consolas,monospace;font-size:11px;font-weight:700;color:#059669;">03 SHIP &amp; ENABLE</span>
          <span class="gv-muted" style="font-size:13px;color:#4B4554;"> — We deploy to production and run hands on bootcamps so your team extends it independently.</span>
        </td>
      </tr>
    </table>

    <table role="presentation" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td>
          <a href="${escapeHtml(SITE.url)}" class="gv-cta" style="display:inline-block;padding:12px 24px;border-radius:999px;background-color:#14121B;color:#FFF5EB;font-size:14px;font-weight:700;text-decoration:none;">
            Explore GenValue Labs →
          </a>
        </td>
      </tr>
    </table>
  `;

  return {
    subject: isBootcamp
      ? `You're on the GenValue Labs Bootcamp Waitlist — ${data.organization}`
      : `You're on the GenValue Labs Demo Waitlist — ${data.organization}`,
    html: wrapEmailShell({
      preheader: `${LABS.tagline} — Waitlist confirmed for ${data.organization}.`,
      badgeText: "WAITLIST CONFIRMED",
      badgeColor: "#059669",
      badgeBg: "#ECFDF5",
      badgeBorder: "#A7F3D0",
      bodyHtml,
    }),
    text: [
      `Hi ${firstName},`,
      "",
      `We've added ${data.organization} to the ${LABS.name} ${meta.label} waitlist.`,
      LABS.description,
      "",
      "How it works:",
      "01 Discover — We map one high leverage workflow, data boundaries, and clear success criteria.",
      "02 Architect — We prototype the agent interface, model routing, and safety evaluations with your team.",
      "03 Ship & Enable — We deploy to production and run hands on bootcamps so your team extends it independently.",
      "",
      `Direct contact: ${LABS.email}`,
      `${LABS.name} · ${LABS.location}`,
    ].join("\n"),
  };
}
