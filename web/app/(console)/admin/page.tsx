"use client";

import { useState, useEffect } from "react";
import { 
  Users, 
  CreditCard, 
  Clock, 
  BadgeCheck, 
  Ban, 
  Check, 
  X, 
  Search,
  CheckCircle2,
  Loader2
} from "lucide-react";
import { useShop } from "../../../lib/ShopContext";
import { api } from "../../../lib/api";

type UserProfile = {
  id: string;
  name: string;
  email: string;
  role: string;
  isPremium: boolean;
  isBanned: boolean;
};

type PendingProduct = {
  id: string;
  name: string;
  barcode: string;
  price: string;
  submittedBy: string;
  shopId: string;
  status: string;
};

export default function AdminPage() {
  const { token, user: currentUser } = useShop();
  const [activeSubTab, setActiveSubTab] = useState("queue");
  const [loading, setLoading] = useState(true);

  // Live states
  const [pendingQueue, setPendingQueue] = useState<PendingProduct[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);

  const fetchAdminData = async () => {
    if (!token || currentUser?.role !== "app_admin") return;
    setLoading(true);
    try {
      const [usersList, queueList] = await Promise.all([
        api.getAdminUsers(token).catch(() => []),
        api.getPendingProducts(token).catch(() => []),
      ]);
      setUsers(usersList);
      setPendingQueue(queueList);
    } catch (err) {
      console.error("Failed to load admin panel data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [token, currentUser]);

  const handleApprove = async (id: string) => {
    if (!token) return;
    try {
      await api.approveProduct(id, token);
      setPendingQueue(pendingQueue.filter((p) => p.id !== id));
      alert("Product approved and published successfully.");
    } catch (err: any) {
      alert(err.message || "Failed to approve product.");
    }
  };

  const handleReject = async (id: string) => {
    if (!token) return;
    const notes = prompt("Enter rejection reason notes:");
    if (notes === null) return; // cancelled
    try {
      await api.rejectProduct(id, notes, token);
      setPendingQueue(pendingQueue.filter((p) => p.id !== id));
      alert("Product submission rejected.");
    } catch (err: any) {
      alert(err.message || "Failed to reject product.");
    }
  };

  const togglePremium = async (id: string, currentPremium: boolean) => {
    if (!token) return;
    try {
      const updated = await api.toggleUserPremium(id, !currentPremium, token);
      setUsers(users.map((u) => (u.id === id ? { ...u, isPremium: updated.isPremium } : u)));
    } catch (err: any) {
      alert(err.message || "Failed to toggle premium status.");
    }
  };

  const toggleBan = async (id: string, currentBanned: boolean) => {
    if (!token) return;
    try {
      const updated = await api.toggleUserBan(id, !currentBanned, token);
      setUsers(users.map((u) => (u.id === id ? { ...u, isBanned: updated.isBanned } : u)));
    } catch (err: any) {
      alert(err.message || "Failed to toggle ban status.");
    }
  };

  // Helper to map submitter ID to name
  const getSubmitterName = (userId: string) => {
    const found = users.find((u) => u.id === userId);
    return found ? found.name : "Retail Merchant";
  };

  if (currentUser?.role !== "app_admin") {
    return (
      <div className="p-10 flex flex-col items-center justify-center min-h-[50vh] text-center gap-2">
        <h1 className="text-2xl font-bold text-slate-800">Access Restricted</h1>
        <p className="text-slate-500 text-sm">You must be a Platform App Admin to access the verification queues.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="p-10 flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <Loader2 className="w-8 h-8 text-brand-green-light animate-spin" />
        <span className="text-sm font-medium text-slate-500">Loading admin console analytics...</span>
      </div>
    );
  }

  return (
    <div className="p-10 flex flex-col gap-8">
      <header>
        <h1 className="text-3xl font-heading font-extrabold tracking-tight text-slate-900 text-pretty">Platform Admin Console</h1>
        <p className="text-sm text-slate-500 mt-1 font-normal">Monitor platform metrics, manage premium memberships, and verify barcodes database.</p>
      </header>

      {/* Admin stats */}
      <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6" aria-label="Platform Statistics">
        <div className="bg-brand-navy text-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-200">
          <span className="text-xs font-semibold uppercase opacity-60">Total Registered Users</span>
          <h3 className="text-3xl font-bold font-mono tabular-nums tracking-tight mt-2">{users.length}</h3>
        </div>
        <div className="bg-white border border-slate-100/80 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-200">
          <span className="text-xs font-semibold text-slate-400 uppercase">Premium Members</span>
          <h3 className="text-3xl font-bold text-brand-green-light font-mono tabular-nums tracking-tight mt-2">
            {users.filter((u) => u.isPremium).length}
          </h3>
        </div>
        <div className="bg-white border border-slate-100/80 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-200">
          <span className="text-xs font-semibold text-slate-400 uppercase">Pending Verification</span>
          <h3 className="text-3xl font-bold text-brand-blue font-mono tabular-nums tracking-tight mt-2">{pendingQueue.length}</h3>
        </div>
        <div className="bg-white border border-slate-100/80 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-200">
          <span className="text-xs font-semibold text-slate-400 uppercase">Banned Users</span>
          <h3 className="text-3xl font-bold text-slate-900 font-mono tabular-nums tracking-tight mt-2">
            {users.filter((u) => u.isBanned).length}
          </h3>
        </div>
      </section>

      {/* Sub Tabs */}
      <div className="flex gap-6 border-b border-slate-200" role="tablist" aria-label="Admin Sub-tabs">
        <button
          role="tab"
          aria-selected={activeSubTab === "queue"}
          onClick={() => setActiveSubTab("queue")}
          className={`pb-3 text-sm font-bold border-b-2 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green-light/20 rounded-t cursor-pointer ${
            activeSubTab === "queue"
              ? "border-brand-green-light text-brand-green-light"
              : "border-transparent text-slate-400 hover:text-slate-900"
          }`}
        >
          Pending Verifications ({pendingQueue.length})
        </button>
        <button
          role="tab"
          aria-selected={activeSubTab === "users"}
          onClick={() => setActiveSubTab("users")}
          className={`pb-3 text-sm font-bold border-b-2 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green-light/20 rounded-t cursor-pointer ${
            activeSubTab === "users"
              ? "border-brand-green-light text-brand-green-light"
              : "border-transparent text-slate-400 hover:text-slate-900"
          }`}
        >
          User & Subscriptions
        </button>
      </div>

      {activeSubTab === "queue" ? (
        <div className="bg-white border border-slate-100/80 rounded-2xl shadow-sm overflow-hidden">
          {pendingQueue.length === 0 ? (
            <div className="p-16 text-center text-slate-400 flex flex-col items-center justify-center">
              <CheckCircle2 className="w-10 h-10 text-brand-green-light mb-3 animate-pulse" aria-hidden="true" />
              <p className="font-heading font-semibold text-slate-700">No products pending verification</p>
              <p className="text-xs text-slate-400 mt-1">All catalog submissions are fully verified.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead>
                  <tr className="bg-slate-50/70 border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
                    <th className="p-4 pl-6">Product Name</th>
                    <th className="p-4">Barcode</th>
                    <th className="p-4">Estimated MRP</th>
                    <th className="p-4">Submitted By</th>
                    <th className="p-4 pr-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="text-sm divide-y divide-slate-100">
                  {pendingQueue.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/50 transition-colors duration-150">
                      <td className="p-4 pl-6 font-bold text-slate-900">{p.name}</td>
                      <td className="p-4 text-slate-500 font-mono text-xs tracking-tight">{p.barcode}</td>
                      <td className="p-4 text-brand-green-light font-bold font-mono tabular-nums">
                        ₹{parseFloat(p.price || "0").toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                      </td>
                      <td className="p-4 text-slate-500 font-medium">{getSubmitterName(p.submittedBy)}</td>
                      <td className="p-4 pr-6 text-right">
                        <div className="inline-flex justify-end gap-2">
                          <button
                            onClick={() => handleApprove(p.id)}
                            className="inline-flex items-center gap-1 bg-brand-green-light hover:bg-brand-green-dark active:scale-95 text-white font-bold text-xs px-3.5 py-1.5 rounded-lg shadow-sm shadow-brand-green-light/10 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green-light/50 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Approve & Publish</span>
                          </button>
                          <button
                            onClick={() => handleReject(p.id)}
                            className="inline-flex items-center gap-1 bg-rose-50 hover:bg-rose-100 active:scale-95 text-rose-700 font-bold text-xs px-3.5 py-1.5 rounded-lg transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/50 border border-rose-100 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Reject</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white border border-slate-100/80 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  <th className="p-4 pl-6">Name</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Subscription</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="text-sm divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/50 transition-colors duration-150">
                    <td className="p-4 pl-6 font-bold text-slate-900">{u.name}</td>
                    <td className="p-4 text-slate-600 font-mono">{u.email}</td>
                    <td className="p-4 text-slate-500 font-medium capitalize">{u.role.replace("_", " ")}</td>
                    <td className="p-4">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                          u.isPremium 
                            ? "bg-brand-green-light/10 text-brand-green-light border-brand-green-light/10" 
                            : "bg-slate-50 text-slate-600 border-slate-100"
                        }`}
                      >
                        {u.isPremium ? (
                          <>
                            <BadgeCheck className="w-3 h-3 text-brand-green-light" aria-hidden="true" />
                            <span>Premium Tier</span>
                          </>
                        ) : (
                          <span>Free Tier</span>
                        )}
                      </span>
                    </td>
                    <td className="p-4">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                          u.isBanned 
                            ? "bg-rose-50 text-rose-700 border-rose-100" 
                            : "bg-brand-green-light/10 text-brand-green-light border-brand-green-light/10"
                        }`}
                      >
                        {u.isBanned ? (
                          <>
                            <Ban className="w-3 h-3 text-rose-500" aria-hidden="true" />
                            <span>Banned</span>
                          </>
                        ) : (
                          <>
                            <Check className="w-3 h-3 text-brand-green-light" aria-hidden="true" />
                            <span>Active</span>
                          </>
                        )}
                      </span>
                    </td>
                    <td className="p-4 pr-6 text-right">
                      <div className="inline-flex justify-end gap-3">
                        <button
                          onClick={() => togglePremium(u.id, u.isPremium)}
                          className="inline-flex items-center gap-1 text-slate-500 hover:text-brand-green-light font-semibold text-xs transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green-light/30 rounded px-1.5 py-0.5 cursor-pointer"
                        >
                          <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{u.isPremium ? "Downgrade" : "Make Premium"}</span>
                        </button>
                        <button
                          onClick={() => toggleBan(u.id, u.isBanned)}
                          className="inline-flex items-center gap-1 text-slate-400 hover:text-rose-600 font-semibold text-xs transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/30 rounded px-1.5 py-0.5 cursor-pointer"
                        >
                          {u.isBanned ? (
                            <>
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Unban</span>
                            </>
                          ) : (
                            <>
                              <Ban className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Ban</span>
                            </>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
