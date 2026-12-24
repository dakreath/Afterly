"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";
import { ArrowLeftRight, Bell, GraduationCap, HeartHandshake, Megaphone, MessageCircle, MessagesSquare, Plus } from "lucide-react";
import { useDemo } from "@/components/demo-provider";
import { Avatar } from "@/components/ui/avatar";
import { displayName } from "@/lib/names";
import { playIncomingSound } from "@/components/ui/use-typing-sounds";
import type { ReactNode } from "react";

const navigation = [
  { href: "/", label: "Requests", icon: MessagesSquare },
  { href: "/ask", label: "Ask for help", icon: Plus },
  { href: "/students", label: "Students", icon: GraduationCap },
  { href: "/chats", label: "My chats", icon: MessageCircle },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/contributions", label: "Contributions", icon: HeartHandshake },
];

/** The current page's name for the top bar breadcrumb, matching the menu labels. */
function pageName(pathname: string) {
  if (pathname === "/" || pathname.startsWith("/requests/")) return "Requests";
  if (pathname === "/profile") return "Profile";
  if (pathname === "/feedback") return "Feedback";
  return navigation.find(({ href }) => href !== "/" && (pathname === href || pathname.startsWith(`${href}/`)))?.label;
}

function AppShellContent({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { currentUser, unreadCount, ready } = useDemo();
  // A soft water-drop sound when a new notification comes in (not on page load or account switch).
  const seenRef = useRef<{ userId: string; count: number } | null>(null);
  useEffect(() => {
    if (!ready) return;
    const seen = seenRef.current;
    seenRef.current = { userId: currentUser.id, count: unreadCount };
    if (seen?.userId === currentUser.id && unreadCount > seen.count) playIncomingSound();
  }, [ready, currentUser.id, unreadCount]);
  const isAuthPage = pathname === "/join" || pathname === "/signin";

  if (!ready) {
    return (
      <div className="boot-screen" aria-label="Loading Openhour">
        <span className="brand-mark">O</span>
        <span>Loading Openhour</span>
      </div>
    );
  }

  if (isAuthPage) {
    return <main className="auth-layout">{children}</main>;
  }

  return (
    <div className="app-frame">
      <aside className="sidebar">
        <Link className="brand-lockup" href="/" aria-label="Openhour Requests">
          <span className="brand-mark">O</span>
          <span className="brand-name">Openhour</span>
        </Link>
        <nav className="side-nav" aria-label="Main navigation">
          {navigation.map(({ href, label, icon: Icon }) => {
            const active = href === "/" ? pathname === "/" || pathname.startsWith("/requests/") : pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                aria-current={active ? "page" : undefined}
                className={`nav-link${active ? " is-active" : ""}`}
                href={href}
                key={href}
              >
                <Icon size={18} strokeWidth={1.8} />
                <span>{label}</span>
                {href === "/notifications" && unreadCount > 0 ? (
                  <span className="nav-count">{unreadCount}</span>
                ) : null}
              </Link>
            );
          })}
        </nav>
        <Link
          aria-current={pathname === "/feedback" ? "page" : undefined}
          className={`nav-link sidebar-feedback${pathname === "/feedback" ? " is-active" : ""}`}
          href="/feedback"
        >
          <Megaphone size={18} strokeWidth={1.8} />
          <span>Send feedback</span>
        </Link>
        <div className="sidebar-bottom">
          <Link aria-current={pathname === "/profile" ? "page" : undefined} className="sidebar-profile" href="/profile" title="Your profile">
            <Avatar name={displayName(currentUser)} photo={currentUser.photo} size="small" />
            <span className="sidebar-user">
              <strong>{displayName(currentUser)}</strong>
              <span>Demo account</span>
            </span>
          </Link>
          <Link aria-label="Switch demo account" className="sidebar-switch" href="/signin" title="Switch demo account">
            <ArrowLeftRight size={16} strokeWidth={1.8} />
          </Link>
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <nav aria-label="Breadcrumb" className="topbar-context">
            <span className="context-dot" />
            <span>Peer course help</span>
            {pageName(pathname) ? (
              <>
                <span aria-hidden="true">/</span>
                <span aria-current="page" className="topbar-page">{pageName(pathname)}</span>
              </>
            ) : null}
          </nav>
          <div className="topbar-actions">
            <Link
              aria-current={pathname === "/feedback" ? "page" : undefined}
              aria-label="Send feedback"
              className="topbar-notifications topbar-feedback"
              href="/feedback"
            >
              <Megaphone size={19} strokeWidth={1.8} />
            </Link>
            {/* Phones only: Students has no room in the bottom bar. */}
            <Link
              aria-current={pathname === "/students" ? "page" : undefined}
              aria-label="Students"
              className="topbar-notifications topbar-feedback"
              href="/students"
            >
              <GraduationCap size={19} strokeWidth={1.8} />
            </Link>
            <Link className="topbar-profile" href="/profile" aria-label="Your profile">
              <Avatar name={displayName(currentUser)} photo={currentUser.photo} size="small" />
            </Link>
          </div>
        </header>
        <main className="page-content">
          {children}
        </main>
      </div>

      <nav className="mobile-nav" aria-label="Mobile navigation">
        {navigation.filter(({ href }) => href !== "/students").map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" || pathname.startsWith("/requests/") : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              aria-current={active ? "page" : undefined}
              className={`mobile-nav-link${active ? " is-active" : ""}`}
              href={href}
              key={href}
              title={label}
            >
              <span className="mobile-icon-wrap">
                <Icon size={20} strokeWidth={1.8} />
                {href === "/notifications" && unreadCount > 0 ? <span className="mobile-count-dot" /> : null}
              </span>
              <span>{label === "Ask for help" ? "Ask" : label === "My chats" ? "Chats" : label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="boot-screen">Loading Openhour</div>}>
      <AppShellContent>{children}</AppShellContent>
    </Suspense>
  );
}