"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  ChevronRight,
  Command,
  Globe,
  LogOut,
  Maximize2,
  Menu,
  Minimize2,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Sun,
  X,
} from "lucide-react";
import { useEnterprise } from "@/context/EnterpriseContext";
import { useLanguage } from "@/context/LanguageContext";
import { CommitteeAccount } from "@/types/enterprise";

export interface SidebarNavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  badge?: number;
}

export interface SidebarNavGroup {
  group: string;
  items: SidebarNavItem[];
}

interface DashboardShellProps {
  title: string;
  portalLabel: string;
  navGroups: SidebarNavGroup[];
  activeTab: string;
  onSelectTab: (id: string) => void;
  account: CommitteeAccount;
  viewingId?: string;
  onSwitchAccount?: (id: string) => void;
  children: React.ReactNode;
}

export function DashboardShell({
  title,
  portalLabel,
  navGroups,
  activeTab,
  onSelectTab,
  account,
  viewingId,
  onSwitchAccount,
  children,
}: DashboardShellProps) {
  const router = useRouter();
  const { state, darkMode, toggleDarkMode, setActiveAccountById, updateState } =
    useEnterprise();
  const { language, setLanguage } = useLanguage();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const allItems = navGroups.flatMap((g) => g.items);
  const activeItem = allItems.find((i) => i.id === activeTab);

  const myNotifications = state.notifications.filter(
    (n) => n.recipientId === "all" || n.recipientId === account.id
  );
  const unreadCount = myNotifications.filter((n) => !n.read).length;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((o) => !o);
      } else if (e.key === "Escape") {
        setCommandOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const handleLogout = () => {
    setActiveAccountById(null);
    router.push("/login");
  };

  const filteredCommands = allItems.filter((item) =>
    item.label.toLowerCase().includes(commandQuery.trim().toLowerCase())
  );

  const bgMain = darkMode
    ? "bg-[#030B17] text-white"
    : "bg-[#F3F6F9] text-[#232F3E]";
  const bgSidebar = darkMode
    ? "bg-[#071426] border-white/10 text-white"
    : "bg-[#232F3E] border-white/10 text-white";
  const bgTopbar = darkMode
    ? "bg-[#071426]/95 border-white/10 text-white"
    : "bg-white/95 border-[#232F3E]/10 text-[#232F3E]";

  return (
    <div className={`min-h-screen flex ${bgMain}`}>
      {/* Desktop Collapsible AWS Navy Sidebar */}
      <aside
        className={`hidden lg:flex flex-col border-r shrink-0 transition-all duration-200 ${bgSidebar} ${
          collapsed ? "w-20" : "w-68"
        }`}
      >
        <div className="h-16 px-4 border-b border-white/10 flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center gap-2.5 min-w-0">
            <div className="relative w-9 h-9 shrink-0">
              <Image
                src="/images/aws-sbc-logo.png"
                alt="AWS SBC Logo"
                fill
                sizes="36px"
                className="object-contain"
              />
            </div>
            {!collapsed && (
              <div className="min-w-0 leading-tight">
                <div className="text-xs font-extrabold text-white truncate">
                  AWS Builder Club
                </div>
                <div className="text-[10px] font-semibold text-[#FF9900] truncate">
                  {portalLabel}
                </div>
              </div>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="p-1.5 rounded-lg text-[#B6C2D1] hover:text-white hover:bg-white/10 cursor-pointer"
            aria-label="Toggle sidebar"
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4 px-2.5 space-y-5">
          {navGroups.map((group) => (
            <div key={group.group} className="space-y-1">
              {!collapsed && (
                <div className="px-3 text-[10px] font-bold uppercase tracking-widest text-[#B6C2D1]/65 mb-1.5">
                  {group.group}
                </div>
              )}
              {group.items.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectTab(item.id)}
                    title={collapsed ? item.label : undefined}
                    className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? "bg-[#FF9900] text-[#030B17]"
                        : "text-[#B6C2D1] hover:text-white hover:bg-white/8"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span className="shrink-0">{item.icon}</span>
                      {!collapsed && (
                        <span className="truncate">{item.label}</span>
                      )}
                    </span>
                    {!collapsed && item.badge !== undefined && item.badge > 0 && (
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                          isActive
                            ? "bg-[#030B17] text-white"
                            : "bg-[#0972D3] text-white"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        <div className="p-3 border-t border-white/10">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-white/5 hover:bg-[#D13212]/25 text-xs font-semibold text-[#B6C2D1] hover:text-white cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 pb-16 lg:pb-0">
        {/* Sticky Top Navigation */}
        <header
          className={`sticky top-0 z-30 h-16 px-4 sm:px-6 border-b backdrop-blur-md flex items-center justify-between gap-4 ${bgTopbar}`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-white/10 cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Breadcrumbs */}
            <div className="flex items-center gap-1.5 text-xs sm:text-sm min-w-0">
              <span className="font-bold text-[#FF9900] hidden sm:inline">
                {title}
              </span>
              <ChevronRight className="w-3.5 h-3.5 opacity-50 hidden sm:inline" />
              <span className="font-semibold truncate">
                {activeItem?.label || "Overview"}
              </span>
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Global Search / Ctrl+K */}
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className={`hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs cursor-pointer ${
                darkMode
                  ? "bg-[#030B17] border-white/15 text-[#B6C2D1] hover:border-[#00CFFF]"
                  : "bg-[#F3F6F9] border-[#232F3E]/15 text-[#232F3E]/70"
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              <span>Search...</span>
              <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-[10px] font-mono">
                Ctrl+K
              </kbd>
            </button>

            {/* Language Switch */}
            <button
              type="button"
              onClick={() => setLanguage(language === "en" ? "id" : "en")}
              className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1 cursor-pointer ${
                darkMode
                  ? "border-white/15 hover:bg-white/5"
                  : "border-[#232F3E]/15 hover:bg-[#F3F6F9]"
              }`}
              title="Switch Language"
            >
              <Globe className="w-3.5 h-3.5 text-[#00CFFF]" />
              <span>{language.toUpperCase()}</span>
            </button>

            {/* Dark/Light Toggle */}
            <button
              type="button"
              onClick={toggleDarkMode}
              className={`p-2 rounded-lg border cursor-pointer ${
                darkMode
                  ? "border-white/15 hover:bg-white/5 text-[#FF9900]"
                  : "border-[#232F3E]/15 hover:bg-[#F3F6F9] text-[#232F3E]"
              }`}
              aria-label="Toggle dark/light mode"
            >
              {darkMode ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            {/* Fullscreen */}
            <button
              type="button"
              onClick={toggleFullscreen}
              className={`hidden sm:flex p-2 rounded-lg border cursor-pointer ${
                darkMode
                  ? "border-white/15 hover:bg-white/5"
                  : "border-[#232F3E]/15 hover:bg-[#F3F6F9]"
              }`}
              aria-label="Toggle fullscreen"
            >
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
            </button>

            {/* Notification Center */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setProfileOpen(false);
                }}
                className={`relative p-2 rounded-lg border cursor-pointer ${
                  darkMode
                    ? "border-white/15 hover:bg-white/5"
                    : "border-[#232F3E]/15 hover:bg-[#F3F6F9]"
                }`}
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#FF9900] text-[#030B17] text-[10px] font-extrabold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div
                  className={`absolute right-0 mt-2 w-80 rounded-2xl border shadow-2xl p-4 space-y-3 z-50 ${
                    darkMode
                      ? "bg-[#071426] border-white/15 text-white"
                      : "bg-white border-[#232F3E]/15 text-[#232F3E]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider">
                      Notifications
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateState((prev) => ({
                          ...prev,
                          notifications: prev.notifications.map((n) => ({
                            ...n,
                            read: true,
                          })),
                        }))
                      }
                      className="text-[11px] text-[#00CFFF] hover:underline cursor-pointer"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-64 overflow-y-auto space-y-2">
                    {myNotifications.length === 0 ? (
                      <p className="text-xs opacity-70 py-4 text-center">
                        No notifications yet.
                      </p>
                    ) : (
                      myNotifications.slice(0, 8).map((n) => (
                        <div
                          key={n.id}
                          className={`p-2.5 rounded-xl text-xs border ${
                            n.read
                              ? "opacity-70 border-white/5"
                              : "border-[#FF9900]/40 bg-[#FF9900]/10"
                          }`}
                        >
                          <div className="font-bold">{n.title}</div>
                          <div className="opacity-80 mt-0.5">{n.message}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((o) => !o);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 p-1 pr-2 rounded-full border border-white/15 hover:border-[#FF9900] cursor-pointer"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={account.portraitUrl}
                  alt={account.fullName}
                  className="w-7 h-7 rounded-full object-cover object-top"
                />
                <span className="hidden sm:inline text-xs font-bold truncate max-w-[120px]">
                  {account.fullName}
                </span>
              </button>

              {profileOpen && (
                <div
                  className={`absolute right-0 mt-2 w-72 rounded-2xl border shadow-2xl p-4 space-y-3 z-50 ${
                    darkMode
                      ? "bg-[#071426] border-white/15 text-white"
                      : "bg-white border-[#232F3E]/15 text-[#232F3E]"
                  }`}
                >
                  <div className="flex items-center gap-3 pb-3 border-b border-white/10">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={account.portraitUrl}
                      alt={account.fullName}
                      className="w-11 h-11 rounded-xl object-cover object-top"
                    />
                    <div className="min-w-0">
                      <div className="font-bold text-sm truncate">
                        {account.fullName}
                      </div>
                      <div className="text-xs text-[#FF9900] truncate">
                        {account.position}
                      </div>
                      <div className="text-[10px] font-mono opacity-70">
                        {account.id}
                      </div>
                    </div>
                  </div>

                  {onSwitchAccount && account.accessLevel === "super_admin" && (
                    <div className="space-y-1">
                      <div className="text-[10px] uppercase font-bold opacity-65">
                        President View: Inspect Officer Dashboard
                      </div>
                      <select
                        value={viewingId || account.id}
                        onChange={(e) => onSwitchAccount(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#030B17] text-white border border-white/15 text-xs"
                      >
                        {state.committee.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.fullName} — {c.position}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="flex flex-col gap-1.5 text-xs">
                    <Link
                      href="/"
                      className="px-3 py-2 rounded-lg hover:bg-white/10 font-semibold"
                    >
                      Public Website
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="px-3 py-2 rounded-lg hover:bg-[#D13212]/20 text-left font-semibold text-red-400 cursor-pointer"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Drawer */}
      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 lg:hidden flex"
          onClick={() => setMobileDrawerOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-72 h-full overflow-y-auto p-4 space-y-4 ${bgSidebar}`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <span className="font-bold text-sm">{portalLabel}</span>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {navGroups.map((group) => (
              <div key={group.group} className="space-y-1">
                <div className="px-2 text-[10px] font-bold uppercase tracking-wider text-[#B6C2D1]/65">
                  {group.group}
                </div>
                {group.items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectTab(item.id);
                      setMobileDrawerOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold ${
                      activeTab === item.id
                        ? "bg-[#FF9900] text-[#030B17]"
                        : "text-[#B6C2D1] hover:text-white"
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile quick navigation"
        className={`lg:hidden fixed bottom-0 inset-x-0 z-30 h-14 border-t flex items-center justify-around px-2 ${bgTopbar}`}
      >
        {allItems.slice(0, 5).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectTab(item.id)}
            className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold px-2 py-1 rounded-lg ${
              activeTab === item.id ? "text-[#FF9900]" : "opacity-75"
            }`}
          >
            {item.icon}
            <span className="truncate max-w-[60px]">{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Ctrl + K Command Palette */}
      {commandOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-start justify-center pt-20 p-4"
          onClick={() => setCommandOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-[#071426] border border-white/15 text-white shadow-2xl overflow-hidden"
          >
            <div className="p-3 border-b border-white/10 flex items-center gap-2.5">
              <Command className="w-4 h-4 text-[#FF9900]" />
              <input
                type="text"
                autoFocus
                value={commandQuery}
                onChange={(e) => setCommandQuery(e.target.value)}
                placeholder="Jump to module..."
                className="flex-1 bg-transparent text-sm focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setCommandOpen(false)}
                className="text-xs text-[#B6C2D1]"
              >
                ESC
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto p-2 space-y-1">
              {filteredCommands.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectTab(item.id);
                    setCommandOpen(false);
                    setCommandQuery("");
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm hover:bg-white/10 text-left cursor-pointer"
                >
                  <span className="text-[#FF9900]">{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
