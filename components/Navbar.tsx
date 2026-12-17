"use client";

import * as React from "react";
import {
  Menu,
  LogOut,
  LayoutDashboard,
  UserCheck,
  Calculator,
  Stamp,
  Briefcase,
  Languages,
  FileText,
  FileSpreadsheet,
  Scale,
  Building2,
  Globe,
  ChevronRight,
  ChevronDown,
  Info,
  X,
  BriefcaseBusiness,
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/auth-client";
import { useEffect, useState, useRef, useCallback } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { createSlug } from "@/lib/slug";

interface MenuItem {
  title: string;
  url: string;
  description?: string;
  icon?: React.ReactNode;
  items?: MenuItem[];
}

interface NavbarProps {
  logo?: { url: string; src: string; alt: string };
  menu?: MenuItem[];
  auth?: {
    login: { text: string; url: string };
    signup: { text: string; url: string };
  };
}

// ─── Desktop Dropdown (click-toggle, touch-safe) ───────────────────────────

function DesktopDropdown({ item }: { item: MenuItem }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLLIElement>(null);

  // Close on outside click / touch or Escape
  useEffect(() => {
    const handler = (e: MouseEvent | TouchEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const keyHandler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    document.addEventListener("touchstart", handler);
    document.addEventListener("keydown", keyHandler);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("touchstart", handler);
      document.removeEventListener("keydown", keyHandler);
    };
  }, []);

  if (!item.items) {
    return (
      <li>
        <Link
          href={item.url}
          className="flex items-center gap-1 px-4 py-2 text-sm font-semibold text-slate-600 hover:text-blue-600 rounded-lg transition-colors hover:bg-blue-50/50"
        >
          {item.title}
        </Link>
      </li>
    );
  }

  return (
    <li ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "flex items-center gap-1 px-4 py-2 text-sm font-semibold rounded-lg transition-colors",
          open
            ? "text-blue-600 bg-blue-50"
            : "text-slate-600 hover:text-blue-600 hover:bg-blue-50/50",
        )}
        aria-expanded={open}
      >
        {item.title}
        <ChevronDown
          className={cn(
            "size-4 opacity-50 transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </button>

      {open && (
        <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2 z-50">
          <div className="w-80 bg-white rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.08)] border border-slate-100 p-2">
            {item.items.map((subItem) => (
              <DesktopSubItem
                key={subItem.title}
                subItem={subItem}
                closeParent={() => setOpen(false)}
              />
            ))}
          </div>
        </div>
      )}
    </li>
  );
}

// ─── Desktop Sub-Item with adaptive Level-2 flyout ─────────────────────────

function DesktopSubItem({
  subItem,
  closeParent,
}: {
  subItem: MenuItem;
  closeParent: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  // "right" or "left" — computed on open so we don't clip the viewport
  const [flyoutSide, setFlyoutSide] = useState<"right" | "left">("right");

  const handleToggle = useCallback(() => {
    if (!open && ref.current) {
      const rect = ref.current.getBoundingClientRect();
      // If less than 300px to the right of the viewport, fly left instead
      setFlyoutSide(window.innerWidth - rect.right < 300 ? "left" : "right");
    }
    setOpen((v) => !v);
  }, [open]);

  if (!subItem.items) {
    return (
      <Link
        href={subItem.url}
        onClick={closeParent}
        className="flex items-center gap-3 p-3 rounded-lg hover:bg-blue-50 transition-colors"
      >
        {subItem.icon}
        <div>
          <div className="text-sm font-bold text-slate-800">
            {subItem.title}
          </div>
          {subItem.description && (
            <p className="text-[10px] text-slate-500 leading-tight">
              {subItem.description}
            </p>
          )}
        </div>
      </Link>
    );
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={handleToggle}
        className={cn(
          "flex items-center justify-between gap-3 w-full p-3 rounded-lg transition-colors text-left",
          open ? "bg-blue-50" : "hover:bg-blue-50",
        )}
        aria-expanded={open}
      >
        <div className="flex items-center gap-3">
          {subItem.icon}
          <div>
            <div className="text-sm font-bold text-slate-800">
              {subItem.title}
            </div>
            {subItem.description && (
              <p className="text-[10px] text-slate-500 leading-tight">
                {subItem.description}
              </p>
            )}
          </div>
        </div>
        <ChevronRight
          className={cn(
            "size-4 text-slate-400 transition-transform duration-200 shrink-0",
            open && "rotate-90",
          )}
        />
      </button>

      {open && (
        <div
          className={cn(
            "absolute top-0 pt-0 z-50",
            flyoutSide === "right" ? "left-full pl-2" : "right-full pr-2",
          )}
        >
          <div className="w-72 bg-white rounded-xl shadow-[10px_10px_40px_rgba(0,0,0,0.12)] border border-slate-100 p-2 max-h-[450px] overflow-y-auto">
            {subItem.items.map((deepItem) => (
              <Link
                key={deepItem.title}
                href={deepItem.url}
                onClick={() => {
                  setOpen(false);
                  closeParent();
                }}
                className="flex items-center gap-3 p-2.5 text-[11px] font-bold text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-all border-l-2 border-transparent hover:border-blue-500"
              >
                <Info className="size-3 text-blue-400 shrink-0" />
                {deepItem.title}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main Navbar ────────────────────────────────────────────────────────────

interface NavbarUser {
  id?: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
}

const Navbar = ({
  logo = { url: "/", src: "/logo.png", alt: "logo" },
  menu = [
    {
      title: "Appointments",
      url: "#",
      items: [
        {
          title: "Immigration & USCIS Support",
          description: "Schedule a consultation for USCIS application guidance",
          icon: <UserCheck className="size-5 shrink-0 text-blue-500" />,
          url: `/admins/${createSlug("Immigration USCIS Support")}`,
        },
        {
          title: "Tax & Financial Services",
          description:
            "Book an appointment for tax prep and financial planning",
          icon: <Calculator className="size-5 shrink-0 text-blue-500" />,
          url: `/admins/${createSlug("Tax Financial Services")}`,
        },
        {
          title: "Notary & Document Services",
          description: "Set a time for official document notarization",
          icon: <Stamp className="size-5 shrink-0 text-blue-500" />,
          url: `/admins/${createSlug("Notary Document Services")}`,
        },
        {
          title: "Business & Administrative Services",
          description: "Consult with us regarding business setup and admin",
          icon: <Briefcase className="size-5 shrink-0 text-blue-500" />,
          url: `/admins/${createSlug("Business Administrative Services")}`,
        },
        {
          title: "Translation & Language Services",
          description: "Book a professional interpreter or translator",
          icon: <Languages className="size-5 shrink-0 text-blue-500" />,
          url: `/admins/${createSlug("Translation Language Services")}`,
        },
      ],
    },
    {
      title: "Forms",
      url: "#",
      items: [
        {
          title: "Immigration & USCIS Support",
          description: "Select a specific USCIS form to begin your application",
          icon: <FileText className="size-5 shrink-0 text-blue-500" />,
          url: "#",
          items: [
            {
              title: "Form I-90 – Green Card Replacement",
              url: "/forms/immigration-uscis-support?form=form-i-90",
            },
            {
              title: "Form I-129f – Fiancé(E) / K-1 Visa",
              url: "/forms/immigration-uscis-support?form=form-i-129f",
            },
            {
              title: "Form I-130 – Petition For Alien Relative",
              url: "/forms/immigration-uscis-support?form=form-i-130",
            },
            {
              title: "Form I-130a – Spouse Beneficiary Information",
              url: "/forms/immigration-uscis-support?form=form-i-130a",
            },
            {
              title: "Form I-131 – Travel Document / Advance Parole",
              url: "/forms/immigration-uscis-support?form=form-i-131",
            },
            {
              title: "Form I-485 – Adjustment Of Status",
              url: "/forms/immigration-uscis-support?form=form-i-485",
            },
            {
              title: "Form I-589 – Asylum Application",
              url: "/forms/immigration-uscis-support?form=form-i-589",
            },
            {
              title: "Form I-751 – Remove Conditions On Green Card",
              url: "/forms/immigration-uscis-support?form=form-i-751",
            },
            {
              title: "Form I-765 – Work Permit Application",
              url: "/forms/immigration-uscis-support?form=form-i-765",
            },
            {
              title: "Form I-821 – Temporary Protected Status (TPS)",
              url: "/forms/immigration-uscis-support?form=form-i-821",
            },
            {
              title: "Form I-864 – Affidavit Of Support (Sponsorship)",
              url: "/forms/immigration-uscis-support?form=form-i-864",
            },
            {
              title: "Form N-400 – U.S. Citizenship (Naturalization)",
              url: "/forms/immigration-uscis-support?form=form-n-400",
            },
            {
              title: "Form N-600 – Certificate Of Citizenship",
              url: "/forms/immigration-uscis-support?form=form-n-600",
            },
          ],
        },
        {
          title: "Tax & Financial Services",
          description: "Fill out necessary tax documents and financial forms",
          icon: <FileSpreadsheet className="size-5 shrink-0 text-blue-500" />,
          url: `/forms/${createSlug("Tax Financial Services")}`,
        },
        {
          title: "Notary & Document Services",
          description: "Prepare your documents for legal notarization",
          icon: <Scale className="size-5 shrink-0 text-blue-500" />,
          url: `/forms/${createSlug("Notary Document Services")}`,
        },
        {
          title: "Business & Administrative Services",
          description: "Business registration and administrative paperwork",
          icon: <Building2 className="size-5 shrink-0 text-blue-500" />,
          url: `/forms/${createSlug("Business Administrative Services")}`,
        },
        {
          title: "Translation & Language Services",
          description: "Submit documents for certified translation services",
          icon: <Globe className="size-5 shrink-0 text-blue-500" />,
          url: `/forms/${createSlug("Translation Language Services")}`,
        },
        {
          title: "Business Formation Intake Form LLC",
          description: "Submit documents for LLC business",
          icon: <BriefcaseBusiness className="size-5 shrink-0 text-blue-500" />,
          url: `/forms/${createSlug("Business Formation Intake Form LLC")}`,
        },
      ],
    },
    { title: "About", url: "/about" },
    { title: "Contact", url: "/contact" },
  ],
  auth = {
    login: { text: "Log in", url: "/auth/sign-in" },
    signup: { text: "Sign up", url: "/auth/sign-up" },
  },
}: NavbarProps) => {
  const router = useRouter();
  const [user, setUser] = useState<NavbarUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [openMobileMenus, setOpenMobileMenus] = useState<string[]>([]);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const closeMenuTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const toggleMobileMenu = (title: string) => {
    setOpenMobileMenus((prev) =>
      prev.includes(title) ? prev.filter((t) => t !== title) : [...prev, title],
    );
  };

  const closeMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(false);
    if (closeMenuTimerRef.current) {
      clearTimeout(closeMenuTimerRef.current);
    }
    closeMenuTimerRef.current = setTimeout(() => {
      setOpenMobileMenus([]);
      closeMenuTimerRef.current = null;
    }, 300);
  }, []);

  useEffect(() => {
    return () => {
      if (closeMenuTimerRef.current) {
        clearTimeout(closeMenuTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1280) {
        setIsMobileMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeMobileMenu();
      }
    };
    window.addEventListener("resize", handleResize);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [closeMobileMenu]);

  useEffect(() => {
    let isMounted = true;
    const checkAuth = async () => {
      try {
        const session = await authClient.getSession();
        if (isMounted && session?.data?.user) setUser(session.data.user);
      } catch (error) {
        console.error("Auth check failed:", error);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };
    checkAuth();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  const handleLogout = async () => {
    try {
      await authClient.signOut();
      setUser(null);
      closeMobileMenu();
      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const getInitials = (name: string) => {
    if (!name) return "??";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <header
      className={cn(
        // Changed lg: → xl: so iPads (768–1279px) always get the mobile drawer
        "sticky top-0 z-50 w-full transition-all duration-300",
        isScrolled
          ? "border-b bg-white/95 backdrop-blur-md py-2 shadow-sm"
          : "bg-transparent py-4",
      )}
    >
      <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* ── Changed lg: → xl: throughout the desktop nav ── */}
        <nav className="flex items-center justify-between xl:grid xl:grid-cols-3">
          {/* Logo */}
          <div className="flex items-center">
            <Link href={logo.url} className="flex items-center gap-2">
              <Image
                src={logo.src}
                width={128}
                height={40}
                loading="eager"
                className="w-24 md:w-32 h-auto transition-all"
                alt={logo.alt}
              />
            </Link>
          </div>

          {/* Desktop Navigation — xl+ only, click-toggle, touch-safe */}
          <div className="hidden xl:flex justify-center">
            <ul className="flex items-center gap-1">
              {menu.map((item) => (
                <DesktopDropdown key={item.title} item={item} />
              ))}
            </ul>
          </div>

          {/* User Auth — xl+ only */}
          <div className="hidden xl:flex justify-end items-center gap-3">
            {isLoading ? (
              <div className="h-9 w-20 bg-slate-100 animate-pulse rounded-lg" />
            ) : user ? (
              <UserMenu
                user={user}
                getInitials={getInitials}
                router={router}
                handleLogout={handleLogout}
              />
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href={auth.login.url}
                  className="text-sm font-bold text-slate-600 hover:text-blue-600 px-4 cursor-pointer"
                >
                  Log in
                </Link>
                <Link
                  href={auth.signup.url}
                  className="bg-blue-600 text-white text-sm font-bold cursor-pointer px-5 py-2.5 rounded-lg hover:bg-blue-700 transition-all shadow-md shadow-blue-100"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button — visible below xl */}
          <div className="xl:hidden flex items-center justify-end">
            <button
              type="button"
              onClick={() => {
                if (closeMenuTimerRef.current) {
                  clearTimeout(closeMenuTimerRef.current);
                  closeMenuTimerRef.current = null;
                }
                setIsMobileMenuOpen(true);
              }}
              className="p-2 text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
              aria-label="Open menu"
            >
              <Menu className="size-6" />
            </button>
          </div>
        </nav>
      </div>

      {/* Mobile Drawer Overlay */}
      <div
        className={cn(
          "fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-all duration-300 xl:hidden z-[100]",
          isMobileMenuOpen
            ? "opacity-100 visible"
            : "opacity-0 invisible pointer-events-none",
        )}
        onClick={closeMobileMenu}
      />

      {/* Mobile Drawer */}
      <div
        ref={mobileMenuRef}
        className={cn(
          "fixed inset-y-0 right-0 w-full max-w-sm bg-white transition-transform duration-300 ease-out xl:hidden z-[101]",
          isMobileMenuOpen ? "translate-x-0" : "translate-x-full",
        )}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-5 border-b">
            <Link href={logo.url} onClick={closeMobileMenu}>
              <Image
                src={logo.src}
                width={128}
                height={40}
                className="w-20 h-auto"
                alt={logo.alt}
              />
            </Link>
            <button
              type="button"
              onClick={closeMobileMenu}
              className="p-2 text-slate-400 bg-slate-50 rounded-full hover:bg-slate-100 transition-colors"
              aria-label="Close menu"
            >
              <X className="size-6" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
            <ul className="space-y-1">
              {menu.map((item) => (
                <li key={item.title} className="py-1">
                  {item.items ? (
                    <div className="space-y-1">
                      <button
                        type="button"
                        onClick={() => toggleMobileMenu(item.title)}
                        className={cn(
                          "flex items-center justify-between w-full p-3.5 rounded-xl transition-all",
                          openMobileMenus.includes(item.title)
                            ? "bg-blue-50 text-blue-600"
                            : "text-slate-800 hover:bg-slate-50",
                        )}
                      >
                        <span className="text-lg font-bold">{item.title}</span>
                        <ChevronDown
                          className={cn(
                            "size-5 transition-transform duration-300",
                            openMobileMenus.includes(item.title) &&
                              "rotate-180",
                          )}
                        />
                      </button>

                      <div
                        className={cn(
                          "overflow-hidden transition-all duration-300",
                          openMobileMenus.includes(item.title)
                            ? "max-h-[2000px] opacity-100 mb-4"
                            : "max-h-0 opacity-0",
                        )}
                      >
                        <ul className="mt-1 space-y-1 px-2">
                          {item.items.map((subItem) => (
                            <li key={subItem.title}>
                              {subItem.items ? (
                                <div className="rounded-xl border border-blue-100/50 bg-slate-50/50 overflow-hidden my-1">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      toggleMobileMenu(subItem.title)
                                    }
                                    className="flex items-center justify-between w-full p-4 text-left"
                                  >
                                    <div className="flex items-center gap-3">
                                      <div className="p-2 bg-white rounded-lg shadow-sm">
                                        {subItem.icon}
                                      </div>
                                      <span className="text-sm font-bold text-slate-700">
                                        {subItem.title}
                                      </span>
                                    </div>
                                    <ChevronRight
                                      className={cn(
                                        "size-4 text-slate-400 transition-transform",
                                        openMobileMenus.includes(
                                          subItem.title,
                                        ) && "rotate-90",
                                      )}
                                    />
                                  </button>
                                  <div
                                    className={cn(
                                      "overflow-hidden transition-all duration-300 bg-white/60",
                                      openMobileMenus.includes(subItem.title)
                                        ? "max-h-[1000px] border-t border-blue-50"
                                        : "max-h-0",
                                    )}
                                  >
                                    <div className="grid grid-cols-1 gap-0.5 p-2">
                                      {subItem.items.map((deep) => (
                                        <Link
                                          key={deep.title}
                                          href={deep.url}
                                          onClick={closeMobileMenu}
                                          className="flex items-center gap-3 p-3 text-[12px] font-bold text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                        >
                                          <div className="size-1.5 rounded-full bg-blue-400" />
                                          {deep.title}
                                        </Link>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              ) : (
                                <Link
                                  href={subItem.url}
                                  onClick={closeMobileMenu}
                                  className="flex items-center gap-4 p-4 rounded-xl hover:bg-blue-50 transition-all group"
                                >
                                  <div className="p-2 bg-white rounded-lg shadow-sm group-hover:scale-110 transition-transform">
                                    {subItem.icon}
                                  </div>
                                  <div>
                                    <div className="text-sm font-bold text-slate-800">
                                      {subItem.title}
                                    </div>
                                    {subItem.description && (
                                      <p className="text-[11px] text-slate-500 line-clamp-1">
                                        {subItem.description}
                                      </p>
                                    )}
                                  </div>
                                </Link>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ) : (
                    <Link
                      href={item.url}
                      onClick={closeMobileMenu}
                      className="block p-3.5 text-lg font-bold text-slate-800 rounded-xl hover:bg-slate-50 transition-colors"
                    >
                      {item.title}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="p-6 border-t bg-slate-50/80">
            {user ? (
              <div className="grid grid-cols-1 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    router.push("/dashboard");
                    closeMobileMenu();
                  }}
                  className="flex items-center justify-center gap-2 w-full p-3.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 shadow-sm hover:bg-slate-50 transition-colors"
                >
                  <LayoutDashboard className="size-5 text-blue-500" /> Dashboard
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center justify-center gap-2 w-full p-3.5 bg-red-50 text-red-600 rounded-xl font-bold hover:bg-red-100 transition-colors"
                >
                  <LogOut className="size-5" /> Logout
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <Link
                  href={auth.login.url}
                  onClick={closeMobileMenu}
                  className="flex items-center justify-center p-3.5 border border-slate-200 bg-white rounded-xl font-bold text-slate-700 shadow-sm hover:bg-slate-50 transition-colors"
                >
                  Log in
                </Link>
                <Link
                  href={auth.signup.url}
                  onClick={closeMobileMenu}
                  className="flex items-center justify-center p-3.5 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 transition-colors"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

// ─── Desktop User Menu ──────────────────────────────────────────────────────

function UserMenu({
  user,
  getInitials,
  router,
  handleLogout,
}: {
  user: NavbarUser;
  getInitials: (name: string) => string;
  router: ReturnType<typeof useRouter>;
  handleLogout: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent | TouchEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    };
    const keyHandler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    document.addEventListener("touchstart", handler);
    document.addEventListener("keydown", keyHandler);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("touchstart", handler);
      document.removeEventListener("keydown", keyHandler);
    };
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 p-1 rounded-full hover:bg-slate-100 transition-colors"
        aria-expanded={open}
        aria-label="User menu"
      >
        <div className="h-9 w-9 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm overflow-hidden">
          {user?.image ? (
            <img
              src={user.image}
              alt="Avatar"
              className="h-full w-full object-cover object-top"
            />
          ) : (
            getInitials(user?.name || user?.email || "")
          )}
        </div>
      </button>

      {open && (
        <div className="absolute right-0 top-full pt-2 z-50">
          <div className="w-48 bg-white rounded-xl shadow-xl border border-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                router.push("/dashboard");
                setOpen(false);
              }}
              className="flex items-center gap-2 w-full cursor-pointer p-2.5 text-sm font-semibold text-slate-700 hover:bg-blue-50 rounded-lg transition-colors"
            >
              <LayoutDashboard className="size-4 text-blue-500" /> Dashboard
            </button>
            <hr className="my-1 border-slate-100" />
            <button
              type="button"
              onClick={() => {
                handleLogout();
                setOpen(false);
              }}
              className="flex items-center gap-2 w-full cursor-pointer p-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <LogOut className="size-4" /> Logout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export { Navbar };
