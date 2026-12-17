"use server";

import { z } from "zod";
import { sendEmail } from "@/lib/email/sendEmail";
import {
  EMAIL_BRAND,
  escapeHtml,
  renderDetailCard,
  renderEmailButton,
  renderEmailLayout,
} from "@/lib/email/emailLayout";

const contactFormSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120, "Name is too long"),
  email: z.string().trim().email("Please enter a valid email address").max(254),
  subject: z
    .string()
    .trim()
    .min(1, "Subject is required")
    .max(200, "Subject is too long")
    .transform((s) => s.replace(/[\r\n]+/g, " ")),
  message: z
    .string()
    .trim()
    .min(1, "Message is required")
    .max(5000, "Message is too long"),
});

export async function handleContactForm(formData: FormData) {
  const parsed = contactFormSchema.safeParse({
    name: formData.get("name") ?? "",
    email: formData.get("email") ?? "",
    subject: formData.get("subject") ?? "",
    message: formData.get("message") ?? "",
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid contact form submission.",
    };
  }

  const { name, email, subject, message } = parsed.data;

  try {
    await sendEmail({
      to: "ksglobalservicesllc1@gmail.com",
      subject: `New Contact Form: ${subject}`,
      html: renderEmailLayout({
        eyebrow: "Contact Inquiry",
        title: "New Website Inquiry",
        subtitle: "A visitor submitted the contact form on your website.",
        bodyHtml: `
          ${renderDetailCard({
            heading: "Sender Information",
            rows: [
              { label: "Name", valueHtml: escapeHtml(name) },
              {
                label: "Email",
                valueHtml: `<a href="mailto:${escapeHtml(email)}" style="color: ${EMAIL_BRAND.blue}; text-decoration: none;">${escapeHtml(email)}</a>`,
              },
              { label: "Subject", valueHtml: escapeHtml(subject) },
            ],
          })}
          <div style="background-color: ${EMAIL_BRAND.surface}; border: 1px solid ${EMAIL_BRAND.line}; border-left: 3px solid ${EMAIL_BRAND.accent}; border-radius: 10px; padding: 16px 18px; margin-top: 16px;">
            <p style="margin: 0 0 8px 0; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: ${EMAIL_BRAND.navy950};">
              Message
            </p>
            <p style="margin: 0; white-space: pre-wrap; font-size: 14px; line-height: 1.6; color: ${EMAIL_BRAND.ink};">${escapeHtml(message)}</p>
          </div>
          ${renderEmailButton({
            href: `mailto:${email}?subject=${encodeURIComponent(`Re: ${subject}`)}`,
            label: "Reply to Sender",
            variant: "primary",
          })}
        `,
        footerNote: "Sent from the KS Global Services contact form.",
      }),
    });
    return { success: true };
  } catch (error) {
    console.error(error);
    return { success: false, error: "Failed to send message." };
  }
}
