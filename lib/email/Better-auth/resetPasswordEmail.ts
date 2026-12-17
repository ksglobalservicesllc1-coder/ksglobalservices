import { User } from "better-auth";
import { sendEmail } from "../sendEmail";
import {
  EMAIL_BRAND,
  escapeHtml,
  renderEmailButton,
  renderEmailLayout,
  renderFallbackLink,
} from "../emailLayout";

export const resetPasswordEmail = async ({
  user,
  url,
}: {
  user: User;
  url: string;
}) => {
  const safeName = escapeHtml(user.name || "there");

  await sendEmail({
    to: user.email,
    subject: "Reset your password",
    html: renderEmailLayout({
      eyebrow: "Account Security",
      title: "Reset Your Password",
      subtitle: "Use the secure link below to set a new password.",
      bodyHtml: `
        <p style="margin: 0 0 14px 0; font-size: 16px; font-weight: 600; color: ${EMAIL_BRAND.navy950};">
          Hello ${safeName},
        </p>
        <p style="margin: 0 0 18px 0;">
          We received a request to reset the password for your KS Global Services account. Click the button below to choose a new password.
        </p>
        ${renderEmailButton({
          href: url,
          label: "Reset Password",
          variant: "primary",
        })}
        ${renderFallbackLink(url)}
      `,
      footerNote:
        "If you did not request a password reset, you can safely ignore this email.",
    }),
  });
};
