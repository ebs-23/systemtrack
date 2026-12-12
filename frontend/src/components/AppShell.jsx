"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeftRight,
  BarChart3,
  Bell,
  ChevronDown,
  Database,
  Laptop,
  LayoutDashboard,
  LogOut,
  Menu,
  Monitor,
  PanelLeftClose,
  PanelLeftOpen,
  PlusCircle,
  Search,
  Settings,
  ShieldAlert,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { dashboardApi } from "@/services/api";
import CommandSearchModal from "./CommandSearchModal";
import LoadingSpinner from "./LoadingSpinner";
import ThemeToggle from "./ThemeToggle";

const NAV_SECTIONS = [
  {
    label: "Overview",
    items: [
      { href: "/", label: "Dashboard", icon: LayoutDashboard },
      { href: "/inventory", label: "Computer Inventory", icon: Laptop },
      { href: "/systems/new", label: "Register Computer", icon: PlusCircle },
    ],
  },
  {
    label: "Operations",
    items: [
      { href: "/employees", label: "Employees", icon: Users },
      { href: "/assignments", label: "Assignments", icon: ArrowLeftRight },
      { href: "/maintenance", label: "Maintenance", icon: Wrench },
    ],
  },
  {
    label: "Intelligence",
    items: [
      { href: "/reports", label: "Reports & Analytics", icon: BarChart3 },
      { href: "/settings", label: "Settings", icon: Settings },
    ],
  },
];

function getInitials(user) {
  const first = user?.first_name?.[0] || user?.username?.[0] || "A";
  const last = user?.last_name?.[0] || "";
  return `${first}${last}`.toUpperCase();
}

export default function AppShell({ title, subtitle, actions, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [alerts, setAlerts] = useState([]);

  const notifRef = useRef(null);
  const userMenuRef = useRef(null);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!user) return;
    let active = true;
    dashboardApi
      .getStats()
      .then((data) => {
        if (!active) return;
        setAlerts(data?.warranty_watchlist || data?.warranty_expiring_soon || []);
      })
      .catch(() => {
        if (active) setAlerts([]);
      });
    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  if (loading || !user) {
    return <LoadingSpinner fullPage label="Verifying administrator session..." />;
  }

  const isActive = (href) => {
    if (href === "/") return pathname === "/";
    if (href === "/inventory") {
      return (
        pathname === "/inventory" ||
        (pathname.startsWith("/systems/") && pathname !== "/systems/new")
      );
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const displayName = user.first_name
    ? `${user.first_name} ${user.last_name || ""}`.trim()
    : user.username;

  return (
    <div className="flex min-h-screen bg-slate-100/70 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-slate-800 bg-[#0b1120] text-slate-200 transition-all duration-200 lg:static lg:translate-x-0 ${
          collapsed ? "lg:w-[72px]" : "w-60"
        } ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        {/* Brand */}
        <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-4">
          <Link
            href="/"
            className={`flex items-center gap-2.5 overflow-hidden ${
              collapsed ? "lg:justify-center lg:w-full" : ""
            }`}
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Monitor className="h-4 w-4" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="text-sm font-semibold tracking-tight text-white">
                  SysTrack IT
                </p>
                <p className="truncate text-[11px] text-slate-400">
                  IT Asset Management
                </p>
              </div>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {NAV_SECTIONS.map((section) => (
            <div key={section.label}>
              {!collapsed && (
                <p className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  {section.label}
                </p>
              )}
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      title={collapsed ? item.label : undefined}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex items-center gap-3 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors ${
                        collapsed ? "lg:justify-center" : ""
                      } ${
                        active
                          ? "bg-blue-600 text-white"
                          : "text-slate-400 hover:bg-slate-800/70 hover:text-slate-100"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer Status + Collapse */}
        <div className="border-t border-slate-800/80 p-3 space-y-2">
          {!collapsed && (
            <div className="flex items-center gap-2.5 rounded-lg bg-slate-900/90 px-3 py-2 text-xs ring-1 ring-slate-800">
              <Database className="h-4 w-4 shrink-0 text-slate-400" />
              <div className="min-w-0">
                <p className="truncate font-medium text-slate-200">
                  SysTrack DB
                </p>
                <p className="flex items-center gap-1.5 text-[11px] text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  PostgreSQL Online
                </p>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="hidden w-full items-center justify-center gap-2 rounded-lg border border-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-400 transition-colors hover:bg-slate-800/70 hover:text-slate-200 lg:flex"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <>
                <PanelLeftClose className="h-3.5 w-3.5" />
                <span>Collapse</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/95 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-base font-bold tracking-tight text-slate-900 dark:text-white sm:text-lg">
                {title}
              </h1>
              {subtitle && (
                <p className="hidden truncate text-xs text-slate-500 dark:text-slate-400 sm:block">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Global Ctrl+K Command Search Trigger */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-500 transition-colors hover:border-slate-300 hover:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:border-slate-600 md:inline-flex"
            >
              <Search className="h-3.5 w-3.5 text-slate-400" />
              <span className="w-44 text-left truncate">
                Search systems, employees...
              </span>
              <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-500 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-300">
                Ctrl K
              </kbd>
            </button>

            {actions}

            {/* Notification Bell */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                className="relative rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                aria-label="Warranty notifications"
              >
                <Bell className="h-4 w-4" />
                {alerts.length > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                    {alerts.length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900">
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5 dark:border-slate-800">
                    <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      Warranty Alerts ({alerts.length})
                    </span>
                    <Link
                      href="/reports"
                      onClick={() => setNotifOpen(false)}
                      className="text-[11px] font-medium text-blue-600 hover:underline dark:text-blue-400"
                    >
                      Reports
                    </Link>
                  </div>
                  <div className="max-h-72 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800">
                    {alerts.length ? (
                      alerts.map((item) => {
                        const expired =
                          typeof item.days_remaining === "number" &&
                          item.days_remaining < 0;
                        return (
                          <Link
                            key={item.id}
                            href={`/systems/${item.id}`}
                            onClick={() => setNotifOpen(false)}
                            className="flex items-start gap-2.5 px-4 py-2.5 text-xs hover:bg-slate-50 dark:hover:bg-slate-800"
                          >
                            <ShieldAlert
                              className={`mt-0.5 h-4 w-4 shrink-0 ${
                                expired ? "text-rose-500" : "text-amber-500"
                              }`}
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-semibold text-slate-900 dark:text-slate-100">
                                {item.computer_name} ({item.system_id})
                              </p>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                {expired
                                  ? `Expired ${Math.abs(item.days_remaining)}d ago`
                                  : typeof item.days_remaining === "number"
                                  ? `Expires in ${item.days_remaining} days`
                                  : `Expires ${item.warranty_expiry_date}`}
                              </p>
                            </div>
                          </Link>
                        );
                      })
                    ) : (
                      <p className="px-4 py-6 text-center text-xs text-slate-400">
                        All hardware warranties are healthy.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            <ThemeToggle compact />

            {/* User Dropdown */}
            <div className="relative" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => setUserMenuOpen((o) => !o)}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white py-1 pl-1.5 pr-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-blue-600 text-[11px] font-bold text-white">
                  {getInitials(user)}
                </span>
                <span className="hidden max-w-28 truncate sm:inline">
                  {displayName}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-52 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                  <div className="border-b border-slate-100 px-3.5 py-2 dark:border-slate-800">
                    <p className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {displayName}
                    </p>
                    <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {user.email || "IT Administrator"}
                    </p>
                  </div>
                  <Link
                    href="/settings"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 px-3.5 py-2 text-xs text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <Settings className="h-3.5 w-3.5" />
                    Settings & Security
                  </Link>
                  <button
                    type="button"
                    onClick={logout}
                    className="flex w-full items-center gap-2 px-3.5 py-2 text-left text-xs text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1600px] flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>

      <CommandSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
      />
    </div>
  );
}
