"use client";

import { useState, useEffect } from "react";
import { 
  IndianRupee, 
  FileText, 
  Package, 
  Clock, 
  ArrowUpRight, 
  ArrowDownRight,
  TrendingUp,
  AlertTriangle,
  Loader2
} from "lucide-react";
import Link from "next/link";
import { useShop } from "../../../lib/ShopContext";
import { api } from "../../../lib/api";

export default function Dashboard() {
  const { activeShop, token } = useShop();
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState<any[]>([]);
  const [recentBills, setRecentBills] = useState<any[]>([]);
  const [inventoryAlerts, setInventoryAlerts] = useState<any[]>([]);

  useEffect(() => {
    async function loadDashboardData() {
      if (!activeShop || !token) return;
      setLoading(true);
      try {
        // Fetch products, bills, and revenue analytics in parallel
        const [products, billsList, revenueData] = await Promise.all([
          api.getShopProducts(activeShop.id, token).catch(() => []),
          api.getShopBills(activeShop.id, token).catch(() => []),
          api.getRevenueAnalytics(activeShop.id, token).catch(() => []),
        ]);

        // Calculate metrics
        // 1. Today's Revenue and Bills Generated
        const todayStr = new Date().toISOString().split("T")[0];
        const todayRevenueRecord = revenueData.find((r: any) => r.date === todayStr) || { revenue: 0, count: 0 };
        const todayRevenue = todayRevenueRecord.revenue;
        const todayBills = todayRevenueRecord.count;

        // Compare with yesterday
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split("T")[0];
        const yesterdayRevenueRecord = revenueData.find((r: any) => r.date === yesterdayStr) || { revenue: 0 };
        const yesterdayRevenue = yesterdayRevenueRecord.revenue;
        const revenueChangeVal = yesterdayRevenue > 0 
          ? (((todayRevenue - yesterdayRevenue) / yesterdayRevenue) * 100)
          : 0;
        const revenueChange = revenueChangeVal >= 0 ? `+${revenueChangeVal.toFixed(1)}%` : `${revenueChangeVal.toFixed(1)}%`;

        const newMetrics = [
          { 
            label: "Today's Revenue", 
            value: `₹${todayRevenue.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`, 
            change: revenueChange, 
            isPositive: todayRevenue >= yesterdayRevenue, 
            icon: IndianRupee, 
            color: "text-emerald-600 bg-emerald-50 border-emerald-100" 
          },
          { 
            label: "Today's Bills", 
            value: todayBills.toString(), 
            change: todayBills > 0 ? "+100%" : "0.0%", 
            isPositive: true, 
            icon: FileText, 
            color: "text-blue-600 bg-blue-50 border-blue-100" 
          },
          { 
            label: "Active Products", 
            value: products.filter((p: any) => p.isActive).length.toString(), 
            change: "0.0%", 
            isPositive: true, 
            icon: Package, 
            color: "text-indigo-600 bg-indigo-50 border-indigo-100" 
          },
          { 
            label: "Total Sales Synced", 
            value: billsList.length.toString(), 
            change: "100%", 
            isPositive: true, 
            icon: Clock, 
            color: "text-amber-600 bg-amber-50 border-amber-100" 
          },
        ];
        setMetrics(newMetrics);

        // Format recent bills (last 4)
        const sortedBills = [...billsList].sort(
          (a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        const formattedBills = sortedBills.slice(0, 4).map((b: any) => {
          return {
            id: b.billNumber,
            time: new Date(b.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            total: `₹${parseFloat(b.totalAmount).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`,
            status: "Paid",
          };
        });
        setRecentBills(formattedBills);

        // Low stock alerts
        const alerts = products
          .filter((p: any) => p.stockQuantity <= (p.minStockAlert || 5))
          .slice(0, 4)
          .map((p: any) => ({
            name: p.name,
            stock: p.stockQuantity,
            threshold: p.minStockAlert || 5,
          }));
        setInventoryAlerts(alerts);
      } catch (err) {
        console.error("Failed to load dashboard statistics:", err);
      } finally {
        setLoading(false);
      }
    }

    loadDashboardData();
  }, [activeShop, token]);

  if (loading) {
    return (
      <div className="p-10 flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <Loader2 className="w-8 h-8 text-brand-green-light animate-spin" />
        <span className="text-sm font-medium text-slate-500">Loading business metrics...</span>
      </div>
    );
  }

  return (
    <div className="p-10 flex flex-col gap-8">
      {/* Top Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-extrabold tracking-tight text-slate-900 text-pretty">Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">Welcome back! Here is a summary of today's retail operations.</p>
        </div>
        <Link
          href="/reports"
          className="inline-flex items-center justify-center gap-2 bg-brand-green-light hover:bg-brand-green-dark active:scale-95 text-white text-sm font-semibold px-5.5 h-10 rounded-xl shadow-md shadow-brand-green-light/10 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green-light/50 cursor-pointer"
        >
          <TrendingUp className="w-4 h-4" aria-hidden="true" />
          <span>View Business Reports</span>
        </Link>
      </header>

      {/* Metrics Grid */}
      <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6" aria-label="Key Performance Indicators">
        {metrics.map((m, idx) => {
          const Icon = m.icon;
          const isRevenue = m.label === "Today's Revenue";
          return (
            <div 
              key={idx} 
              className={`p-6 rounded-2xl border shadow-sm flex items-center justify-between hover:shadow-md transition-all duration-200 ${
                isRevenue
                  ? "bg-gradient-to-br from-brand-green-light to-brand-green-dark border-transparent text-white shadow-lg shadow-brand-green-light/15"
                  : "bg-white border-slate-100/80 text-slate-900"
              }`}
            >
              <div className="flex flex-col gap-2 min-w-0">
                <span className={`text-[10px] font-bold uppercase tracking-wider truncate ${isRevenue ? "text-white/80" : "text-slate-400"}`}>
                  {m.label}
                </span>
                <span className={`text-2.5xl font-extrabold font-mono tracking-tight tabular-nums truncate ${isRevenue ? "text-white" : "text-slate-900"}`}>
                  {m.value}
                </span>
                <div className="flex items-center gap-1.5 text-xs">
                  <span className={`inline-flex items-center font-bold px-2 py-0.5 rounded-full ${
                    isRevenue
                      ? "bg-white/20 text-white"
                      : m.isPositive 
                      ? "text-brand-green-light bg-brand-green-light/10" 
                      : "text-rose-600 bg-rose-50"
                  }`}>
                    {m.isPositive ? (
                      <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <ArrowDownRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    )}
                    <span className="ml-0.5">{m.change}</span>
                  </span>
                  <span className={isRevenue ? "text-white/60" : "text-slate-400"}>this week</span>
                </div>
              </div>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center border shrink-0 ${
                isRevenue 
                  ? "bg-white/20 border-transparent text-white" 
                  : m.color
              }`}>
                <Icon className="w-5 h-5" aria-hidden="true" />
              </div>
            </div>
          );
        })}
      </section>

      {/* Dashboard Panels */}
      <section className="grid lg:grid-cols-12 gap-8">
        {/* Recent Bills List */}
        <div className="lg:col-span-8 bg-white border border-slate-100/80 rounded-2xl p-6 shadow-sm flex flex-col gap-5">
          <div className="flex justify-between items-center">
            <h2 className="font-heading font-bold text-lg text-slate-900">Recent Sales Transactions</h2>
            <Link 
              href="/bills" 
              className="text-xs text-brand-green-light font-bold hover:text-brand-green-dark transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green-light/30 rounded px-1.5 py-0.5"
            >
              View All
            </Link>
          </div>
          <div className="flex flex-col gap-1">
            {recentBills.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-sm">
                No transactions recorded today.
              </div>
            ) : (
              recentBills.map((bill, idx) => (
                <div key={idx} className="flex justify-between items-center p-3.5 hover:bg-slate-50 rounded-xl transition-colors duration-150">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-10 h-10 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center text-slate-500 shrink-0">
                      <FileText className="w-5 h-5 text-brand-green-light" aria-hidden="true" />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-sm font-bold text-slate-900 font-mono tracking-tight">{bill.id}</span>
                      <span className="text-xs text-slate-400 mt-0.5">{bill.time}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-bold text-slate-800 font-mono tabular-nums">{bill.total}</span>
                    <span className="bg-brand-green-light/10 text-brand-green-light text-xs font-semibold px-2.5 py-0.5 rounded-full border border-brand-green-light/10">
                      {bill.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Low Stock Indicators */}
        <div className="lg:col-span-4 bg-white border border-slate-100/80 rounded-2xl p-6 shadow-sm flex flex-col gap-5">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-rose-500" aria-hidden="true" />
            <h2 className="font-heading font-bold text-lg text-slate-900">Low Stock Alerts</h2>
          </div>
          <div className="flex flex-col gap-5">
            {inventoryAlerts.length === 0 ? (
              <div className="text-center text-slate-400 text-sm py-4">
                All products stock levels are healthy!
              </div>
            ) : (
              inventoryAlerts.map((alert, idx) => {
                const isZero = alert.stock === 0;
                return (
                  <div key={idx} className="flex flex-col gap-2">
                    <div className="flex justify-between text-xs font-bold text-slate-700">
                      <span className="truncate pr-2">{alert.name}</span>
                      <span className={`shrink-0 ${isZero ? "text-rose-600 font-extrabold animate-pulse" : "text-amber-600"}`}>
                        {isZero ? "OUT OF STOCK" : `${alert.stock} left`}
                      </span>
                    </div>
                    <div className="w-full bg-slate-50 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ease-out ${isZero ? "bg-rose-500" : "bg-amber-500"}`}
                        style={{ width: `${Math.min(100, Math.max(0, (alert.stock / alert.threshold) * 100))}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
