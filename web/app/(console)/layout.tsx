"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Package, 
  FileText, 
  BarChart3, 
  Clock, 
  Settings, 
  Cloud,
  ChevronRight
} from "lucide-react";
import { ShopProvider, useShop } from "../../lib/ShopContext";
import { UserButton, useUser } from "@clerk/nextjs";
import Logo from "../../components/Logo";

function ConsoleLayoutContent({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user: clerkUser } = useUser();
  const { user, shops, activeShop, setActiveShop } = useShop();

  const navigation = [
    { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { name: "Inventory", href: "/inventory", icon: Package },
    { name: "Bills & Sales", href: "/bills", icon: FileText },
    { name: "Reports", href: "/reports", icon: BarChart3 },
    { name: "Settings", href: "/settings", icon: Settings },
  ];

  // If user is platform admin, allow accessing the admin queue tab
  if (user?.role === "app_admin") {
    navigation.splice(4, 0, { name: "Verification Queue", href: "/admin", icon: Clock });
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans flex">
      {/* Side Navigation Bar */}
      <aside className="w-64 bg-slate-950 text-slate-400 flex flex-col justify-between p-6 border-r border-slate-900 shrink-0 select-none">
        <div className="flex flex-col gap-8">
          {/* Logo */}
          <Link 
            href="/"
            className="flex items-center group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green-light/50 rounded-xl p-1 transition-all"
          >
            <Logo className="h-8" colorClass="url(#logoGrad)" />
          </Link>

          {/* Shop Switcher */}
          {shops.length > 1 ? (
            <div className="flex flex-col gap-2">
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider pl-1">Active Shop</span>
              <select
                value={activeShop?.id || ""}
                onChange={(e) => {
                  const found = shops.find((s) => s.id === e.target.value);
                  if (found) setActiveShop(found);
                }}
                className="bg-slate-900/60 border border-slate-800/80 text-white rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-brand-green-light w-full transition-all cursor-pointer font-medium"
              >
                {shops.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="bg-slate-900/40 border border-slate-900/40 rounded-2xl px-4 py-2.5 flex flex-col gap-1">
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Active Shop</span>
              <span className="text-xs font-bold text-slate-200 truncate">{activeShop?.name || "No Shop"}</span>
            </div>
          )}

          {/* Navigation Links */}
          <nav className="flex flex-col gap-1.5" aria-label="Sidebar Navigation">
            {navigation.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green-light/50 ${
                    isActive
                      ? "bg-brand-green-light text-white shadow-lg shadow-brand-green-light/10 font-bold"
                      : "hover:bg-slate-900 hover:text-slate-200 text-slate-400"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{item.name}</span>
                  </div>
                  {isActive && <ChevronRight className="w-3.5 h-3.5 opacity-80" />}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User profile footer & status */}
        <div className="flex flex-col gap-4 pt-6 border-t border-slate-900">
          {/* Sync Status */}
          <div className="flex items-center justify-between bg-slate-900/40 border border-slate-900/40 rounded-2xl px-4 py-2.5 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <Cloud className="w-3.5 h-3.5 text-brand-green-light" aria-hidden="true" />
              <span>Cloud Sync</span>
            </div>
            <div className="flex items-center gap-1.5 font-bold text-brand-green-light text-[9px] tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-green-light animate-pulse" />
              <span>ACTIVE</span>
            </div>
          </div>

          <div className="flex items-center gap-3 px-1">
            <UserButton />
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-bold text-slate-200 truncate">
                {clerkUser?.fullName || user?.name || "Shop Owner"}
              </span>
              <span className="text-[10px] text-slate-500 truncate">
                {clerkUser?.primaryEmailAddress?.emailAddress || user?.email || ""}
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 overflow-y-auto max-h-screen">
        {children}
      </main>
    </div>
  );
}

export default function ConsoleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ShopProvider>
      <ConsoleLayoutContent>{children}</ConsoleLayoutContent>
    </ShopProvider>
  );
}
