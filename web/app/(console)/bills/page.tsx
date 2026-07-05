"use client";

import { useState, useEffect } from "react";
import { Search, Download, FileText, SlidersHorizontal, Loader2 } from "lucide-react";
import { useShop } from "../../../lib/ShopContext";
import { api } from "../../../lib/api";

type Bill = {
  id: string;
  billNumber: string;
  createdAt: string;
  subtotal: string;
  taxAmount: string;
  totalAmount: string;
  localId: string;
  notes: string | null;
  outputType: string;
};

export default function BillsPage() {
  const { activeShop, token } = useShop();
  const [bills, setBills] = useState<Bill[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchBills = async () => {
    if (!activeShop || !token) return;
    setLoading(true);
    try {
      const data = await api.getShopBills(activeShop.id, token);
      setBills(data);
    } catch (err) {
      console.error("Failed to load bills:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBills();
  }, [activeShop, token]);

  const filtered = bills.filter(
    (b) =>
      b.billNumber.toLowerCase().includes(search.toLowerCase()) ||
      b.createdAt.includes(search)
  );

  if (loading) {
    return (
      <div className="p-10 flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <Loader2 className="w-8 h-8 text-brand-green-light animate-spin" />
        <span className="text-sm font-medium text-slate-500">Loading sales and bills history...</span>
      </div>
    );
  }

  return (
    <div className="p-10 flex flex-col gap-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-extrabold tracking-tight text-slate-900 text-pretty">Sales & Bills</h1>
          <p className="text-sm text-slate-500 mt-1">View and manage all historical invoices emitted by your shops.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="text"
              placeholder="Search invoice number…"
              value={search}
              aria-label="Search invoice number"
              onChange={(e) => setSearch(e.target.value)}
              className="border border-slate-200 bg-white rounded-xl pl-9 pr-4 py-2 text-sm w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-brand-green-light/20 focus:border-brand-green-light transition-all duration-200 font-medium"
            />
          </div>
          <button className="inline-flex items-center justify-center gap-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold px-4 h-10 rounded-xl transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green-light/50 cursor-pointer">
            <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            <span>Filters</span>
          </button>
        </div>
      </header>

      <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
                <th className="p-4 pl-6">Invoice ID</th>
                <th className="p-4">Date</th>
                <th className="p-4">Shop</th>
                <th className="p-4">Output Type</th>
                <th className="p-4">Subtotal</th>
                <th className="p-4">Tax (GST)</th>
                <th className="p-4">Total Amount</th>
                <th className="p-4">Payment</th>
                <th className="p-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-slate-100">
              {filtered.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50/50 transition-colors duration-150">
                  <td className="p-4 pl-6 font-bold text-slate-900 font-mono tracking-tight">{b.billNumber}</td>
                  <td className="p-4 text-slate-500 font-mono tabular-nums">
                    {new Date(b.createdAt).toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" })}
                  </td>
                  <td className="p-4 text-slate-600 font-medium">{activeShop?.name || "This Shop"}</td>
                  <td className="p-4 text-slate-500 capitalize">{b.outputType}</td>
                  <td className="p-4 text-slate-600 font-mono tabular-nums">
                    ₹{parseFloat(b.subtotal).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </td>
                  <td className="p-4 text-rose-600 font-semibold font-mono tabular-nums">
                    ₹{parseFloat(b.taxAmount).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </td>
                  <td className="p-4 font-bold text-brand-green-light font-mono tabular-nums">
                    ₹{parseFloat(b.totalAmount).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </td>
                  <td className="p-4">
                    <span className="inline-flex items-center bg-brand-green-light/10 text-brand-green-light text-xs font-bold px-2.5 py-0.5 rounded-full border border-brand-green-light/10">
                      CASH
                    </span>
                  </td>
                  <td className="p-4 pr-6 text-right">
                    <button 
                      aria-label={`Download PDF invoice ${b.billNumber}`}
                      className="inline-flex items-center gap-1.5 text-brand-green-light hover:text-brand-green-dark hover:bg-brand-green-light/5 font-bold text-xs transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green-light/30 rounded px-2.5 py-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Download PDF</span>
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} className="p-12 text-center text-slate-400">
                    <FileText className="w-8 h-8 text-slate-300 mx-auto mb-2" aria-hidden="true" />
                    <p className="text-sm font-semibold">No invoices found matching "{search}"</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
