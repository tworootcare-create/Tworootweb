import Link from "next/link";
import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  IBM_Plex_Mono,
  Montserrat,
} from "next/font/google";
import Image from "next/image";
import { AdminNav } from "./_components/AdminNav";
import { SignOutButton } from "./_components/SignOutButton";
import { AdminFeedbackProvider } from "./_components/ui";
import { getCurrentStaff } from "./_lib/session";
import "./globals.css";

// Brand fonts, with the headline serif kept for page titles only. Codes and
// numbers use the mono font (`font-mono`).
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: "600",
  variable: "--font-cormorant",
  display: "swap",
});
const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Palm & Pocket Admin",
  description: "Internal tools for running the Palm & Pocket store.",
};

const NAV_GROUPS = [
  {
    items: [{ label: "Dashboard", href: "/", icon: "LayoutDashboard" }],
  },
  {
    label: "Catalog",
    items: [
      { label: "Products", href: "/products", icon: "Package" },
      { label: "Categories", href: "/categories", icon: "Tags" },
      { label: "Inventory", href: "/inventory", icon: "Warehouse" },
    ],
  },
  {
    label: "Sales",
    items: [
      { label: "Orders", href: "/orders", icon: "ShoppingCart" },
      { label: "Returns", href: "/returns", icon: "Undo2" },
      { label: "COD money", href: "/cod-money", icon: "Banknote" },
      { label: "Invoices", href: "/invoices", icon: "Receipt" },
      { label: "Coupons and discounts", href: "/coupons", icon: "Ticket" },
      { label: "Customers", href: "/customers", icon: "UsersRound" },
      { label: "Messages", href: "/messages", icon: "Inbox" },
      {
        label: "Warranty claims",
        href: "/warranty-claims",
        icon: "ShieldCheck",
      },
    ],
  },
  {
    label: "Audience",
    items: [
      { label: "Launch list", href: "/launch-list", icon: "BellRing" },
      { label: "Insiders", href: "/insiders", icon: "Ticket" },
      { label: "Email", href: "/email", icon: "Send" },
      { label: "Newsletter", href: "/newsletter", icon: "Mail" },
      { label: "WhatsApp", href: "/whatsapp", icon: "MessageCircle" },
      { label: "Visitors", href: "/analytics", icon: "BarChart3" },
      { label: "Meta ads tracking", href: "/meta-tracking", icon: "Radar" },
    ],
  },
  {
    label: "Website content",
    items: [
      { label: "Blog posts", href: "/content/blog", icon: "Newspaper" },
      {
        label: "Homepage sections",
        href: "/content/homepage",
        icon: "FileText",
      },
      { label: "Site photos", href: "/content/photos", icon: "Images" },
      { label: "Site text", href: "/content/text", icon: "Type" },
      { label: "Legal pages", href: "/content/legal", icon: "Scale" },
      { label: "Reviews", href: "/reviews", icon: "Star" },
      {
        label: "Review placements",
        href: "/reviews/placements",
        icon: "LayoutList",
      },
    ],
  },
  {
    label: "Team and settings",
    items: [
      { label: "Staff", href: "/staff", icon: "UserCog" },
      { label: "Roles", href: "/roles", icon: "ShieldCheck" },
      { label: "Site settings", href: "/settings", icon: "Settings" },
      { label: "Text messages", href: "/sms", icon: "Smartphone" },
      { label: "Audit log", href: "/audit-log", icon: "ScrollText" },
      { label: "Data requests", href: "/dsr", icon: "FileSearch" },
    ],
  },
] as const;

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const staff = await getCurrentStaff();
  const staffName = staff?.name ?? null;

  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${montserrat.variable} ${ibmPlexMono.variable}`}
    >
      <body className="min-h-screen bg-brand-beige font-grotesk text-brand-blue">
        <AdminFeedbackProvider>
          {staffName ? (
            <div className="flex min-h-screen">
              <nav
                aria-label="Admin"
                className="sticky top-0 hidden h-screen w-52 shrink-0 flex-col justify-between gap-3 self-start bg-brand-blue p-3 text-brand-beige lg:flex"
              >
                <div className="admin-nav-scroll -mr-1.5 min-h-0 flex-1 overflow-y-auto pr-1.5">
                  <div className="mb-4 flex items-center gap-2 px-3 pt-1">
                    <Image
                      src="/images/brand/logo-white.svg"
                      alt="Palm & Pocket"
                      width={96}
                      height={60}
                      unoptimized
                    />
                  </div>
                  <AdminNav groups={NAV_GROUPS} />
                </div>
                <div className="flex shrink-0 items-center justify-between gap-2 border-t border-brand-beige/20 pt-3">
                  <Link
                    href="/account/password"
                    title="Change your password"
                    className="min-w-0 truncate px-1 text-xs text-brand-beige/80 underline-offset-2 hover:underline"
                  >
                    {staffName}
                  </Link>
                  <SignOutButton />
                </div>
              </nav>
              <div className="min-w-0 flex-1">
                <details className="border-b border-brand-blue/10 bg-brand-blue text-brand-beige lg:hidden">
                  <summary className="cursor-pointer px-4 py-3 font-display text-sm font-semibold uppercase">
                    Palm & Pocket Admin menu
                  </summary>
                  <div className="max-h-[70vh] overflow-y-auto p-3">
                    <AdminNav groups={NAV_GROUPS} />
                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-brand-beige/20 pt-3">
                      <Link
                        href="/account/password"
                        className="truncate text-xs underline-offset-2 hover:underline"
                      >
                        {staffName}, change password
                      </Link>
                      <SignOutButton />
                    </div>
                  </div>
                </details>
                <div className="mx-auto w-full max-w-[96rem] px-4 py-4 lg:px-6 lg:py-5">
                  {children}
                </div>
              </div>
            </div>
          ) : (
            children
          )}
        </AdminFeedbackProvider>
      </body>
    </html>
  );
}
