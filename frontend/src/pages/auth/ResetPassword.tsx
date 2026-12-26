import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AlertCircle, ArrowRight, ArrowLeft, Check, KeyRound, Lock } from "lucide-react";
import { AxiosError } from "axios";

import { resetPassword } from "../../api/authApi";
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

function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();

  const email = (location.state as { email?: string } | undefined)?.email;

  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const passwordRules = validatePassword(newPassword);
  const strengthScore = Object.values(passwordRules).filter(Boolean).length;
  const passwordsMatch = Boolean(newPassword) && newPassword === confirmPassword;

  const canSubmit =
    Boolean(email) &&
    Boolean(otp.trim()) &&
    strengthScore === 5 &&
    passwordsMatch;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!email) {
      setError("Session expired. Please request a new recovery link.");
      return;
    }
    if (!passwordsMatch) {
      setError("Passwords do not match.");
      return;
    }
    if (submitting || !canSubmit) return;

    setError("");
    setSubmitting(true);

    try {
      await resetPassword({
        email,
        otp: otp.trim(),
        new_password: newPassword,
      });

      navigate("/login", {
        state: {
          successMessage: "Password updated successfully! Sign in with your new credentials.",
        },
      });
    } catch (err) {
      console.error(err);
      const detail =
        err instanceof AxiosError
          ? (err.response?.data?.detail as string | undefined)
          : undefined;
      setError(detail ?? "Password reset failed. Verify your code and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto my-auto">
      <div className="relative p-2 rounded-[2rem] bg-gradient-to-b from-white/10 via-white/[0.03] to-transparent dark:from-white/[0.08] dark:via-white/[0.02] dark:to-transparent border border-line/80 shadow-2xl shadow-brand/5 backdrop-blur-xl">
        <div className="rounded-[calc(2rem-0.5rem)] bg-surface/95 dark:bg-[#0c1119]/95 border border-line/80 p-6 sm:p-7 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
          
          <div className="flex items-center justify-between pb-3 border-b border-line/60">
            <div>
              <span className="eyebrow block">Security Credential Update</span>
              <h2 className="mt-0.5 text-xl font-bold tracking-tight text-fg">
                New Password
              </h2>
            </div>
            <div className="size-10 rounded-2xl bg-brand-soft border border-brand/20 flex items-center justify-center text-brand">
              <KeyRound className="size-5" />
            </div>
          </div>

          <p className="mt-2 text-xs text-fg-muted leading-relaxed">
            Enter the recovery OTP sent to <span className="font-semibold text-fg font-mono">{email ?? "your email"}</span>.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-lg border border-danger/30 bg-danger-soft p-2.5 text-xs font-medium text-danger animate-in fade-in"
            >
              <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3">
            <Input
              label="6-Digit Recovery Code"
              placeholder="e.g. 123456"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              required
            />

            <Input
              label="New Master Password"
              type="password"
              placeholder="••••••••••••"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              leftIcon={<Lock className="size-4" />}
              required
            />

            {/* Compact Horizontal Micro-badges */}
            <div className="flex flex-wrap gap-1">
              <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-mono ${passwordRules.minLength ? "bg-brand/15 text-brand" : "bg-surface-2 text-fg-subtle"}`}>
                {passwordRules.minLength && <Check className="size-2.5" />} 8+ chars
              </span>
              <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-mono ${passwordRules.uppercase ? "bg-brand/15 text-brand" : "bg-surface-2 text-fg-subtle"}`}>
                {passwordRules.uppercase && <Check className="size-2.5" />} A-Z
              </span>
              <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-mono ${passwordRules.lowercase ? "bg-brand/15 text-brand" : "bg-surface-2 text-fg-subtle"}`}>
                {passwordRules.lowercase && <Check className="size-2.5" />} a-z
              </span>
              <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-mono ${passwordRules.number ? "bg-brand/15 text-brand" : "bg-surface-2 text-fg-subtle"}`}>
                {passwordRules.number && <Check className="size-2.5" />} 0-9
              </span>
              <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-mono ${passwordRules.special ? "bg-brand/15 text-brand" : "bg-surface-2 text-fg-subtle"}`}>
                {passwordRules.special && <Check className="size-2.5" />} Special
              </span>
            </div>

            <Input
              label="Confirm New Password"
              type="password"
              placeholder="••••••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              leftIcon={<Lock className="size-4" />}
              error={newPassword && confirmPassword && !passwordsMatch ? "Passwords do not match" : undefined}
              required
            />

            <button
              type="submit"
              disabled={!canSubmit || submitting}
              className="group relative mt-1 flex h-11 w-full items-center justify-between rounded-full bg-brand pl-5 pr-1.5 text-xs font-semibold text-brand-fg shadow-md shadow-brand/25 transition-all duration-300 hover:bg-brand-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              <span>{submitting ? "Updating Master Key…" : "Save Password & Sign In"}</span>
              <span className="grid size-7 place-items-center rounded-full bg-white/20 text-white transition-transform duration-300 group-hover:translate-x-0.5">
                <ArrowRight className="size-3.5" strokeWidth={2.2} />
              </span>
            </button>
          </form>

          <div className="mt-4 pt-3 border-t border-line/60 text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-fg-muted hover:text-fg transition-colors cursor-pointer"
            >
              <ArrowLeft className="size-3.5" />
              <span>Cancel and sign in</span>
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}

export default ResetPassword;
