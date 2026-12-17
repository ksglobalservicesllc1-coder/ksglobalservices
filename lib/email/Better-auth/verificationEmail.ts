import { User } from "better-auth";
import { sendEmail } from "../sendEmail";
import {
  EMAIL_BRAND,
  escapeHtml,
  renderEmailButton,
  renderEmailLayout,
  renderFallbackLink,
} from "../emailLayout";

export const verificationEmail = async ({
  user,
  url,
}: {
  user: User;
  url: string;
}) => {
  const safeName = escapeHtml(user.name || "there");

  await sendEmail({
    to: user.email,
    subject: "Verify Your Email",
    html: renderEmailLayout({
      eyebrow: "Account Verification",
      title: "Verify Your Email",
      subtitle: "Confirm your email address to activate your client portal.",
      bodyHtml: `
        <p style="margin: 0 0 14px 0; font-size: 16px; font-weight: 600; color: ${EMAIL_BRAND.navy950};">
          Hello ${safeName},
        </p>
        <p style="margin: 0 0 18px 0;">
          Thank you for signing up with KS Global Services! To start using your account, please verify your email address by clicking the button below.
        </p>
        ${renderEmailButton({
          href: url,
          label: "Verify My Email",
          variant: "primary",
        })}
        ${renderFallbackLink(url)}
      `,
      footerNote:
        "If you did not create an account with KS Global Services, no further action is required.",
    }),
  });
};
