"use client";

import { useState, useEffect } from "react";
import { Save, HelpCircle, ArrowRight, Loader2 } from "lucide-react";
import { useShop } from "../../../lib/ShopContext";
import { api } from "../../../lib/api";

export default function SettingsPage() {
  const { activeShop, token, refreshShops } = useShop();
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  // Form states
  const [shopName, setShopName] = useState("");
  const [gstin, setGstin] = useState("");
  const [taxType, setTaxType] = useState("gst_exclusive");
  const [template, setTemplate] = useState("normal");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");
  const [defaultTaxRate, setDefaultTaxRate] = useState("18.00");

  useEffect(() => {
    if (activeShop) {
      setShopName(activeShop.name);
      setGstin(activeShop.gstNumber || "");
      setTaxType(activeShop.taxType);
      setTemplate(activeShop.invoiceTemplate);
      setPhone(activeShop.phone);
      setEmail(activeShop.email || "");
      setAddressLine1(activeShop.addressLine1);
      setCity(activeShop.city);
      setState(activeShop.state);
      setPincode(activeShop.pincode);
      setDefaultTaxRate(parseFloat(activeShop.defaultTaxRate).toString());
      setLoading(false);
    }
  }, [activeShop]);

  const handleSave = async () => {
    if (!activeShop || !token) return;
    setIsSaving(true);
    setSaveStatus("idle");
    setErrorMsg("");

    try {
      await api.updateShop(
        activeShop.id,
        {
          name: shopName,
          gstNumber: gstin || null,
          addressLine1,
          city,
          state,
          pincode,
          phone,
          email: email || null,
          taxType,
          defaultTaxRate,
          invoiceTemplate: template,
        },
        token
      );
      setSaveStatus("success");
      await refreshShops();
      setTimeout(() => setSaveStatus("idle"), 3000);
    } catch (err: any) {
      setSaveStatus("error");
      setErrorMsg(err.message || "Failed to save settings.");
    } finally {
      setIsSaving(false);
    }
  };

  if (loading || !activeShop) {
    return (
      <div className="p-10 flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <Loader2 className="w-8 h-8 text-brand-green-light animate-spin" />
        <span className="text-sm font-medium text-slate-500">Loading shop profile...</span>
      </div>
    );
  }

  return (
    <div className="p-10 flex flex-col gap-8">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-extrabold tracking-tight text-slate-900 text-pretty">Console Settings</h1>
          <p className="text-sm text-slate-500 mt-1">Manage business profiles, invoicing templates, and tax defaults.</p>
        </div>
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="inline-flex items-center justify-center gap-2 bg-brand-green-light hover:bg-brand-green-dark active:scale-95 disabled:scale-100 disabled:bg-brand-green-light/60 text-white text-sm font-semibold px-6 h-10 rounded-xl shadow-md shadow-brand-green-light/10 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green-light/50 cursor-pointer disabled:cursor-not-allowed"
        >
          {isSaving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" aria-hidden="true" />
          )}
          <span>{isSaving ? "Saving…" : "Save Settings"}</span>
        </button>
      </header>

      {saveStatus === "success" && (
        <div className="bg-brand-green-light/10 border border-brand-green-light/15 text-brand-green-light text-sm font-medium px-4 py-3 rounded-xl flex items-center gap-2 shadow-sm animate-fade-in" role="alert" aria-live="polite">
          <span className="w-1.5 h-1.5 rounded-full bg-brand-green-light animate-pulse" />
          <span>Settings saved successfully!</span>
        </div>
      )}

      {saveStatus === "error" && (
        <div className="bg-rose-50 border border-rose-100 text-rose-800 text-sm font-medium px-4 py-3 rounded-xl flex items-center gap-2 shadow-sm animate-fade-in" role="alert">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Form Fields Card */}
        <div className="lg:col-span-8 bg-white border border-slate-100/80 p-8 rounded-2xl shadow-sm flex flex-col gap-6">
          <h2 className="font-heading font-bold text-lg border-b border-slate-100 pb-4 text-slate-800">Shop Configuration</h2>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label htmlFor="shop-name" className="text-xs font-bold text-slate-400 uppercase tracking-wider">Shop Name *</label>
              <input
                id="shop-name"
                type="text"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                autoComplete="off"
                className="border border-slate-200 bg-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green-light/20 focus:border-brand-green-light transition-all duration-200 font-medium"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="gstin-number" className="text-xs font-bold text-slate-400 uppercase tracking-wider">GSTIN Number</label>
              <input
                id="gstin-number"
                type="text"
                value={gstin}
                onChange={(e) => setGstin(e.target.value)}
                autoComplete="off"
                className="border border-slate-200 bg-white rounded-xl px-4 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand-green-light/20 focus:border-brand-green-light transition-all duration-200"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label htmlFor="shop-phone" className="text-xs font-bold text-slate-400 uppercase tracking-wider">Contact Phone *</label>
              <input
                id="shop-phone"
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                autoComplete="off"
                className="border border-slate-200 bg-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green-light/20 focus:border-brand-green-light transition-all duration-200 font-medium"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="shop-email" className="text-xs font-bold text-slate-400 uppercase tracking-wider">Contact Email</label>
              <input
                id="shop-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="off"
                className="border border-slate-200 bg-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green-light/20 focus:border-brand-green-light transition-all duration-200 font-medium"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="shop-address" className="text-xs font-bold text-slate-400 uppercase tracking-wider">Address Line 1 *</label>
            <input
              id="shop-address"
              type="text"
              value={addressLine1}
              onChange={(e) => setAddressLine1(e.target.value)}
              className="border border-slate-200 bg-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green-light/20 focus:border-brand-green-light transition-all duration-200 font-medium"
            />
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="flex flex-col gap-2">
              <label htmlFor="shop-city" className="text-xs font-bold text-slate-400 uppercase tracking-wider">City *</label>
              <input
                id="shop-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="border border-slate-200 bg-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green-light/20 focus:border-brand-green-light transition-all duration-200 font-medium"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="shop-state" className="text-xs font-bold text-slate-400 uppercase tracking-wider">State *</label>
              <input
                id="shop-state"
                type="text"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="border border-slate-200 bg-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green-light/20 focus:border-brand-green-light transition-all duration-200 font-medium"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="shop-pincode" className="text-xs font-bold text-slate-400 uppercase tracking-wider">Pincode *</label>
              <input
                id="shop-pincode"
                type="text"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                className="border border-slate-200 bg-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green-light/20 focus:border-brand-green-light transition-all duration-200 font-medium"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6 pt-4 border-t border-slate-100">
            <div className="flex flex-col gap-2">
              <label htmlFor="tax-type" className="text-xs font-bold text-slate-400 uppercase tracking-wider">GST Type Selection</label>
              <select
                id="tax-type"
                value={taxType}
                onChange={(e) => setTaxType(e.target.value)}
                className="border border-slate-200 bg-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green-light/20 focus:border-brand-green-light transition-all duration-200 font-medium cursor-pointer"
              >
                <option value="gst_exclusive">GST Exclusive (Recommended)</option>
                <option value="gst_inclusive">GST Inclusive</option>
                <option value="no_tax">No Tax / Zero GST</option>
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="tax-rate" className="text-xs font-bold text-slate-400 uppercase tracking-wider">Default Tax Rate (%)</label>
              <input
                id="tax-rate"
                type="number"
                step="0.01"
                value={defaultTaxRate}
                onChange={(e) => setDefaultTaxRate(e.target.value)}
                className="border border-slate-200 bg-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green-light/20 focus:border-brand-green-light transition-all duration-200 font-medium"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="invoice-layout" className="text-xs font-bold text-slate-400 uppercase tracking-wider">Default Invoice Layout</label>
              <select
                id="invoice-layout"
                value={template}
                onChange={(e) => setTemplate(e.target.value)}
                className="border border-slate-200 bg-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green-light/20 focus:border-brand-green-light transition-all duration-200 font-medium cursor-pointer"
              >
                <option value="normal">Normal Receipt Template</option>
                <option value="gst">GST Invoice A4 Template</option>
                <option value="thermal">Compact Thermal Template</option>
              </select>
            </div>
          </div>
        </div>

        {/* Sidebar Info Card */}
        <div className="lg:col-span-4 bg-white border border-slate-100/80 p-6 rounded-2xl shadow-sm h-fit flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-brand-green-light" aria-hidden="true" />
            <h3 className="font-heading font-bold text-slate-800">Need Help?</h3>
          </div>
          <p className="text-sm text-slate-500 leading-relaxed font-normal">
            Changing invoice defaults will instantly update the receipt templates for your mobile cash registers. Make sure your thermal printer size matches your template.
          </p>
          <a
            href="https://barbiller.com/docs/printing"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-brand-green-light hover:text-brand-green-dark font-bold text-xs transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green-light/30 rounded py-0.5"
          >
            <span>Read Invoicing Guide</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
