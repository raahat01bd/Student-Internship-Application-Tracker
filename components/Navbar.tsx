"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import { useEffect, useState, useRef, useCallback } from "react";

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  href: string;
  type: "info" | "success" | "warning" | "danger";
  time: string;
}

export default function Navbar() {
  const { data: session, status, update } = useSession();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [readIds, setReadIds] = useState<string[]>([]);
  const notifRef = useRef<HTMLDivElement>(null);

  const isAuthPage = pathname === "/login" || pathname === "/register";

  useEffect(() => {
    if (!isAuthPage && status === "unauthenticated") {
      update();
    }
  }, [isAuthPage, status, update]);

  const fetchNotifications = useCallback(() => {
    if (!session || isAuthPage) return;
    fetch("/api/notifications", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { notifications: [] }))
      .then((data) => setNotifications(data.notifications || []))
      .catch(() => {});
  }, [session, isAuthPage]);

  useEffect(() => {
    if (!session || isAuthPage) return;

    queueMicrotask(() => {
      try {
        const saved = localStorage.getItem(`interntrack_read_${session.user.id}`);
        if (saved) setReadIds(JSON.parse(saved));
      } catch {}
    });

    fetchNotifications();

    const interval = setInterval(fetchNotifications, 15000);
    const onFocus = () => fetchNotifications();
    window.addEventListener("focus", onFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [session, isAuthPage, pathname, fetchNotifications]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (isAuthPage) return null;

  if (status === "loading") {
    return (
      <div className="h-16 bg-slate-900 border-b border-slate-700/50 shadow-lg sticky top-0 z-50"></div>
    );
  }

  if (!session) return null;

  const role = session.user?.role;
  const unreadCount = notifications.filter((n) => !readIds.includes(n.id)).length;

  const markAllRead = () => {
    const allIds = notifications.map((n) => n.id);
    setReadIds(allIds);
    try {
      localStorage.setItem(
        `interntrack_read_${session.user.id}`,
        JSON.stringify(allIds)
      );
    } catch {}
  };

  const navLinkClass = (path: string) => {
    const isActive = pathname === path;
    return `relative px-3 py-2 text-sm font-medium transition-colors duration-300 group ${
      isActive ? "text-white font-semibold" : "text-slate-300 hover:text-white"
    }`;
  };

  const Underline = ({ active }: { active?: boolean }) => (
    <span
      className={`absolute bottom-0 left-0 w-full h-0.5 bg-indigo-400 transform transition-transform duration-300 origin-left ${
        active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
      }`}
    ></span>
  );

  const links =
    role === "STUDENT"
      ? [
          { href: "/student", label: "Home" },
          { href: "/student/browse", label: "Browse Jobs" },
          { href: "/student/applications", label: "My Applications" },
          { href: "/student/profile", label: "My Profile" },
        ]
      : role === "RECRUITER"
      ? [
          { href: "/recruiter", label: "Dashboard" },
          { href: "/recruiter/post", label: "Post Internship" },
          { href: "/recruiter/profile", label: "Company Profile" },
        ]
      : role === "ADMIN"
      ? [
          { href: "/admin", label: "Admin Dashboard" },
          { href: "/admin/profile", label: "Overview & Profile" },
        ]
      : [];

  return (
    <nav className="sticky top-0 z-50 bg-slate-900/95 backdrop-blur-md border-b border-slate-700/50 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform duration-300">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                </svg>
              </div>
              <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400">
                InternTrack
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-2">
              {links.map((item) => (
                <Link key={item.href} href={item.href} className={navLinkClass(item.href)}>
                  {item.label}
                  <Underline active={pathname === item.href} />
                </Link>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => {
                  const next = !notifOpen;
                  setNotifOpen(next);
                  if (next) fetchNotifications();
                }}
                className="relative p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition"
                aria-label="Notifications"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                  />
                </svg>
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-50">
                  <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                    <span className="text-sm font-bold text-slate-800">
                      Notifications ({unreadCount} new)
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllRead}
                        className="text-xs text-indigo-600 font-semibold hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <p className="p-6 text-center text-sm text-slate-500">
                        No notifications right now.
                      </p>
                    ) : (
                      notifications.map((n) => {
                        const isUnread = !readIds.includes(n.id);
                        return (
                          <Link
                            key={n.id}
                            href={n.href}
                            onClick={() => {
                              if (isUnread) {
                                const next = [...readIds, n.id];
                                setReadIds(next);
                                try {
                                  localStorage.setItem(
                                    `interntrack_read_${session.user.id}`,
                                    JSON.stringify(next)
                                  );
                                } catch {}
                              }
                              setNotifOpen(false);
                            }}
                            className={`block p-3.5 hover:bg-slate-50 transition ${
                              isUnread ? "bg-indigo-50/40" : ""
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-xs font-bold text-slate-800">{n.title}</p>
                              {isUnread && (
                                <span className="w-2 h-2 rounded-full bg-indigo-600 shrink-0 mt-1" />
                              )}
                            </div>
                            <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
                            <p className="text-[10px] text-slate-400 mt-1">
                              {new Date(n.time).toLocaleString()}
                            </p>
                          </Link>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="hidden sm:flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm font-medium text-white">{session.user?.name}</p>
                <p className="text-xs text-indigo-400 font-semibold tracking-wider">{role}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-slate-800 border-2 border-indigo-500/50 flex items-center justify-center text-white font-bold shadow-inner overflow-hidden">
                {session.user?.image ? (
                  <img src={session.user.image} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  session.user?.name?.charAt(0).toUpperCase()
                )}
              </div>
            </div>
            <div className="h-6 w-px bg-slate-700 hidden sm:block"></div>
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="hidden sm:flex items-center gap-2 text-sm bg-slate-800 hover:bg-red-500/10 hover:text-red-400 text-slate-300 py-2 px-4 rounded-lg border border-slate-700 hover:border-red-500/50 transition-all duration-300"
            >
              Logout
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden text-slate-300 hover:text-white p-2 rounded-lg"
              aria-label="Toggle Menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={mobileOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
              </svg>
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden pb-4 space-y-1 border-t border-slate-800 pt-3">
            {links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`block px-3 py-2 rounded-lg text-sm font-medium ${
                  pathname === item.href ? "bg-indigo-600 text-white" : "text-slate-300 hover:bg-slate-800"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-red-400 hover:bg-slate-800"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}