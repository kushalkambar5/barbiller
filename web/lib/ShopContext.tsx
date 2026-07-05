"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useAuth, useUser } from "@clerk/nextjs";
import { api } from "./api";
import { Save, Store, ArrowRight, Loader2 } from "lucide-react";

type Shop = {
  id: string;
  name: string;
  gstNumber: string | null;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  email: string | null;
  currency: string;
  taxType: string;
  defaultTaxRate: string;
  invoiceTemplate: string;
};

type UserProfile = {
  id: string;
  clerkId: string;
  email: string;
  name: string;
  role: string;
  isPremium: boolean;
};

type ShopContextType = {
  user: UserProfile | null;
  shops: Shop[];
  activeShop: Shop | null;
  setActiveShop: (shop: Shop) => void;
  loading: boolean;
  token: string | null;
  refreshShops: () => Promise<void>;
};

const ShopContext = createContext<ShopContextType | undefined>(undefined);

export function ShopProvider({ children }: { children: React.ReactNode }) {
  const { getToken, isLoaded: authLoaded, userId } = useAuth();
  const { user: clerkUser } = useUser();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [shops, setShops] = useState<Shop[]>([]);
  const [activeShop, setActiveShopState] = useState<Shop | null>(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState<string | null>(null);

  // Onboarding Form States
  const [onboardingName, setOnboardingName] = useState("");
  const [onboardingGst, setOnboardingGst] = useState("");
  const [onboardingAddress1, setOnboardingAddress1] = useState("");
  const [onboardingCity, setOnboardingCity] = useState("");
  const [onboardingState, setOnboardingState] = useState("");
  const [onboardingPincode, setOnboardingPincode] = useState("");
  const [onboardingPhone, setOnboardingPhone] = useState("");
  const [onboardingEmail, setOnboardingEmail] = useState("");
  const [submittingOnboarding, setSubmittingOnboarding] = useState(false);
  const [onboardingError, setOnboardingError] = useState("");

  const fetchUserAndShops = async () => {
    if (!userId) {
      setLoading(false);
      return;
    }
    try {
      const activeToken = await getToken();
      if (!activeToken) {
        setLoading(false);
        return;
      }
      setToken(activeToken);

      const data = await api.getUserAndShops(activeToken);
      setUser(data.user);
      setShops(data.shops);

      if (data.shops.length > 0) {
        // Retrieve saved active shop from localStorage if valid
        const savedShopId = localStorage.getItem("barbiller_active_shop_id");
        const found = data.shops.find((s: Shop) => s.id === savedShopId);
        if (found) {
          setActiveShopState(found);
        } else {
          setActiveShopState(data.shops[0]);
          localStorage.setItem("barbiller_active_shop_id", data.shops[0].id);
        }
      }
    } catch (err) {
      console.error("Error loading user and shops:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authLoaded && userId) {
      fetchUserAndShops();
    } else if (authLoaded && !userId) {
      setLoading(false);
    }
  }, [authLoaded, userId]);

  const setActiveShop = (shop: Shop) => {
    setActiveShopState(shop);
    localStorage.setItem("barbiller_active_shop_id", shop.id);
  };

  const refreshShops = async () => {
    const activeToken = token || (await getToken());
    if (activeToken) {
      const data = await api.getUserAndShops(activeToken);
      setShops(data.shops);
      if (data.shops.length > 0) {
        const currentActive = activeShop ? data.shops.find((s: Shop) => s.id === activeShop.id) : null;
        if (currentActive) {
          setActiveShopState(currentActive);
        } else {
          setActiveShopState(data.shops[0]);
          localStorage.setItem("barbiller_active_shop_id", data.shops[0].id);
        }
      }
    }
  };

  const handleOnboardingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setOnboardingError("");
    setSubmittingOnboarding(true);

    if (!onboardingName || !onboardingAddress1 || !onboardingCity || !onboardingState || !onboardingPincode || !onboardingPhone) {
      setOnboardingError("Please fill out all required fields.");
      setSubmittingOnboarding(false);
      return;
    }

    try {
      const activeToken = token || (await getToken());
      if (!activeToken) throw new Error("Authentication token not found. Please log in again.");

      const newShop = await api.createShop(
        {
          name: onboardingName,
          gstNumber: onboardingGst || null,
          addressLine1: onboardingAddress1,
          city: onboardingCity,
          state: onboardingState,
          pincode: onboardingPincode,
          phone: onboardingPhone,
          email: onboardingEmail || clerkUser?.primaryEmailAddress?.emailAddress || null,
          taxType: "gst_exclusive",
          defaultTaxRate: "18.00",
          invoiceTemplate: "normal",
        },
        activeToken
      );

      // Successfully created shop, refetch all shops
      await fetchUserAndShops();
    } catch (err: any) {
      setOnboardingError(err.message || "Failed to create shop.");
    } finally {
      setSubmittingOnboarding(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white gap-4">
        <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
        <span className="text-sm font-semibold tracking-wide text-slate-400">Loading your retail space...</span>
      </div>
    );
  }

  // If user is authenticated but has no shops, force onboarding layout
  if (userId && shops.length === 0) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6 relative overflow-hidden font-sans">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="w-full max-w-2xl bg-slate-950/80 backdrop-blur-md border border-slate-800 rounded-3xl p-10 shadow-2xl z-10">
          <div className="flex flex-col gap-6 items-center text-center mb-8">
            <div className="w-14 h-14 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
              <Store className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">Onboard Your Shop</h1>
              <p className="text-sm text-slate-400 mt-2 max-w-md">Let's set up your business profile so you can begin scanning barcodes and generating invoices.</p>
            </div>
          </div>

          <form onSubmit={handleOnboardingSubmit} className="flex flex-col gap-6 text-white">
            {onboardingError && (
              <div className="bg-rose-950/50 border border-rose-800 text-rose-300 text-xs px-4 py-3 rounded-xl">
                {onboardingError}
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-5">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Shop Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Karol Bagh Store"
                  value={onboardingName}
                  onChange={(e) => setOnboardingName(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">GSTIN Number (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. 07AAAAA1111A1Z1"
                  value={onboardingGst}
                  onChange={(e) => setOnboardingGst(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm font-mono focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-5">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Shop Phone Number *</label>
                <input
                  type="tel"
                  required
                  placeholder="e.g. +91 98765 43210"
                  value={onboardingPhone}
                  onChange={(e) => setOnboardingPhone(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Shop Email (Optional)</label>
                <input
                  type="email"
                  placeholder="e.g. store@barbiller.com"
                  value={onboardingEmail}
                  onChange={(e) => setOnboardingEmail(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Address Line 1 *</label>
              <input
                type="text"
                required
                placeholder="Street address, P.O. box, company name"
                value={onboardingAddress1}
                onChange={(e) => setOnboardingAddress1(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
              />
            </div>

            <div className="grid md:grid-cols-3 gap-5">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">City *</label>
                <input
                  type="text"
                  required
                  placeholder="New Delhi"
                  value={onboardingCity}
                  onChange={(e) => setOnboardingCity(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">State *</label>
                <input
                  type="text"
                  required
                  placeholder="Delhi"
                  value={onboardingState}
                  onChange={(e) => setOnboardingState(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Pincode *</label>
                <input
                  type="text"
                  required
                  pattern="[0-9]{6}"
                  placeholder="110005"
                  value={onboardingPincode}
                  onChange={(e) => setOnboardingPincode(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submittingOnboarding}
              className="mt-4 flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 active:scale-95 disabled:scale-100 disabled:bg-emerald-400 text-white font-bold py-3 px-6 rounded-xl transition-all cursor-pointer disabled:cursor-not-allowed"
            >
              <span>{submittingOnboarding ? "Registering Shop..." : "Create Business Profile"}</span>
              {!submittingOnboarding && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <ShopContext.Provider
      value={{
        user,
        shops,
        activeShop,
        setActiveShop,
        loading,
        token,
        refreshShops,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
}

export function useShop() {
  const context = useContext(ShopContext);
  if (context === undefined) {
    throw new Error("useShop must be used within a ShopProvider");
  }
  return context;
}
