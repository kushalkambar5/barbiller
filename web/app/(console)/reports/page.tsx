"use client";

import { useState, useEffect } from "react";
import { Download, BarChart3, Receipt, FileText, CheckCircle2, Loader2 } from "lucide-react";
import { useShop } from "../../../lib/ShopContext";
import { api } from "../../../lib/api";

const getComparableDateStr = (date: Date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

export default function ReportsPage() {
  const { activeShop, token } = useShop();
  const [reportType, setReportType] = useState("sales");
  const [isExporting, setIsExporting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [revenueData, setRevenueData] = useState<{ date: string; amount: number; tax: number }[]>([]);
  const [gstData, setGstData] = useState<{ slab: string; taxable: string; tax: string }[]>([]);
  const [grossRevenue, setGrossRevenue] = useState(0);
  const [netGstLiability, setNetGstLiability] = useState(0);
  const [revenueChange, setRevenueChange] = useState("+0.0%");
  const [isPositiveChange, setIsPositiveChange] = useState(true);

  useEffect(() => {
    async function loadData() {
      if (!activeShop || !token) return;
      setLoading(true);
      try {
        const [revenueRes, gstRes] = await Promise.all([
          api.getRevenueAnalytics(activeShop.id, token).catch(() => []),
          api.getGstAnalytics(activeShop.id, token).catch(() => []),
        ]);

        // Generate 7 days ending today
        const days = [];
        for (let i = 6; i >= 0; i--) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          days.push(d);
        }

        const formattedRevenue = days.map((day) => {
          const comparableStr = getComparableDateStr(day);
          const displayStr = day.toLocaleDateString("en-US", { month: "short", day: "numeric" });
          
          const record = revenueRes.find((r: any) => {
            if (!r.date) return false;
            const rDateStr = r.date.split("T")[0];
            return rDateStr === comparableStr;
          });

          const amount = record ? Number(record.revenue) : 0;
          const tax = record ? Number(record.tax) : 0;

          return {
            date: displayStr,
            amount,
            tax,
          };
        });

        // Compute overall sums from revenueRes
        let totalGross = 0;
        let totalGst = 0;
        revenueRes.forEach((r: any) => {
          totalGross += Number(r.revenue || 0);
          totalGst += Number(r.tax || 0);
        });

        // Calculate comparison with previous 7 days
        const prior7DaysStart = new Date();
        prior7DaysStart.setDate(prior7DaysStart.getDate() - 13);
        const prior7DaysEnd = new Date();
        prior7DaysEnd.setDate(prior7DaysEnd.getDate() - 7);

        const current7DaysStart = new Date();
        current7DaysStart.setDate(current7DaysStart.getDate() - 6);

        let current7DaysSum = 0;
        let prior7DaysSum = 0;

        revenueRes.forEach((r: any) => {
          if (!r.date) return;
          const date = new Date(r.date);
          if (date >= current7DaysStart) {
            current7DaysSum += Number(r.revenue || 0);
          } else if (date >= prior7DaysStart && date <= prior7DaysEnd) {
            prior7DaysSum += Number(r.revenue || 0);
          }
        });

        let changePercentage = 0;
        if (prior7DaysSum > 0) {
          changePercentage = ((current7DaysSum - prior7DaysSum) / prior7DaysSum) * 100;
        }

        const changeStr = changePercentage >= 0 ? `+${changePercentage.toFixed(1)}%` : `${changePercentage.toFixed(1)}%`;
        const isPositive = current7DaysSum >= prior7DaysSum;

        setRevenueData(formattedRevenue);
        setGrossRevenue(totalGross);
        setNetGstLiability(totalGst);
        setRevenueChange(changeStr);
        setIsPositiveChange(isPositive);

        // Standard tax rate slabs
        const standardSlabs = [5, 12, 18, 28];
        const mergedGst = standardSlabs.map((rate) => {
          const found = gstRes.find((r: any) => {
            // Support both numeric rate and string representation (e.g. "18.00" or 18)
            return Number(r.taxRate) === rate;
          });
          const taxableVal = found ? Number(found.taxableValue || 0) : 0;
          const taxAmt = found ? Number(found.taxAmount || 0) : 0;
          return {
            slab: `${rate}% Slab`,
            taxable: `₹${taxableVal.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            tax: `₹${taxAmt.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
          };
        });

        setGstData(mergedGst);
      } catch (err) {
        console.error("Failed to fetch reports data:", err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [activeShop, token]);

  // CSV Exporter
  const handleExportCsv = () => {
    setIsExporting(true);
    
    // Simulate minor delay
    setTimeout(() => {
      const csvContent =
        "data:text/csv;charset=utf-8," +
        ["Date,Revenue,GST Collected", ...revenueData.map((d) => `${d.date},${d.amount},${d.tax}`)].join("\n");

      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `BarBiller_Report_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setIsExporting(false);
    }, 800);
  };

  if (!activeShop || !token) {
    return (
      <div className="p-10 flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <Loader2 className="w-8 h-8 text-brand-green-light animate-spin" />
        <span className="text-sm font-medium text-slate-500">Connecting to shop...</span>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="p-10 flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <Loader2 className="w-8 h-8 text-brand-green-light animate-spin" />
        <span className="text-sm font-medium text-slate-500">Loading business reports...</span>
      </div>
    );
  }

  return (
    <div className="p-10 flex flex-col gap-8">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-extrabold tracking-tight text-slate-900 text-pretty">Business Reports</h1>
          <p className="text-sm text-slate-500 mt-1">Track financial summaries, revenue trends, and GST liabilities.</p>
        </div>
        <div>
          <button
            onClick={handleExportCsv}
            disabled={isExporting}
            className="inline-flex items-center justify-center gap-2 bg-brand-green-light hover:bg-brand-green-dark active:scale-95 disabled:scale-100 disabled:bg-brand-green-light/60 text-white text-sm font-semibold px-5.5 h-10 rounded-xl shadow-md shadow-brand-green-light/10 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green-light/50 cursor-pointer disabled:cursor-not-allowed"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>{isExporting ? "Exporting…" : "Export CSV Sheet"}</span>
          </button>
        </div>
      </header>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-slate-200" role="tablist" aria-label="Report Category Selection">
        {[
          { id: "sales", label: "Sales & Revenue" },
          { id: "gst", label: "GST Summary Report" },
        ].map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={reportType === tab.id}
            onClick={() => setReportType(tab.id)}
            className={`pb-3 px-1 text-sm font-bold border-b-2 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green-light/20 rounded-t cursor-pointer ${
              reportType === tab.id
                ? "border-brand-green-light text-brand-green-light"
                : "border-transparent text-slate-400 hover:text-slate-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {reportType === "sales" ? (
        <div className="grid lg:grid-cols-12 gap-8">
          {/* Revenue Chart Card */}
          <div className="lg:col-span-8 bg-white border border-slate-100/85 p-6 rounded-2xl shadow-sm flex flex-col gap-6">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-brand-green-light" aria-hidden="true" />
              <h2 className="font-heading font-bold text-lg text-slate-900">Daily Revenue Trend</h2>
            </div>
            
            {/* Chart Area */}
            <div 
              className="h-64 flex items-end gap-4 sm:gap-6 pt-10 border-b border-l border-slate-200 px-6 relative mb-4"
              role="img"
              aria-label="Bar chart showing Daily Revenue Trend from July 1st to July 7th"
            >
              {revenueData.map((d, idx) => {
                const maxAmount = Math.max(...revenueData.map((x) => x.amount), 1000);
                const heightPercentage = maxAmount > 0 ? (d.amount / maxAmount) * 100 : 0;
                return (
                  <button
                    key={idx}
                    tabIndex={0}
                    aria-label={`Revenue for ${d.date}: ₹${d.amount.toLocaleString("en-IN")}, Tax collected: ₹${d.tax.toLocaleString("en-IN")}`}
                    className="flex-1 flex flex-col items-center gap-2 h-full justify-end group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green-light/20 rounded-t-lg relative cursor-pointer"
                  >
                    {/* Tooltip */}
                    <span className="absolute bottom-[105%] opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity duration-200 bg-slate-950 text-white text-xs font-semibold px-2.5 py-1.5 rounded-lg shadow-lg pointer-events-none mb-2 z-10 whitespace-nowrap border border-slate-800 font-mono">
                      ₹{d.amount.toLocaleString("en-IN")} (Tax: ₹{d.tax.toLocaleString("en-IN")})
                    </span>
                    {/* Bar */}
                    <span
                      className="w-full bg-gradient-to-t from-brand-green-light to-brand-blue hover:from-brand-green-dark hover:to-brand-blue/90 group-focus:from-brand-green-dark group-focus:to-brand-blue/90 rounded-t-lg transition-all duration-250"
                      style={{ height: `${heightPercentage}%` }}
                    />
                    <span className="text-xs text-slate-400 font-medium shrink-0 mt-1">{d.date}</span>
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-slate-400 text-center">Tip: Hover or Tab (focus) on the bars to view detailed metrics.</p>
          </div>

          {/* Revenue Summaries */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="bg-white border border-slate-100/85 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-200">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Gross Revenue</span>
              <h3 className="text-3xl font-bold text-slate-900 font-mono tracking-tight tabular-nums mt-2">
                ₹{grossRevenue.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </h3>
              <p className={`text-xs font-bold mt-1.5 flex items-center gap-1 ${isPositiveChange ? "text-brand-green-light" : "text-rose-600"}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${isPositiveChange ? "bg-brand-green-light" : "bg-rose-500"}`} />
                <span>{revenueChange} compared to last week</span>
              </p>
            </div>
            <div className="bg-white border border-slate-100/85 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-200">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Net GST Liability</span>
              <h3 className="text-3xl font-bold text-slate-900 font-mono tracking-tight tabular-nums mt-2">
                ₹{netGstLiability.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </h3>
              <p className="text-xs text-brand-green-light font-bold mt-1.5 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-green-light" />
                <span>Ready for GSTR-1 filing export</span>
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-100/85 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  <th className="p-4 pl-6">Tax Rate Slab</th>
                  <th className="p-4">Taxable Value</th>
                  <th className="p-4">CGST Collected</th>
                  <th className="p-4">SGST Collected</th>
                  <th className="p-4 pr-6 text-right">Total GST Collected</th>
                </tr>
              </thead>
              <tbody className="text-sm divide-y divide-slate-100">
                {gstData.map((d) => {
                  const totalTaxNum = parseFloat(d.tax.replace("₹", "").replace(",", ""));
                  const halfTaxStr = `₹${(totalTaxNum / 2).toFixed(2)}`;

                  return (
                    <tr key={d.slab} className="hover:bg-slate-50/50 transition-colors duration-150">
                      <td className="p-4 pl-6 font-bold text-slate-900">{d.slab}</td>
                      <td className="p-4 text-slate-600 font-mono tabular-nums">{d.taxable}</td>
                      <td className="p-4 text-slate-500 font-mono tabular-nums">{halfTaxStr}</td>
                      <td className="p-4 text-slate-500 font-mono tabular-nums">{halfTaxStr}</td>
                      <td className="p-4 pr-6 text-right font-bold text-brand-green-light font-mono tabular-nums">{d.tax}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
