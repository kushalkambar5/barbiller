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
  Database,
  Menu,
  Bell,
  Plus,
  Users,
  BarChart3,
  Barcode
} from "lucide-react";
import Logo from "../components/Logo";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-brand-green-light/35">
      {/* Navigation */}
      <nav className="border-b border-slate-200/60 bg-white/70 backdrop-blur-xl sticky top-0 z-50 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green-light/45 rounded-lg">
            <Logo className="h-9" />
          </Link>
          <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600">
            <a href="#features" className="hover:text-brand-green-light transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green-light/30 rounded px-2 py-1">Features</a>
            <a href="#onboarding" className="hover:text-brand-green-light transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green-light/30 rounded px-2 py-1">Onboarding</a>
            <a href="#about" className="hover:text-brand-green-light transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green-light/30 rounded px-2 py-1">About</a>
          </div>
          <Link
            href="/dashboard"
            className="bg-brand-green-light hover:bg-brand-green-dark active:scale-95 transition-[color,transform] duration-200 text-white text-sm font-semibold px-5.5 h-10 rounded-xl shadow-md shadow-brand-green-light/15 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green-light/50 cursor-pointer"
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="py-20 md:py-32 px-6 max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 items-center relative overflow-visible">
        {/* Decorative background glows (Algorithmic Art effect) */}
        <div className="absolute -top-12 -left-20 w-72 h-72 bg-brand-green-light/10 rounded-full blur-3xl -z-10 pointer-events-none" />
        <div className="absolute top-1/2 right-1/4 w-96 h-96 bg-brand-blue/5 rounded-full blur-3xl -z-10 pointer-events-none" />

        <div className="lg:col-span-7 flex flex-col gap-6 text-center lg:text-left">
          <h1 className="text-4xl md:text-6xl font-heading font-extrabold tracking-tight text-slate-900 leading-tight text-balance">
            Smart Billing for <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-green-light to-brand-blue">
              Every Retailer
            </span>
          </h1>
          <p className="text-lg text-slate-600 max-w-xl leading-relaxed text-pretty font-normal">
            Scan barcodes, generate bills in seconds, manage stock offline, and keep all your shop data synced with resilient cloud connectivity. Build trust with speed and accuracy.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mt-4">
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center gap-2 bg-brand-green-light hover:bg-brand-green-dark active:scale-95 transition-[color,transform] duration-200 text-white font-semibold px-8 h-12 rounded-xl shadow-lg shadow-brand-green-light/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green-light/50 cursor-pointer"
            >
              <span>Try Bar Biller Now</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <button className="inline-flex items-center justify-center gap-2 border border-slate-200 bg-white hover:bg-slate-50 active:scale-95 transition-[background-color,transform] duration-200 text-slate-700 font-semibold px-8 h-12 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green-light/50 cursor-pointer">
              <Play className="w-4 h-4 fill-slate-700 text-slate-700" aria-hidden="true" />
              <span>Watch Demo</span>
            </button>
          </div>
        </div>

        {/* High-Fidelity Mobile Mockup (matching the brand image app screens) */}
        <div className="lg:col-span-5 relative flex justify-center mt-8 lg:mt-0">
          {/* Ambient Glows */}
          <div className="absolute -inset-10 bg-gradient-to-tr from-brand-green-light/10 to-brand-blue/10 blur-3xl -z-10 rounded-full" />
          
          <div className="w-[310px] h-[620px] bg-slate-950 rounded-[44px] p-3.5 shadow-2xl border-4 border-slate-800 relative z-10 hover:-translate-y-2 hover:rotate-1 hover:shadow-brand-green-light/10 transition-all duration-500 group">
            {/* Phone Speaker Notch */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-slate-800 rounded-b-2xl z-20" />
            
            {/* Phone Screen App Container */}
            <div className="w-full h-full bg-brand-navy rounded-[32px] overflow-hidden flex flex-col p-5 text-white justify-between relative border border-slate-800">
              
              {/* App Top Navigation bar */}
              <div className="flex justify-between items-center z-10 pt-2 pb-3">
                <Menu className="w-5 h-5 text-slate-400 cursor-pointer hover:text-white" />
                <Logo iconOnly className="h-6" />
                <div className="relative cursor-pointer">
                  <Bell className="w-5 h-5 text-slate-400 hover:text-white" />
                  <span className="absolute top-0.5 right-0.5 w-2 h-2 bg-brand-green-light rounded-full border border-brand-navy" />
                </div>
              </div>

              {/* Greeting */}
              <div className="z-10 text-left px-1">
                <h4 className="text-sm font-extrabold text-white">Hello, Shop Owner 👋</h4>
                <p className="text-[10px] text-slate-400 mt-0.5">Here's your business overview</p>
              </div>

              {/* Today's Sales Gradient Card */}
              <div className="bg-gradient-to-br from-brand-green-light to-brand-green-dark rounded-2xl p-4 text-left flex flex-col gap-2.5 z-10 shadow-lg shadow-brand-green-light/10 mt-3">
                <div>
                  <span className="text-[10px] text-white/80 uppercase font-semibold tracking-wider">Today's Sales</span>
                  <div className="text-2.5xl font-extrabold font-mono tracking-tight mt-1">₹24,680.00</div>
                </div>
                <div className="bg-white/15 self-start px-2.5 py-1 rounded-full text-[9px] font-bold">
                  +12.5% from yesterday
                </div>
              </div>

              {/* Counts Grid (Bills, Items, Customers) */}
              <div className="grid grid-cols-3 gap-2.5 mt-3 z-10">
                <div className="bg-white/5 border border-white/5 rounded-xl p-2.5 text-center">
                  <div className="text-[9px] text-slate-400 uppercase font-semibold">Bills</div>
                  <div className="text-sm font-extrabold mt-0.5">32</div>
                </div>
                <div className="bg-white/5 border border-white/5 rounded-xl p-2.5 text-center">
                  <div className="text-[9px] text-slate-400 uppercase font-semibold">Items</div>
                  <div className="text-sm font-extrabold mt-0.5">128</div>
                </div>
                <div className="bg-white/5 border border-white/5 rounded-xl p-2.5 text-center">
                  <div className="text-[9px] text-slate-400 uppercase font-semibold">Cust</div>
                  <div className="text-sm font-extrabold mt-0.5">18</div>
                </div>
              </div>

              {/* Quick Actions Panel */}
              <div className="bg-white/5 border border-white/5 rounded-2xl p-3.5 text-left z-10 mt-3">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Quick Actions</div>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  <div className="bg-white/5 border border-white/5 p-2 rounded-xl text-center hover:bg-brand-green-light/20 transition-all cursor-pointer">
                    <Barcode className="w-4 h-4 mx-auto text-brand-green-light mb-1" />
                    <span className="text-[9px] font-bold block">Scan Barcode</span>
                  </div>
                  <div className="bg-white/5 border border-white/5 p-2 rounded-xl text-center hover:bg-brand-blue/20 transition-all cursor-pointer">
                    <Plus className="w-4 h-4 mx-auto text-brand-blue mb-1" />
                    <span className="text-[9px] font-bold block">Create Bill</span>
                  </div>
                </div>
              </div>

              {/* Recent Bills List */}
              <div className="bg-white/5 border border-white/5 rounded-2xl p-3.5 text-left z-10 mt-3 flex-1 flex flex-col justify-between max-h-[160px] overflow-hidden">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Recent Bills</div>
                <div className="flex flex-col gap-2 mt-1.5 overflow-y-auto">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="font-mono text-slate-300">INV-1023</span>
                    <span className="font-mono font-bold text-brand-green-light">₹1,250.00</span>
                  </div>
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="font-mono text-slate-300">INV-1022</span>
                    <span className="font-mono font-bold text-brand-green-light">₹980.00</span>
                  </div>
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="font-mono text-slate-300">INV-1021</span>
                    <span className="font-mono font-bold text-brand-green-light">₹2,500.00</span>
                  </div>
                </div>
              </div>

              {/* Bottom Nav Bar */}
              <div className="border-t border-white/5 pt-3.5 mt-3 flex justify-around items-center z-10 text-[9px] text-slate-400">
                <div className="flex flex-col items-center gap-0.5 cursor-pointer text-brand-green-light">
                  <ScanLine className="w-4 h-4" />
                  <span>Bills</span>
                </div>
                <div className="w-8 h-8 rounded-full bg-brand-green-light text-white flex items-center justify-center -translate-y-2 cursor-pointer shadow-md shadow-brand-green-light/35 hover:scale-105 active:scale-95 transition-transform duration-200">
                  <Barcode className="w-4.5 h-4.5" />
                </div>
                <div className="flex flex-col items-center gap-0.5 cursor-pointer hover:text-white">
                  <Users className="w-4 h-4" />
                  <span>Products</span>
                </div>
              </div>

            </div>
          </div>
        </div>
      </header>

      {/* Features Bento Grid */}
      <section id="features" className="py-24 bg-white px-6 border-t border-slate-200/50">
        <div className="max-w-7xl mx-auto flex flex-col gap-16">
          <div className="text-center flex flex-col gap-4 max-w-xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-heading font-extrabold text-slate-900 text-balance leading-tight">
              Built for speed, accuracy, and trust
            </h2>
            <p className="text-slate-600 text-pretty font-normal text-sm">
              Automate billing and inventory tasks so you can focus on growing your business.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="p-8 rounded-3xl border border-slate-100 bg-slate-50/40 flex flex-col gap-6 hover:shadow-xl hover:-translate-y-1 hover:border-brand-green-light/20 transition-all duration-300 group">
              <div className="w-12 h-12 bg-brand-green-light/10 border border-brand-green-light/20 rounded-2xl flex items-center justify-center text-brand-green-light shrink-0 transition-transform duration-300 group-hover:scale-110">
                <ScanLine className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-2.5">
                <h3 className="font-heading font-bold text-lg text-slate-900">Instant Scanning</h3>
                <p className="text-sm text-slate-600 leading-relaxed font-normal">
                  Scan barcodes using your phone camera. Cache shop catalog locally for zero-latency lookups.
                </p>
              </div>
            </div>

            {/* Feature 2 */}
            <div className="p-8 rounded-3xl border border-slate-100 bg-slate-50/40 flex flex-col gap-6 hover:shadow-xl hover:-translate-y-1 hover:border-brand-green-light/20 transition-all duration-300 group">
              <div className="w-12 h-12 bg-brand-green-light/10 border border-brand-green-light/20 rounded-2xl flex items-center justify-center text-brand-green-light shrink-0 transition-transform duration-300 group-hover:scale-110">
                <Printer className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-2.5">
                <h3 className="font-heading font-bold text-lg text-slate-900">Flexible Output</h3>
                <p className="text-sm text-slate-600 leading-relaxed font-normal">
                  Print bills directly to 58mm/80mm Bluetooth thermal printers, or save them instantly as PDFs to share via WhatsApp.
                </p>
              </div>
            </div>

            {/* Feature 3 */}
            <div className="p-8 rounded-3xl border border-slate-100 bg-slate-50/40 flex flex-col gap-6 hover:shadow-xl hover:-translate-y-1 hover:border-brand-green-light/20 transition-all duration-300 group">
              <div className="w-12 h-12 bg-brand-green-light/10 border border-brand-green-light/20 rounded-2xl flex items-center justify-center text-brand-green-light shrink-0 transition-transform duration-300 group-hover:scale-110">
                <CloudLightning className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-2.5">
                <h3 className="font-heading font-bold text-lg text-slate-900">Offline-First Sync</h3>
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
            <h2 className="text-3xl md:text-4xl font-heading font-extrabold text-slate-900 text-balance leading-tight">
              Get running in 3 simple steps
            </h2>
            <p className="text-slate-600 text-pretty font-normal text-sm">
              Setup is fully automatic. You can begin generating professional tax invoices immediately.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="flex flex-col gap-5 bg-white border border-slate-100 rounded-3xl p-8 shadow-sm hover:shadow-md hover:border-slate-200 transition-all duration-300">
              <div className="w-10 h-10 rounded-2xl bg-brand-green-light text-white font-extrabold text-sm flex items-center justify-center">
                1
              </div>
              <div>
                <h3 className="font-heading font-bold text-lg text-slate-900">Register Shop</h3>
                <p className="text-sm text-slate-500 leading-relaxed font-normal mt-2">
                  Input your business profile details, GSTIN number, and choose your preferred invoice format options.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-5 bg-white border border-slate-100 rounded-3xl p-8 shadow-sm hover:shadow-md hover:border-slate-200 transition-all duration-300">
              <div className="w-10 h-10 rounded-2xl bg-brand-green-light text-white font-extrabold text-sm flex items-center justify-center">
                2
              </div>
              <div>
                <h3 className="font-heading font-bold text-lg text-slate-900">Populate Catalog</h3>
                <p className="text-sm text-slate-500 leading-relaxed font-normal mt-2">
                  Scan barcodes with your device to pull verified details from our database, or add custom products.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-5 bg-white border border-slate-100 rounded-3xl p-8 shadow-sm hover:shadow-md hover:border-slate-200 transition-all duration-300">
              <div className="w-10 h-10 rounded-2xl bg-brand-green-light text-white font-extrabold text-sm flex items-center justify-center">
                3
              </div>
              <div>
                <h3 className="font-heading font-bold text-lg text-slate-900">Scan & Print</h3>
                <p className="text-sm text-slate-500 leading-relaxed font-normal mt-2">
                  Open terminal, scan barcodes on client checkout, take payment details, and print receipts instantly.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-24 bg-white px-6 border-t border-slate-200/50">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 flex flex-col gap-6">
            <h2 className="text-3xl md:text-4xl font-heading font-extrabold text-slate-900 leading-tight text-balance">
              Resilient POS architecture built for actual shop realities
            </h2>
            <p className="text-slate-600 leading-relaxed text-pretty font-normal text-sm">
              Internet connections drop, systems crash, and devices get misplaced. BarBiller is engineered from the ground up to solve connectivity issues for high-throughput retailers.
            </p>
            <p className="text-slate-600 leading-relaxed text-pretty font-normal text-sm">
              By locally caching catalogs and using an asynchronous offline sync queue, your registers never freeze. It works in cell dead-zones, basement markets, and during sudden ISP outages.
            </p>
            
            <div className="grid sm:grid-cols-3 gap-6 mt-4">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-brand-green-light shrink-0" aria-hidden="true" />
                <span className="text-xs font-bold text-slate-700">Offline Database</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-brand-green-light shrink-0" aria-hidden="true" />
                <span className="text-xs font-bold text-slate-700">Auto Sync Queue</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-brand-green-light shrink-0" aria-hidden="true" />
                <span className="text-xs font-bold text-slate-700">Bluetooth Printing</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-brand-navy rounded-3xl p-8 text-white flex flex-col gap-6 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-brand-green-light/10 rounded-full blur-2xl" />
            <h3 className="font-heading font-bold text-lg tracking-tight">Technical Highlights</h3>
            
            <div className="flex flex-col gap-5">
              <div className="flex gap-4">
                <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                  <Zap className="w-4.5 h-4.5 text-brand-green-light" aria-hidden="true" />
                </div>
                <div>
                  <h4 className="text-sm font-bold">Scanning Speed</h4>
                  <p className="text-xs text-slate-400 mt-1">Scanner lookup processes in under 100ms via locally-hosted database lookups.</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4.5 h-4.5 text-brand-green-light" aria-hidden="true" />
                </div>
                <div>
                  <h4 className="text-sm font-bold">Data Security</h4>
                  <p className="text-xs text-slate-400 mt-1">End-to-end TLS encryption with SQLite local storage fallbacks.</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                  <Database className="w-4.5 h-4.5 text-brand-green-light" aria-hidden="true" />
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
      <footer className="bg-brand-navy text-slate-400 py-12 px-6 border-t border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <Link href="/">
            <Logo iconOnly className="h-8" />
          </Link>
          <span className="text-xs font-normal">
            &copy; {new Date().getFullYear()} BarBiller. All rights reserved.
          </span>
        </div>
      </footer>
    </div>
  );
}
