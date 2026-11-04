"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";
import { Rocket, Loader2, Mail, Lock, ArrowRight, UserPlus, LogIn } from "lucide-react";
import ObsidianButton from "@/components/ui/ObsidianButton";

type AuthMode = "login" | "signup";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    const supabase = createClient();

    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        setError(error.message);
        setLoading(false);
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } else {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) {
        setError(error.message);
        setLoading(false);
      } else {
        setSuccess(
          "Verification link sent. Check your email to complete registration."
        );
        setLoading(false);
      }
    }
  };

  return (
    <main className="min-h-screen bg-[#030303] flex items-center justify-center relative overflow-hidden">
      {/* Ambient background glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary-brand/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-accent-violet/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md mx-auto px-6 relative z-10">
        {/* Logo */}
        <div className="flex flex-col items-center mb-12">
          <div className="size-14 rounded-2xl bg-primary-brand/10 flex items-center justify-center border border-white/10 shadow-[0_0_40px_rgba(99,102,241,0.15)] mb-6">
            <Rocket className="size-7 text-primary-brand" />
          </div>
          <h1 className="text-2xl font-black text-white uppercase tracking-tighter leading-none italic">
            SprintFounders
          </h1>
          <p className="text-[10px] font-data text-slate-500 uppercase tracking-[0.3em] mt-2">
            Autonomous AI Sprint System
          </p>
        </div>

        {/* Auth Card */}
        <div className="bg-white/[0.02] border border-white/[0.05] rounded-3xl p-8 backdrop-blur-2xl shadow-2xl">
          {/* Mode Toggle */}
          <div className="flex rounded-2xl bg-white/[0.02] border border-white/[0.05] p-1 mb-8">
            <button
              onClick={() => { setMode("login"); setError(null); setSuccess(null); }}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-[0.15em] transition-all duration-300 ${
                mode === "login"
                  ? "bg-primary-brand/10 text-primary-brand border border-primary-brand/20 shadow-lg"
                  : "text-slate-500 hover:text-slate-300"
              }`}
            >
              <LogIn className="size-3.5" />
              Sign In
            </button>
            <button
              onClick={() => { setMode("signup"); setError(null); setSuccess(null); }}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-[0.15em] transition-all duration-300 ${
                mode === "signup"
                  ? "bg-primary-brand/10 text-primary-brand border border-primary-brand/20 shadow-lg"
                  : "text-slate-500 hover:text-slate-300"
              }`}
            >
              <UserPlus className="size-3.5" />
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div className="space-y-2">
              <label className="text-[9px] font-data font-black text-slate-500 uppercase tracking-[0.25em] block">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-slate-600" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="operator@venture.com"
                  className="w-full pl-12 pr-4 py-3 bg-white/[0.03] border border-white/[0.05] rounded-xl text-sm text-white placeholder:text-slate-600 font-sans focus:outline-none focus:border-primary-brand/40 focus:ring-1 focus:ring-primary-brand/20 transition-all"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-2">
              <label className="text-[9px] font-data font-black text-slate-500 uppercase tracking-[0.25em] block">
                Access Key
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-slate-600" />
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-12 pr-4 py-3 bg-white/[0.03] border border-white/[0.05] rounded-xl text-sm text-white placeholder:text-slate-600 font-sans focus:outline-none focus:border-primary-brand/40 focus:ring-1 focus:ring-primary-brand/20 transition-all"
                />
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-[11px] font-bold tracking-wide">
                {error}
              </div>
            )}

            {/* Success */}
            {success && (
              <div className="px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-bold tracking-wide">
                {success}
              </div>
            )}

            {/* Submit */}
            <ObsidianButton
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 h-12"
            >
              {loading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <>
                  <span className="text-xs font-black uppercase tracking-widest">
                    {mode === "login" ? "Authenticate" : "Initialize Account"}
                  </span>
                  <ArrowRight className="size-4" />
                </>
              )}
            </ObsidianButton>
          </form>
        </div>

        {/* Footer */}
        <p className="text-center text-[9px] font-data text-slate-600 uppercase tracking-[0.2em] mt-8">
          Encrypted • End-to-End • Zero Trust Architecture
        </p>
      </div>
    </main>
  );
}
