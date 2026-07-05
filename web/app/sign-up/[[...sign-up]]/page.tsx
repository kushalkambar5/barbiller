import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Decorative background glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />
      
      <div className="z-10 flex flex-col items-center gap-6">
        <div className="flex items-center gap-3">
          <img 
            src="/favicon.svg" 
            alt="BarBiller Logo" 
            className="w-10 h-10 rounded-xl shadow-md shadow-emerald-500/20" 
          />
          <span className="font-semibold text-2xl tracking-tight text-white">
            BarBiller
          </span>
        </div>
        
        <SignUp
          appearance={{
            elements: {
              card: "bg-slate-950/80 backdrop-blur-md border border-slate-800 shadow-2xl rounded-2xl",
              headerTitle: "text-white font-bold",
              headerSubtitle: "text-slate-400",
              socialButtonsBlockButton: "bg-slate-900 border-slate-800 text-white hover:bg-slate-800",
              socialButtonsBlockButtonText: "text-white font-medium",
              formButtonPrimary: "bg-emerald-500 hover:bg-emerald-600 text-white font-semibold transition-all",
              formFieldLabel: "text-slate-300 font-medium",
              formFieldInput: "bg-slate-900 border-slate-800 text-white focus:ring-emerald-500 focus:border-emerald-500",
              footerActionText: "text-slate-400",
              footerActionLink: "text-emerald-400 hover:text-emerald-500",
              identityPreviewText: "text-white",
              identityPreviewEditButtonIcon: "text-emerald-400",
            },
          }}
        />
      </div>
    </div>
  );
}
