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
  ArrowLeft,
  X,
  BriefcaseBusiness,
} from "lucide-react";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { authClient } from "@/lib/auth/auth-client";
import { useEffect, useState, useRef, useCallback } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { createSlug } from "@/lib/slug";
import { Skeleton } from "@/components/ui/skeleton";
import { optimizeCloudinaryUrl } from "@/lib/image-utils";

interface MenuItem {
  title: string;
  code?: string;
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

// ─── Helpers ────────────────────────────────────────────────────────────────

function isMenuItemActive(item: MenuItem, pathname: string): boolean {
  if (item.items) {
    return item.items.some((subItem) => isMenuItemActive(subItem, pathname));
  }
  if (!item.url || item.url === "#") {
    return false;
  }
  const basePath = item.url.split("?")[0];
  if (basePath === "/") {
    return pathname === "/";
  }
  return pathname === basePath || pathname.startsWith(`${basePath}/`);
}

// ─── Desktop Dropdown (unified pointer/touch-safe, in-panel drill-down) ─────

function DesktopDropdown({
  item,
  pathname,
}: {
  item: MenuItem;
  pathname: string;
}) {
  const [open, setOpen] = useState(false);
  const [activeSubmenu, setActiveSubmenu] = useState<MenuItem | null>(null);
  const ref = useRef<HTMLLIElement>(null);
  const isActive = isMenuItemActive(item, pathname);

  const closeDropdown = useCallback(() => {
    setOpen(false);
    setActiveSubmenu(null);
  }, []);

  // Close on outside pointer interaction (mouse, trackpad, touch, Apple Pencil) or Escape
  useEffect(() => {
    const handlePointerDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        closeDropdown();
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeDropdown();
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [closeDropdown]);

  if (!item.items) {
    return (
      <li>
        <Link
          href={item.url}
          className={cn(
            "flex items-center gap-1.5 px-3.5 py-2 text-sm rounded-lg transition-colors touch-manipulation",
            isActive
              ? "font-semibold text-blue-700 bg-blue-100/80"
              : "font-medium text-slate-700 hover:text-slate-950 hover:bg-slate-200/80",
          )}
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
        onClick={() => {
          if (open) {
            closeDropdown();
          } else {
            setActiveSubmenu(null);
            setOpen(true);
          }
        }}
        className={cn(
          "flex items-center gap-1.5 px-3.5 py-2 text-sm rounded-lg transition-colors cursor-pointer touch-manipulation",
          open || isActive
            ? "font-semibold text-blue-700 bg-blue-100/80"
            : "font-medium text-slate-700 hover:text-slate-950 hover:bg-slate-200/80",
        )}
        aria-expanded={open}
      >
        {item.title}
        <ChevronDown
          className={cn(
            "size-3.5 text-slate-400 transition-transform duration-200",
            open && "rotate-180 text-blue-600",
          )}
        />
      </button>

      {open && (
        <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2 z-50">
          <div
            className={cn(
              "max-w-[calc(100vw-2rem)] bg-white rounded-xl shadow-lg shadow-slate-900/10 border border-slate-200/90 overflow-hidden transition-[width] duration-200",
              activeSubmenu ? "w-[340px] sm:w-[620px]" : "w-[340px] sm:w-[380px]",
            )}
          >
            {activeSubmenu ? (
              <div>
                <div className="border-b border-slate-200/80 px-2 py-2 flex items-center justify-between gap-2 bg-slate-50/70">
                  <button
                    type="button"
                    onClick={() => setActiveSubmenu(null)}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200/75 hover:text-slate-950 transition-colors cursor-pointer touch-manipulation"
                  >
                    <ArrowLeft className="size-3.5" />
                    All Forms
                  </button>
                  <span className="text-[11px] font-medium text-slate-500 px-2">
                    {activeSubmenu.items?.length ?? 0} forms
                  </span>
                </div>

                <div className="px-3 pt-2.5 pb-1.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                    {activeSubmenu.title}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 p-2 max-h-[calc(100dvh-10rem)] overflow-y-auto overscroll-contain [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                  {activeSubmenu.items?.map((deepItem) => (
                    <Link
                      key={deepItem.title}
                      href={deepItem.url}
                      onClick={closeDropdown}
                      className="group/form flex items-center gap-3 rounded-lg px-2.5 py-2 transition-colors hover:bg-blue-100 touch-manipulation"
                    >
                      {deepItem.code && (
                        <span className="w-14 shrink-0 text-center rounded-md border border-blue-200/80 bg-blue-50 px-1.5 py-0.5 text-[11px] font-semibold tracking-wide text-blue-800 group-hover/form:border-blue-300 group-hover/form:bg-white">
                          {deepItem.code}
                        </span>
                      )}
                      <span className="min-w-0 flex-1 text-xs font-medium text-slate-800 group-hover/form:text-blue-950 leading-snug">
                        {deepItem.title}
                      </span>
                      <ChevronRight className="size-3.5 shrink-0 text-slate-300 transition-transform group-hover/form:translate-x-0.5 group-hover/form:text-blue-700" />
                    </Link>
                  ))}
                </div>
              </div>
            ) : (
              <div className="p-1.5 space-y-0.5">
                {item.items.map((subItem) =>
                  subItem.items ? (
                    <button
                      key={subItem.title}
                      type="button"
                      onClick={() => setActiveSubmenu(subItem)}
                      className="flex items-center justify-between gap-3 w-full p-2.5 rounded-lg hover:bg-slate-200/75 transition-colors text-left cursor-pointer touch-manipulation"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        {subItem.icon && (
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                            {subItem.icon}
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-slate-900">
                            {subItem.title}
                          </div>
                          {subItem.description && (
                            <p className="text-xs text-slate-500 leading-snug mt-0.5">
                              {subItem.description}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700">
                          {subItem.items.length} forms
                        </span>
                        <ChevronRight className="size-4 text-slate-400 shrink-0" />
                      </div>
                    </button>
                  ) : (
                    <Link
                      key={subItem.title}
                      href={subItem.url}
                      onClick={closeDropdown}
                      className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-slate-200/75 transition-colors touch-manipulation"
                    >
                      {subItem.icon && (
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                          {subItem.icon}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900">
                          {subItem.title}
                        </div>
                        {subItem.description && (
                          <p className="text-xs text-slate-500 leading-snug mt-0.5">
                            {subItem.description}
                          </p>
                        )}
                      </div>
                    </Link>
                  ),
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </li>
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
              code: "I-90",
              title: "Green Card Replacement",
              url: "/forms/immigration-uscis-support?form=form-i-90",
            },
            {
              code: "I-129F",
              title: "Fiancé(e) / K-1 Visa",
              url: "/forms/immigration-uscis-support?form=form-i-129f",
            },
            {
              code: "I-130",
              title: "Petition for Alien Relative",
              url: "/forms/immigration-uscis-support?form=form-i-130",
            },
            {
              code: "I-130A",
              title: "Spouse Beneficiary Information",
              url: "/forms/immigration-uscis-support?form=form-i-130a",
            },
            {
              code: "I-131",
              title: "Travel Document / Advance Parole",
              url: "/forms/immigration-uscis-support?form=form-i-131",
            },
            {
              code: "I-485",
              title: "Adjustment of Status",
              url: "/forms/immigration-uscis-support?form=form-i-485",
            },
            {
              code: "I-589",
              title: "Asylum Application",
              url: "/forms/immigration-uscis-support?form=form-i-589",
            },
            {
              code: "I-751",
              title: "Remove Conditions on Green Card",
              url: "/forms/immigration-uscis-support?form=form-i-751",
            },
            {
              code: "I-765",
              title: "Work Permit Application",
              url: "/forms/immigration-uscis-support?form=form-i-765",
            },
            {
              code: "I-821",
              title: "Temporary Protected Status (TPS)",
              url: "/forms/immigration-uscis-support?form=form-i-821",
            },
            {
              code: "I-864",
              title: "Affidavit of Support (Sponsorship)",
              url: "/forms/immigration-uscis-support?form=form-i-864",
            },
            {
              code: "N-400",
              title: "U.S. Citizenship (Naturalization)",
              url: "/forms/immigration-uscis-support?form=form-n-400",
            },
            {
              code: "N-600",
              title: "Certificate of Citizenship",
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
  const pathname = usePathname() ?? "/";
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
    <>
      <header
        className={cn(
          // Changed lg: → xl: so iPads (768–1279px) always get the mobile drawer
          "sticky top-0 z-50 w-full h-16 md:h-[72px] bg-white/95 backdrop-blur-md border-b transition-shadow duration-200",
          isScrolled ? "border-slate-200 shadow-xs" : "border-slate-200/70",
        )}
      >
      <div className="container max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8">
        {/* ── Changed lg: → xl: throughout the desktop nav ── */}
        <nav className="flex h-full items-center justify-between xl:grid xl:grid-cols-3">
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
                <DesktopDropdown
                  key={item.title}
                  item={item}
                  pathname={pathname}
                />
              ))}
            </ul>
          </div>

          {/* User Auth — xl+ only */}
          <div className="hidden xl:flex justify-end items-center gap-3">
            {isLoading ? (
              <Skeleton className="h-9 w-24 rounded-lg" />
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
                  className="text-sm font-medium text-slate-700 hover:text-slate-950 hover:bg-slate-100/70 px-3.5 py-2 rounded-lg transition-colors cursor-pointer"
                >
                  Log in
                </Link>
                <Link
                  href={auth.signup.url}
                  className="bg-blue-700 text-white text-sm font-semibold cursor-pointer px-4 py-2 rounded-lg hover:bg-blue-800 transition-colors shadow-2xs"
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
              className="p-2.5 text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="size-5" />
            </button>
          </div>
        </nav>
      </div>
      </header>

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
          "fixed inset-y-0 right-0 h-dvh w-full max-w-sm bg-white border-l border-slate-200 shadow-2xl transition-transform duration-300 ease-out xl:hidden z-[101]",
          isMobileMenuOpen
            ? "translate-x-0 visible"
            : "translate-x-full invisible pointer-events-none",
        )}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
            <Link href={logo.url} onClick={closeMobileMenu}>
              <Image
                src={logo.src}
                width={128}
                height={40}
                className="w-24 h-auto"
                alt={logo.alt}
              />
            </Link>
            <button
              type="button"
              onClick={closeMobileMenu}
              className="p-2.5 text-slate-500 bg-slate-50 border border-slate-200/80 rounded-lg hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
              aria-label="Close menu"
            >
              <X className="size-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto overscroll-contain p-4 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            <ul className="space-y-1">
              {menu.map((item) => {
                const isItemOpen = openMobileMenus.includes(item.title);
                return (
                  <li key={item.title} className="py-0.5">
                    {item.items ? (
                      <div className="space-y-1">
                        <button
                          type="button"
                          onClick={() => toggleMobileMenu(item.title)}
                          aria-expanded={isItemOpen}
                          className={cn(
                            "flex items-center justify-between w-full px-3.5 py-3 rounded-xl transition-colors cursor-pointer touch-manipulation",
                            isItemOpen
                              ? "bg-blue-50 text-blue-700"
                              : "text-slate-900 hover:bg-slate-100",
                          )}
                        >
                          <span className="text-base font-semibold">
                            {item.title}
                          </span>
                          <ChevronDown
                            className={cn(
                              "size-4 text-slate-400 transition-transform duration-200",
                              isItemOpen && "rotate-180 text-blue-600",
                            )}
                          />
                        </button>

                        {isItemOpen && (
                          <ul className="mt-1 space-y-1 px-1.5">
                            {item.items.map((subItem) => {
                              const isSubOpen = openMobileMenus.includes(
                                subItem.title,
                              );
                              return (
                                <li key={subItem.title}>
                                  {subItem.items ? (
                                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 overflow-hidden my-1">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          toggleMobileMenu(subItem.title)
                                        }
                                        aria-expanded={isSubOpen}
                                        className="flex items-center justify-between gap-2 w-full p-3.5 text-left cursor-pointer touch-manipulation"
                                      >
                                        <div className="flex items-center gap-3 min-w-0">
                                          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                                            {subItem.icon}
                                          </div>
                                          <div className="min-w-0">
                                            <span className="block text-sm font-semibold text-slate-900">
                                              {subItem.title}
                                            </span>
                                            <span className="inline-block mt-0.5 rounded-full bg-blue-100/80 px-2 py-0.5 text-[11px] font-medium text-blue-700">
                                              {subItem.items.length} forms
                                            </span>
                                          </div>
                                        </div>
                                        <ChevronRight
                                          className={cn(
                                            "size-4 text-slate-400 transition-transform shrink-0",
                                            isSubOpen && "rotate-90 text-blue-600",
                                          )}
                                        />
                                      </button>
                                      {isSubOpen && (
                                        <div className="border-t border-slate-200/80 bg-white p-1.5 space-y-0.5">
                                          {subItem.items.map((deep) => (
                                            <Link
                                              key={deep.title}
                                              href={deep.url}
                                              onClick={closeMobileMenu}
                                              className="flex items-center gap-3 min-h-[44px] px-2.5 py-2 rounded-lg transition-colors hover:bg-blue-100 active:bg-blue-100 touch-manipulation"
                                            >
                                              {deep.code && (
                                                <span className="w-14 shrink-0 text-center rounded-md border border-blue-200/80 bg-blue-50 px-1.5 py-0.5 text-[11px] font-semibold tracking-wide text-blue-800">
                                                  {deep.code}
                                                </span>
                                              )}
                                              <span className="min-w-0 flex-1 text-xs font-medium text-slate-800 leading-snug">
                                                {deep.title}
                                              </span>
                                            </Link>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  ) : (
                                    <Link
                                      href={subItem.url}
                                      onClick={closeMobileMenu}
                                      className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-100 active:bg-slate-100 transition-colors touch-manipulation"
                                    >
                                      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                                        {subItem.icon}
                                      </div>
                                      <div className="min-w-0">
                                        <div className="text-sm font-semibold text-slate-900">
                                          {subItem.title}
                                        </div>
                                        {subItem.description && (
                                          <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                                            {subItem.description}
                                          </p>
                                        )}
                                      </div>
                                    </Link>
                                  )}
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>
                    ) : (
                      <Link
                        href={item.url}
                        onClick={closeMobileMenu}
                        className="block px-3.5 py-3 text-base font-semibold text-slate-900 rounded-xl hover:bg-slate-100 transition-colors touch-manipulation"
                      >
                        {item.title}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] border-t border-slate-200 bg-slate-50/80">
            {user ? (
              <div className="grid grid-cols-1 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    router.push("/dashboard");
                    closeMobileMenu();
                  }}
                  className="flex items-center justify-center gap-2 w-full p-3 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 shadow-2xs hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <LayoutDashboard className="size-4 text-blue-600" /> Dashboard
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center justify-center gap-2 w-full p-3 bg-red-50 text-red-600 rounded-xl text-sm font-semibold hover:bg-red-100 transition-colors cursor-pointer"
                >
                  <LogOut className="size-4" /> Log out
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                <Link
                  href={auth.login.url}
                  onClick={closeMobileMenu}
                  className="flex items-center justify-center p-3 border border-slate-200 bg-white rounded-xl text-sm font-semibold text-slate-800 shadow-2xs hover:bg-slate-50 transition-colors"
                >
                  Log in
                </Link>
                <Link
                  href={auth.signup.url}
                  onClick={closeMobileMenu}
                  className="flex items-center justify-center p-3 bg-blue-700 text-white rounded-xl text-sm font-semibold hover:bg-blue-800 transition-colors"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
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
  const firstName =
    user?.name?.trim().split(/\s+/)[0] ||
    user?.email?.split("@")[0] ||
    "Account";
  const avatarSrc = user?.image
    ? optimizeCloudinaryUrl(user.image, 96)
    : undefined;

  useEffect(() => {
    const handler = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    };
    const keyHandler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", handler);
    document.addEventListener("keydown", keyHandler);
    return () => {
      document.removeEventListener("pointerdown", handler);
      document.removeEventListener("keydown", keyHandler);
    };
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full border border-slate-200/90 bg-white py-1 pl-1 pr-2.5 hover:border-slate-300 hover:bg-slate-50 transition-colors cursor-pointer"
        aria-expanded={open}
        aria-label="User menu"
      >
        <div className="h-8 w-8 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-700 font-semibold text-xs overflow-hidden">
          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt="Avatar"
              className="h-full w-full object-cover object-top"
            />
          ) : (
            getInitials(user?.name || user?.email || "")
          )}
        </div>
        <span className="text-sm font-medium text-slate-700 max-w-[120px] truncate">
          {firstName}
        </span>
        <ChevronDown
          className={cn(
            "size-3.5 text-slate-400 transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </button>

      {open && (
        <div className="absolute right-0 top-full pt-2 z-50">
          <div className="w-56 bg-white rounded-xl shadow-lg shadow-slate-900/8 border border-slate-200/90 p-1.5">
            <div className="px-2.5 py-2 border-b border-slate-100 mb-1">
              <p className="text-sm font-semibold text-slate-900 truncate">
                {user.name || "Account"}
              </p>
              {user.email && (
                <p className="text-xs text-slate-500 truncate">{user.email}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                router.push("/dashboard");
                setOpen(false);
              }}
              className="flex items-center gap-2.5 w-full cursor-pointer px-2.5 py-2 text-sm font-medium text-slate-700 hover:text-slate-950 hover:bg-slate-100/80 rounded-lg transition-colors"
            >
              <LayoutDashboard className="size-4 text-blue-600" /> Dashboard
            </button>
            <button
              type="button"
              onClick={() => {
                handleLogout();
                setOpen(false);
              }}
              className="flex items-center gap-2.5 w-full cursor-pointer px-2.5 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <LogOut className="size-4" /> Log out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export { Navbar };
