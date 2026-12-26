import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Check,
  Lock,
  Mail,
  ShieldCheck,
  User,
  Users2,
  Zap,
} from "lucide-react";
import { AxiosError } from "axios";

import { sendOtp } from "../../api/authApi";
import type { RegisterRequest } from "../../api/authApi";
import Input from "../../components/common/Input";

const validatePassword = (password: string) => {
  return {
    minLength: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /\d/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };
};

function Signup() {
  const navigate = useNavigate();

  // Multi-step progressive form state
  const [step, setStep] = useState<1 | 2>(1);

  // Form Fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [teamId, setTeamId] = useState("");
  const [password, setPassword] = useState("");

  const passwordRules = validatePassword(password);
  const strengthScore = Object.values(passwordRules).filter(Boolean).length;
  const strengthLabels = ["Required", "Weak", "Fair", "Good", "Strong", "Surgical"];

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Step 1 Validation
  const canContinueStep1 = Boolean(name.trim()) && Boolean(email.trim()) && Boolean(teamId.trim());

  // Step 2 Validation (All 5 rules fulfilled)
  const canSubmit = canContinueStep1 && strengthScore === 5;

  const handleNextStep = () => {
    if (!canContinueStep1) {
      setError("Please complete all identity fields before continuing.");
      return;
    }
    setError("");
    setStep(2);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting || !canSubmit) return;

    setError("");
    setSubmitting(true);

    const payload: RegisterRequest = {
      name: name.trim(),
      email: email.trim(),
      password,
      team_id: teamId.trim(),
      role: "Member",
    };

    try {
      await sendOtp(payload);
      navigate("/verify-otp", { state: { registration: payload } });
    } catch (err) {
      console.error(err);
      const detail =
        err instanceof AxiosError
          ? (err.response?.data?.detail as string | undefined)
          : undefined;
      setError(detail ?? "Registration failed. Please check your credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center max-h-[calc(100dvh-5.75rem)]">
      {/* LEFT COLUMN: Onboarding Context & Security Assurance */}
      <div className="lg:col-span-7 hidden lg:flex flex-col justify-between h-full max-h-[500px] space-y-4 text-left">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-brand-soft border border-brand/20 text-brand text-[11px] font-mono font-semibold tracking-wide">
            <Zap className="size-3" />
            <span>ENTERPRISE WORKSPACE ENROLLMENT</span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-fg leading-tight">
            Join your team's <br />
            <span className="text-brand">Grounded Knowledge Vault.</span>
          </h1>

          <p className="text-xs sm:text-sm text-fg-muted max-w-lg leading-relaxed">
            Register your verified employee seat. Your documents are indexed with hardware-accelerated vector isolation and strict role governance.
          </p>
        </div>

        {/* Dynamic Holographic Step Status Box */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-surface/80 via-surface-2/60 to-surface/40 border border-line/80 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="size-2 rounded-full bg-brand animate-ping" />
              <span className="text-xs font-mono font-semibold text-fg">
                {step === 1 ? "Phase 1: Team & Identity Scope" : "Phase 2: Security & Key Protocol"}
              </span>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-brand-soft text-brand font-bold border border-brand/20">
              Step {step} of 2
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className={`p-3 rounded-xl border transition-all ${step === 1 ? "border-brand/40 bg-brand-soft/20 text-fg" : "border-line bg-surface/40 text-fg-muted"}`}>
              <span className="font-mono text-[9px] uppercase tracking-wider text-fg-subtle block">Step 01</span>
              <span className="font-semibold block mt-0.5">Workspace Identity</span>
              <span className="text-[10px] text-fg-subtle block mt-1">Full name, email & team binding</span>
            </div>

            <div className={`p-3 rounded-xl border transition-all ${step === 2 ? "border-brand/40 bg-brand-soft/20 text-fg" : "border-line bg-surface/40 text-fg-muted"}`}>
              <span className="font-mono text-[9px] uppercase tracking-wider text-fg-subtle block">Step 02</span>
              <span className="font-semibold block mt-0.5">Cryptographic Key</span>
              <span className="text-[10px] text-fg-subtle block mt-1">Multi-factor OTP email handshake</span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-surface/60 border border-line flex items-center gap-3 text-xs text-fg-muted">
            <ShieldCheck className="size-5 text-brand shrink-0" />
            <span>
              All member seats are cryptographically bounded. Private uploads remain isolated to your user ID.
            </span>
          </div>
        </div>

        {/* Feature Highlights Bento Row */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="p-2.5 rounded-xl bg-surface/60 border border-line backdrop-blur-sm">
            <span className="font-mono text-[9px] text-fg-subtle uppercase block">Default Tier</span>
            <span className="text-xs font-semibold text-fg mt-0.5 block">Member Role</span>
          </div>
          <div className="p-2.5 rounded-xl bg-surface/60 border border-line backdrop-blur-sm">
            <span className="font-mono text-[9px] text-fg-subtle uppercase block">Verification</span>
            <span className="text-xs font-semibold text-fg mt-0.5 block">6-Digit Email OTP</span>
          </div>
          <div className="p-2.5 rounded-xl bg-surface/60 border border-line backdrop-blur-sm">
            <span className="font-mono text-[9px] text-fg-subtle uppercase block">Tenancy</span>
            <span className="text-xs font-semibold text-fg mt-0.5 block">Zero Leakage</span>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: The Progressive Zero-Scroll Registration Card */}
      <div className="lg:col-span-5 w-full max-w-md mx-auto">
        <div className="relative p-2 rounded-[2rem] bg-gradient-to-b from-white/10 via-white/[0.03] to-transparent dark:from-white/[0.08] dark:via-white/[0.02] dark:to-transparent border border-line/80 shadow-2xl shadow-brand/5 backdrop-blur-xl">
          <div className="rounded-[calc(2rem-0.5rem)] bg-surface/95 dark:bg-[#0c1119]/95 border border-line/80 p-5 sm:p-6 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
            
            {/* Header with Step Dots */}
            <div className="flex items-center justify-between pb-3 border-b border-line/60">
              <div>
                <span className="eyebrow block">Registration · Step {step} of 2</span>
                <h2 className="mt-0.5 text-xl font-bold tracking-tight text-fg">
                  {step === 1 ? "Workspace Profile" : "Secure Credentials"}
                </h2>
              </div>

              {/* Step indicator bar */}
              <div className="flex items-center gap-1.5">
                <span className={`size-2.5 rounded-full transition-all ${step === 1 ? "bg-brand ring-4 ring-brand/20" : "bg-brand"}`} />
                <span className={`h-0.5 w-4 rounded-full ${step === 2 ? "bg-brand" : "bg-line"}`} />
                <span className={`size-2.5 rounded-full transition-all ${step === 2 ? "bg-brand ring-4 ring-brand/20" : "bg-line"}`} />
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-3 flex items-start gap-2 rounded-lg border border-danger/30 bg-danger-soft p-2.5 text-xs font-medium text-danger animate-in fade-in"
              >
                <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={step === 1 ? (e) => { e.preventDefault(); handleNextStep(); } : handleSubmit} className="mt-4 flex flex-col gap-3">
              {step === 1 ? (
                /* STEP 1: IDENTITY & TEAM SCOPE (3 compact fields) */
                <>
                  <Input
                    label="Full Name"
                    placeholder="e.g. Alex Morgan"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    leftIcon={<User className="size-4" />}
                    required
                  />

                  <Input
                    label="Work Email"
                    type="email"
                    autoComplete="email"
                    placeholder="alex@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    leftIcon={<Mail className="size-4" />}
                    required
                  />

                  <Input
                    label="Team ID"
                    placeholder="e.g. TEAM123 or ENG-CORE"
                    value={teamId}
                    onChange={(e) => setTeamId(e.target.value)}
                    leftIcon={<Users2 className="size-4" />}
                    hint="Ask your Team Leader or Admin for your team ID"
                    required
                  />

                  <button
                    type="button"
                    onClick={handleNextStep}
                    disabled={!canContinueStep1}
                    className="group relative mt-2 flex h-11 w-full items-center justify-between rounded-full bg-brand pl-5 pr-1.5 text-xs font-semibold text-brand-fg shadow-md shadow-brand/25 transition-all duration-300 hover:bg-brand-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                  >
                    <span>Continue to Security</span>
                    <span className="grid size-7 place-items-center rounded-full bg-white/20 text-white transition-transform duration-300 group-hover:translate-x-0.5">
                      <ArrowRight className="size-3.5" strokeWidth={2.2} />
                    </span>
                  </button>
                </>
              ) : (
                /* STEP 2: SECURITY & PASSWORD (Compact horizontal micro-badges) */
                <>
                  <div className="space-y-2">
                    <Input
                      label="Set Master Password"
                      type="password"
                      autoComplete="new-password"
                      placeholder="At least 8 strong characters"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      leftIcon={<Lock className="size-4" />}
                      required
                    />

                    {/* Progress Bar & Strength Label */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className="text-fg-subtle">Entropy Score:</span>
                        <span className={`font-semibold ${strengthScore === 5 ? "text-brand" : strengthScore >= 3 ? "text-amber-500" : "text-fg-subtle"}`}>
                          {strengthLabels[strengthScore]} ({strengthScore}/5)
                        </span>
                      </div>

                      <div className="flex gap-1 h-1.5">
                        {[1, 2, 3, 4, 5].map((lvl) => (
                          <div
                            key={lvl}
                            className={`flex-1 rounded-full transition-all duration-300 ${
                              strengthScore >= lvl
                                ? strengthScore <= 2
                                  ? "bg-rose-500"
                                  : strengthScore <= 4
                                  ? "bg-amber-500"
                                  : "bg-brand"
                                : "bg-line"
                            }`}
                          />
                        ))}
                      </div>

                      {/* COMPACT HORIZONTAL MICRO-PILLS: Replaces vertical 5-line checklist */}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-medium transition-colors ${passwordRules.minLength ? "bg-brand/15 text-brand border border-brand/30" : "bg-surface-2 text-fg-subtle border border-line"}`}>
                          {passwordRules.minLength && <Check className="size-2.5" strokeWidth={3} />} 8+ Chars
                        </span>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-medium transition-colors ${passwordRules.uppercase ? "bg-brand/15 text-brand border border-brand/30" : "bg-surface-2 text-fg-subtle border border-line"}`}>
                          {passwordRules.uppercase && <Check className="size-2.5" strokeWidth={3} />} A-Z
                        </span>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-medium transition-colors ${passwordRules.lowercase ? "bg-brand/15 text-brand border border-brand/30" : "bg-surface-2 text-fg-subtle border border-line"}`}>
                          {passwordRules.lowercase && <Check className="size-2.5" strokeWidth={3} />} a-z
                        </span>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-medium transition-colors ${passwordRules.number ? "bg-brand/15 text-brand border border-brand/30" : "bg-surface-2 text-fg-subtle border border-line"}`}>
                          {passwordRules.number && <Check className="size-2.5" strokeWidth={3} />} 0-9
                        </span>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-medium transition-colors ${passwordRules.special ? "bg-brand/15 text-brand border border-brand/30" : "bg-surface-2 text-fg-subtle border border-line"}`}>
                          {passwordRules.special && <Check className="size-2.5" strokeWidth={3} />} !@#$
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mt-2">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="px-3 h-11 rounded-full border border-line text-xs font-semibold text-fg-muted hover:text-fg hover:bg-surface-2 transition-all flex items-center gap-1 cursor-pointer"
                    >
                      <ArrowLeft className="size-3.5" />
                      <span>Back</span>
                    </button>

                    <button
                      type="submit"
                      disabled={!canSubmit || submitting}
                      className="group relative flex-1 flex h-11 items-center justify-between rounded-full bg-brand pl-5 pr-1.5 text-xs font-semibold text-brand-fg shadow-md shadow-brand/25 transition-all duration-300 hover:bg-brand-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                    >
                      <span>{submitting ? "Transmitting OTP…" : "Send Verification Code"}</span>
                      <span className="grid size-7 place-items-center rounded-full bg-white/20 text-white transition-transform duration-300 group-hover:translate-x-0.5">
                        <ArrowRight className="size-3.5" strokeWidth={2.2} />
                      </span>
                    </button>
                  </div>
                </>
              )}
            </form>

            <p className="mt-4 text-center text-xs text-fg-muted">
              Already have an enterprise account?{" "}
              <Link
                to="/login"
                className="font-semibold text-brand underline-offset-4 hover:underline cursor-pointer"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Signup;
