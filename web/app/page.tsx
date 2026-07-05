import Link from "next/link";
import { 
  ScanLine, 
  Printer, 
  CloudLightning, 
  ArrowRight, 
  Play, 
  CheckCircle2, 
  Zap, 
  ShieldCheck, 
  Database 
} from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Navigation */}
      <nav className="border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img 
              src="/favicon.svg" 
              alt="BarBiller Logo" 
              className="w-10 h-10 rounded-xl shadow-md shadow-emerald-500/20" 
            />
            <span className="font-semibold text-lg tracking-tight text-slate-900">
              BarBiller
            </span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-emerald-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/30 rounded px-2 py-1">Features</a>
            <a href="#onboarding" className="hover:text-emerald-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/30 rounded px-2 py-1">Onboarding</a>
            <a href="#about" className="hover:text-emerald-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/30 rounded px-2 py-1">About</a>
          </div>
          <Link
            href="/dashboard"
            className="bg-emerald-500 hover:bg-emerald-600 active:scale-95 transition-[color,transform] duration-200 text-white text-sm font-semibold px-5 h-10 rounded-xl shadow-md shadow-emerald-500/10 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50"
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="py-20 md:py-32 px-6 max-w-7xl mx-auto grid md:grid-cols-12 gap-12 items-center">
        <div className="md:col-span-7 flex flex-col gap-6 text-center md:text-left">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-900 leading-tight text-balance">
            Smart Billing for <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-green-600">
              Every Retailer
            </span>
          </h1>
          <p className="text-lg text-slate-600 max-w-xl leading-relaxed text-pretty">
            Scan barcodes, generate bills in seconds, manage stock offline, and keep all your shop data synced with resilient cloud connectivity.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start mt-4">
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 active:scale-95 transition-[color,transform] duration-200 text-white font-semibold px-8 h-12 rounded-xl shadow-lg shadow-emerald-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50"
            >
              <span>Start Free Trial</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <button className="inline-flex items-center justify-center gap-2 border border-slate-200 bg-white hover:bg-slate-50 active:scale-95 transition-[background-color,transform] duration-200 text-slate-700 font-semibold px-8 h-12 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50">
              <Play className="w-4 h-4 fill-slate-700 text-slate-700" aria-hidden="true" />
              <span>Watch Demo</span>
            </button>
          </div>
        </div>
        <div className="md:col-span-5 relative flex justify-center">
          <div className="w-[300px] h-[600px] bg-slate-950 rounded-[40px] p-3 shadow-2xl border-4 border-slate-800 relative z-10 hover:rotate-1 transition-transform duration-500">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-slate-800 rounded-b-2xl z-20" />
            <div className="w-full h-full bg-gradient-to-b from-emerald-600 to-emerald-700 rounded-[30px] overflow-hidden flex flex-col p-6 text-white justify-between relative">
              <div className="flex justify-between items-center z-10">
                <span className="font-semibold text-sm">BarBiller Mobile</span>
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-xs">🔔</div>
              </div>
              <div className="my-auto text-center flex flex-col gap-4 z-10">
                <span className="text-xs uppercase tracking-wider opacity-85">Today's Sales</span>
                <span className="text-3.5xl font-extrabold font-mono tabular-nums">₹24,680.00</span>
                <span className="text-[10px] bg-white/20 self-center px-2.5 py-1 rounded-full font-medium">+12.5% from yesterday</span>
              </div>
              <div className="bg-white rounded-2xl p-4 text-slate-900 text-xs flex flex-col gap-3 z-10 shadow-lg">
                <div className="font-bold text-slate-700">Quick Actions</div>
                <div className="grid grid-cols-2 gap-2 mt-0.5">
                  <div className="bg-slate-50 p-2.5 rounded-xl text-center font-bold border border-slate-100 hover:bg-slate-100/70 transition-colors">Scan Barcode</div>
                  <div className="bg-slate-50 p-2.5 rounded-xl text-center font-bold border border-slate-100 hover:bg-slate-100/70 transition-colors">Create Bill</div>
                </div>
              </div>
            </div>
            {/* Ambient glows */}
            <div className="absolute -inset-4 bg-emerald-500/10 blur-2xl -z-10 rounded-full" />
          </div>
        </div>
      </header>

      {/* Features Grid */}
      <section id="features" className="py-24 bg-white px-6 border-t border-slate-100">
        <div className="max-w-7xl mx-auto flex flex-col gap-16">
          <div className="text-center flex flex-col gap-4 max-w-xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 text-balance leading-tight">
              Built for speed, accuracy, and trust
            </h2>
            <p className="text-slate-600 text-pretty">
              Automate billing and inventory tasks so you can focus on growing your business.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-8 rounded-2xl border border-slate-100 bg-slate-50/50 flex flex-col gap-5 hover:shadow-md transition-shadow duration-200">
              <div className="w-12 h-12 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center justify-center text-emerald-600 shrink-0">
                <ScanLine className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-2">
                <h3 className="font-bold text-lg text-slate-900">Instant Scanning</h3>
                <p className="text-sm text-slate-600 leading-relaxed font-normal">
                  Scan barcodes using your phone camera. Cache shop catalog locally for zero-latency lookups.
                </p>
              </div>
            </div>
            <div className="p-8 rounded-2xl border border-slate-100 bg-slate-50/50 flex flex-col gap-5 hover:shadow-md transition-shadow duration-200">
              <div className="w-12 h-12 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center justify-center text-emerald-600 shrink-0">
                <Printer className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-2">
                <h3 className="font-bold text-lg text-slate-900">Flexible Output</h3>
                <p className="text-sm text-slate-600 leading-relaxed font-normal">
                  Print bills directly to 58mm/80mm Bluetooth thermal printers, or save them instantly as PDFs to share via WhatsApp.
                </p>
              </div>
            </div>
            <div className="p-8 rounded-2xl border border-slate-100 bg-slate-50/50 flex flex-col gap-5 hover:shadow-md transition-shadow duration-200">
              <div className="w-12 h-12 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center justify-center text-emerald-600 shrink-0">
                <CloudLightning className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-2">
                <h3 className="font-bold text-lg text-slate-900">Offline-First Sync</h3>
                <p className="text-sm text-slate-600 leading-relaxed font-normal">
                  Bill customers offline in airplane mode. Changes queue automatically and sync when you're back online.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Onboarding Timeline Section */}
      <section id="onboarding" className="py-24 bg-slate-50 px-6 border-t border-slate-200/50">
        <div className="max-w-7xl mx-auto flex flex-col gap-16">
          <div className="text-center flex flex-col gap-4 max-w-xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 text-balance leading-tight">
              Get running in 3 simple steps
            </h2>
            <p className="text-slate-600 text-pretty">
              Setup is fully automatic. You can begin generating professional tax invoices immediately.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-12 relative">
            <div className="flex flex-col gap-5 relative z-10 bg-white border border-slate-100 rounded-2xl p-6.5 shadow-sm hover:shadow-md transition-shadow duration-200">
              <div className="w-10 h-10 rounded-full bg-emerald-500 text-white font-extrabold text-sm flex items-center justify-center">
                1
              </div>
              <div>
                <h3 className="font-bold text-lg text-slate-900">Register Shop</h3>
                <p className="text-sm text-slate-500 leading-relaxed font-normal mt-2">
                  Input your business profile details, GSTIN number, and choose your preferred invoice format options.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-5 relative z-10 bg-white border border-slate-100 rounded-2xl p-6.5 shadow-sm hover:shadow-md transition-shadow duration-200">
              <div className="w-10 h-10 rounded-full bg-emerald-500 text-white font-extrabold text-sm flex items-center justify-center">
                2
              </div>
              <div>
                <h3 className="font-bold text-lg text-slate-900">Populate Catalog</h3>
                <p className="text-sm text-slate-500 leading-relaxed font-normal mt-2">
                  Scan barcodes with your device to pull verified details from our global database, or add custom products.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-5 relative z-10 bg-white border border-slate-100 rounded-2xl p-6.5 shadow-sm hover:shadow-md transition-shadow duration-200">
              <div className="w-10 h-10 rounded-full bg-emerald-500 text-white font-extrabold text-sm flex items-center justify-center">
                3
              </div>
              <div>
                <h3 className="font-bold text-lg text-slate-900">Scan & Emits</h3>
                <p className="text-sm text-slate-500 leading-relaxed font-normal mt-2">
                  Open terminal, scan barcodes on client checkout, take payment details, and print receipts instantly.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-24 bg-white px-6 border-t border-slate-100">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 flex flex-col gap-6">
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 leading-tight text-balance">
              Resilient POS architecture built for actual shop realities
            </h2>
            <p className="text-slate-600 leading-relaxed text-pretty">
              Internet connections drop, systems crash, and devices get misplaced. BarBiller is engineered from the ground up to solve connectivity issues for high-throughput retailers.
            </p>
            <p className="text-slate-600 leading-relaxed text-pretty font-normal">
              By locally caching catalogs and using an asynchronous offline sync queue, your registers never freeze. It works in cell dead-zones, basement markets, and during sudden ISP outages.
            </p>
            
            <div className="grid sm:grid-cols-3 gap-6 mt-4">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
                <span className="text-xs font-semibold text-slate-700">Offline Scan Database</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
                <span className="text-xs font-semibold text-slate-700">Automatic Sync Queue</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
                <span className="text-xs font-semibold text-slate-700">Bluetooth Receipt Printing</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-slate-900 rounded-3xl p-8 text-white flex flex-col gap-6 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl" />
            <h3 className="font-bold text-lg tracking-tight">Technical Highlights</h3>
            
            <div className="flex flex-col gap-4">
              <div className="flex gap-4">
                <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                  <Zap className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                </div>
                <div>
                  <h4 className="text-sm font-bold">Scanning Speed</h4>
                  <p className="text-xs text-slate-400 mt-1">Scanner lookup processes in under 100ms via locally-hosted database lookups.</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                </div>
                <div>
                  <h4 className="text-sm font-bold">Data Security</h4>
                  <p className="text-xs text-slate-400 mt-1">End-to-end TLS encryption with SQLite local storage fallbacks.</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                  <Database className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                </div>
                <div>
                  <h4 className="text-sm font-bold">Local Storage Limit</h4>
                  <p className="text-xs text-slate-400 mt-1">Handles up to 100,000 products locally on mobile devices without lag.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12 px-6 border-t border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <img 
              src="/favicon.svg" 
              alt="BarBiller Logo" 
              className="w-8 h-8 rounded-lg" 
            />
            <span className="font-semibold text-white">BarBiller</span>
          </div>
          <span className="text-xs font-normal">
            &copy; {new Date().getFullYear()} BarBiller. All rights reserved.
          </span>
        </div>
      </footer>
    </div>
  );
}
