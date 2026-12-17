export const EMAIL_BRAND = {
  navy950: "#0F172A",
  navy900: "#1E3A8A",
  navy800: "#1E40AF",
  blue: "#1D4ED8",
  blueLight: "#DBEAFE",
  accent: "#3B82F6",
  white: "#FFFFFF",
  surface: "#F8FAFC",
  line: "#E2E8F0",
  ink: "#334155",
  inkMuted: "#64748B",
  onDark: "#CBD5E1",
  onDarkMuted: "#94A3B8",
} as const;

const FONT_BODY =
  "Outfit, Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif";
const FONT_HEADING =
  "Outfit, Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif";

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function renderEmailButton({
  href,
  label,
  variant = "primary",
}: {
  href: string;
  label: string;
  variant?: "primary" | "dark";
}): string {
  const styles =
    variant === "dark"
      ? `background-color: ${EMAIL_BRAND.navy900}; color: ${EMAIL_BRAND.white};`
      : `background-color: ${EMAIL_BRAND.blue}; color: ${EMAIL_BRAND.white};`;

  return `
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin: 24px auto 8px auto;">
      <tr>
        <td align="center" style="border-radius: 10px; ${styles}">
          <a href="${escapeHtml(href)}"
             style="display: inline-block; padding: 13px 26px; font-family: ${FONT_BODY}; font-size: 14px; font-weight: 600; text-decoration: none; border-radius: 10px; ${styles}">
            ${escapeHtml(label)}
          </a>
        </td>
      </tr>
    </table>
  `;
}

export function renderDetailCard({
  heading,
  rows,
}: {
  heading: string;
  rows: Array<{ label: string; valueHtml: string }>;
}): string {
  const rowsHtml = rows
    .map((row, index) => {
      const borderStyle =
        index < rows.length - 1
          ? `border-bottom: 1px solid ${EMAIL_BRAND.line};`
          : "";
      return `
        <tr>
          <td style="padding: 10px 0; ${borderStyle} font-family: ${FONT_BODY}; font-size: 13px; color: ${EMAIL_BRAND.inkMuted}; vertical-align: top; width: 42%;">
            ${escapeHtml(row.label)}
          </td>
          <td style="padding: 10px 0; ${borderStyle} font-family: ${FONT_BODY}; font-size: 14px; font-weight: 600; color: ${EMAIL_BRAND.navy950}; text-align: right; vertical-align: top;">
            ${row.valueHtml}
          </td>
        </tr>
      `;
    })
    .join("");

  return `
    <div style="background-color: ${EMAIL_BRAND.surface}; border: 1px solid ${EMAIL_BRAND.line}; border-radius: 12px; padding: 18px 20px; margin: 20px 0;">
      <p style="margin: 0 0 10px 0; font-family: ${FONT_BODY}; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: ${EMAIL_BRAND.blue};">
        ${escapeHtml(heading)}
      </p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse: collapse;">
        ${rowsHtml}
      </table>
    </div>
  `;
}

export function renderFallbackLink(url: string): string {
  const safeUrl = escapeHtml(url);
  return `
    <div style="margin-top: 22px; padding-top: 18px; border-top: 1px solid ${EMAIL_BRAND.line}; text-align: center;">
      <p style="margin: 0 0 8px 0; font-family: ${FONT_BODY}; font-size: 12px; line-height: 1.5; color: ${EMAIL_BRAND.inkMuted};">
        If the button above does not work, copy and paste this link into your browser:
      </p>
      <p style="margin: 0; word-break: break-all; font-family: ${FONT_BODY}; font-size: 12px; line-height: 1.5;">
        <a href="${safeUrl}" style="color: ${EMAIL_BRAND.blue}; text-decoration: underline;">${safeUrl}</a>
      </p>
    </div>
  `;
}

export function renderEmailLayout({
  eyebrow,
  title,
  subtitle,
  bodyHtml,
  footerNote,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  bodyHtml: string;
  footerNote?: string;
}): string {
  const year = new Date().getFullYear();

  return `
    <div style="margin: 0; padding: 32px 16px; background-color: ${EMAIL_BRAND.surface}; font-family: ${FONT_BODY}; color: ${EMAIL_BRAND.ink};">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 600px; margin: 0 auto; background-color: ${EMAIL_BRAND.white}; border: 1px solid ${EMAIL_BRAND.line}; border-radius: 16px; overflow: hidden; border-collapse: separate;">
        <tr>
          <td style="height: 3px; background-color: ${EMAIL_BRAND.accent}; font-size: 0; line-height: 0;">&nbsp;</td>
        </tr>
        <tr>
          <td style="background-color: ${EMAIL_BRAND.navy900}; padding: 28px 28px 26px 28px;">
            <p style="margin: 0 0 8px 0; font-family: ${FONT_BODY}; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.14em; color: ${EMAIL_BRAND.blueLight};">
              KS Global Services &middot; ${escapeHtml(eyebrow)}
            </p>
            <h1 style="margin: 0; font-family: ${FONT_HEADING}; font-size: 24px; font-weight: 700; line-height: 1.25; color: ${EMAIL_BRAND.white};">
              ${escapeHtml(title)}
            </h1>
            ${
              subtitle
                ? `<p style="margin: 8px 0 0 0; font-family: ${FONT_BODY}; font-size: 14px; line-height: 1.5; color: ${EMAIL_BRAND.onDark};">${escapeHtml(subtitle)}</p>`
                : ""
            }
          </td>
        </tr>
        <tr>
          <td style="padding: 32px 28px; background-color: ${EMAIL_BRAND.white}; font-family: ${FONT_BODY}; font-size: 15px; line-height: 1.65; color: ${EMAIL_BRAND.ink};">
            ${bodyHtml}
          </td>
        </tr>
        <tr>
          <td style="background-color: ${EMAIL_BRAND.navy950}; padding: 20px 28px; text-align: center;">
            ${
              footerNote
                ? `<p style="margin: 0 0 6px 0; font-family: ${FONT_BODY}; font-size: 12px; line-height: 1.5; color: ${EMAIL_BRAND.onDark};">${escapeHtml(footerNote)}</p>`
                : ""
            }
            <p style="margin: 0; font-family: ${FONT_BODY}; font-size: 11px; line-height: 1.5; color: ${EMAIL_BRAND.onDarkMuted};">
              &copy; ${year} KS Global Services LLC. All rights reserved.
            </p>
          </td>
        </tr>
      </table>
    </div>
  `;
}

