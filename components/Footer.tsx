import Image from "next/image";
import Link from "next/link";
import { FiFacebook } from "react-icons/fi";
import { FaInstagram } from "react-icons/fa";
import { LuPhoneCall } from "react-icons/lu";
import { MdOutlineMail } from "react-icons/md";
import { IoLocationOutline } from "react-icons/io5";

export const Footer = () => {
  return (
    <footer className="bg-blue-100 text-white">
      <div className="container py-12 md:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* FLEX CONTAINER */}
        <div className="flex flex-col items-center gap-10 md:flex-row md:items-start md:justify-between px-0 md:px-10">
          {/* Brand */}
          <div className="flex flex-col gap-4 items-center text-center md:items-start md:text-left max-w-xs">
            <Link href="/" className="flex items-center gap-2">
              <Image
                src="/logo.png"
                alt="KS Global Services logo"
                width={128}
                height={36}
                className="h-9 w-auto object-contain"
              />
            </Link>

            <p className="text-sm text-slate-900 leading-relaxed">
              Providing professional USCIS support, tax preparation, and
              administrative services to help you navigate your journey with
              confidence.
            </p>

            <div className="flex items-center gap-4 mt-2">
              <a
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                href="https://www.instagram.com/kingson_ksa?igsh=MWRocjUwdzBqeDA2dw%3D%3D&utm_source=qr"
                className="inline-flex items-center justify-center p-2 -m-2 text-slate-900 hover:text-blue-700 transition-colors"
              >
                <FaInstagram className="size-5" />
              </a>
              <a
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                href="https://www.facebook.com/share/1B2bGGQBpW/?mibextid=wwXIfr"
                className="inline-flex items-center justify-center p-2 -m-2 text-slate-900 hover:text-blue-700 transition-colors"
              >
                <FiFacebook className="size-5" />
              </a>
            </div>
          </div>

          {/* Company */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left text-slate-900">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider">
              Company
            </h3>

            <ul className="flex flex-col gap-3 text-sm text-slate-900">
              <li>
                <Link
                  href="/about"
                  className="hover:text-blue-700 transition-colors"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="hover:text-blue-700 transition-colors"
                >
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left text-slate-900">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider">
              Support
            </h3>

            <address className="not-italic">
              <ul className="flex flex-col items-center md:items-start gap-4 text-sm">
                <li className="hover:text-blue-700 transition-colors">
                  <a
                    href="tel:+14073254909"
                    className="flex items-center gap-2"
                  >
                    <LuPhoneCall className="size-5 shrink-0" />
                    <span>+1(407)325-4909</span>
                  </a>
                </li>

                <li className="hover:text-blue-700 transition-colors break-all">
                  <a
                    href="mailto:Ksglobalservicesllc1@gmail.com"
                    className="flex items-center justify-center md:justify-start gap-2"
                  >
                    <MdOutlineMail className="size-5 shrink-0" />
                    <span>Ksglobalservicesllc1@gmail.com</span>
                  </a>
                </li>
                <li className="hover:text-blue-700 transition-colors break-words">
                  <span className="flex items-start justify-center md:justify-start gap-2">
                    <IoLocationOutline className="size-5 shrink-0" />
                    <span>8421 S Orange Blossom trl 108, Orlando, fl 32809</span>
                  </span>
                </li>
              </ul>
            </address>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-12 border-t border-blue-200/90 pt-6">
          <div className="flex flex-col items-center justify-center gap-4 md:flex-row">
            <p className="text-xs text-center text-slate-900">
              © {new Date().getFullYear()} KS Services LLC. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};
