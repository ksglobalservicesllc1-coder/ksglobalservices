import type { Metadata } from "next";
import { connection } from "next/server";
import { Outfit, Geist_Mono } from "next/font/google";
import "./globals.css";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "KS Global Services",
  description: "Management and Scheduling Portal",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Reading request connection state opts into per-request rendering so Next.js
  // applies the proxy-generated CSP nonce to inline framework scripts.
  await connection();

  return (
    <html lang="en" dir="ltr">
      <body
        suppressHydrationWarning
        className={`${outfit.variable} ${geistMono.variable} antialiased overflow-x-clip`}
      >
        {/* Toast Notifications */}
        <ToastContainer position="top-right" autoClose={3000} />

        {children}
      </body>
    </html>
  );
}
