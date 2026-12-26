import { useEffect, useRef, useState } from "react";
import type { ClipboardEvent, FormEvent, KeyboardEvent } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { AlertCircle, ArrowRight, MailCheck, RotateCcw } from "lucide-react";
import { AxiosError } from "axios";

import { sendOtp, verifyOtp } from "../../api/authApi";
import type { RegisterRequest } from "../../api/authApi";

const CODE_LENGTH = 6;
const RESEND_SECONDS = 30;

function VerifyOtp() {
  const navigate = useNavigate();
  const location = useLocation();

  const registration = (
    location.state as { registration?: RegisterRequest } | null
  )?.registration;

  const [digits, setDigits] = useState<string[]>(Array(CODE_LENGTH).fill(""));
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(RESEND_SECONDS);

  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);
  const code = digits.join("");

  useEffect(() => {
    if (!registration) navigate("/signup", { replace: true });
  }, [registration, navigate]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const setDigitAt = (index: number, value: string) =>
    setDigits((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });

  const handleChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    setDigitAt(index, digit);
    if (digit && index < CODE_LENGTH - 1) inputsRef.current[index + 1]?.focus();
  };

  const handleKeyDown = (index: number, event: KeyboardEvent) => {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    } else if (event.key === "ArrowLeft" && index > 0) {
      inputsRef.current[index - 1]?.focus();
    } else if (event.key === "ArrowRight" && index < CODE_LENGTH - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handlePaste = (event: ClipboardEvent) => {
    event.preventDefault();
    const pasted = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, CODE_LENGTH);
    if (!pasted) return;

    const next = Array(CODE_LENGTH).fill("");
    pasted.split("").forEach((digit, i) => (next[i] = digit));
    setDigits(next);
    inputsRef.current[Math.min(pasted.length, CODE_LENGTH - 1)]?.focus();
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (code.length !== CODE_LENGTH || submitting || !registration) return;

    setError("");
    setSubmitting(true);

    try {
      await verifyOtp({
        email: registration.email,
        otp: code,
      });

      navigate("/login", {
        replace: true,
        state: {
          successMessage: "Account verified! Sign in to reach your workspace.",
        },
      });
    } catch (err) {
      console.error(err);
      const detail =
        err instanceof AxiosError
          ? (err.response?.data?.detail as string | undefined)
          : undefined;
      setError(detail ?? "Invalid verification code. Please check and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || resending || !registration) return;
    setResending(true);
    setError("");

    try {
      await sendOtp(registration);
      setCooldown(RESEND_SECONDS);
      setDigits(Array(CODE_LENGTH).fill(""));
      inputsRef.current[0]?.focus();
    } catch (err) {
      console.error(err);
      setError("Couldn't resend code. Please try again shortly.");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto my-auto">
      <div className="relative p-2 rounded-[2rem] bg-gradient-to-b from-white/10 via-white/[0.03] to-transparent dark:from-white/[0.08] dark:via-white/[0.02] dark:to-transparent border border-line/80 shadow-2xl shadow-brand/5 backdrop-blur-xl">
        <div className="rounded-[calc(2rem-0.5rem)] bg-surface/95 dark:bg-[#0c1119]/95 border border-line/80 p-6 sm:p-8 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
          
          <div className="flex items-center justify-between pb-3 border-b border-line/60">
            <div>
              <span className="eyebrow block">Security Handshake</span>
              <h2 className="mt-0.5 text-xl font-bold tracking-tight text-fg">
                Verify Email
              </h2>
            </div>
            <div className="size-10 rounded-2xl bg-brand-soft border border-brand/20 flex items-center justify-center text-brand">
              <MailCheck className="size-5" />
            </div>
          </div>

          <p className="mt-3 text-xs text-fg-muted leading-relaxed">
            We dispatched a 6-digit cryptographic security code to: <br />
            <span className="font-semibold text-fg font-mono">{registration?.email ?? "your email"}</span>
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

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {/* 6-Cell Digit Input Group */}
            <div className="flex justify-between gap-2">
              {digits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    inputsRef.current[idx] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleChange(idx, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  onPaste={handlePaste}
                  aria-label={`Digit ${idx + 1}`}
                  className="size-12 rounded-xl border border-line bg-surface/90 text-center font-mono text-lg font-bold text-fg transition-all focus:border-brand focus:ring-2 focus:ring-brand/20 focus:outline-none"
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={code.length !== CODE_LENGTH || submitting}
              className="group relative flex h-11 w-full items-center justify-between rounded-full bg-brand pl-5 pr-1.5 text-xs font-semibold text-brand-fg shadow-md shadow-brand/25 transition-all duration-300 hover:bg-brand-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              <span>{submitting ? "Verifying Token…" : "Confirm & Activate Account"}</span>
              <span className="grid size-7 place-items-center rounded-full bg-white/20 text-white transition-transform duration-300 group-hover:translate-x-0.5">
                <ArrowRight className="size-3.5" strokeWidth={2.2} />
              </span>
            </button>
          </form>

          {/* Resend Action */}
          <div className="mt-4 pt-3 border-t border-line/60 flex items-center justify-between text-xs">
            <span className="text-fg-subtle">Didn't receive code?</span>
            <button
              type="button"
              onClick={handleResend}
              disabled={cooldown > 0 || resending}
              className="font-medium text-brand hover:underline disabled:text-fg-subtle disabled:no-underline flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="size-3" />
              {cooldown > 0 ? `Resend in ${cooldown}s` : resending ? "Sending…" : "Resend code"}
            </button>
          </div>

          <p className="mt-4 text-center text-xs text-fg-muted">
            Wrong email address?{" "}
            <Link to="/signup" className="text-brand font-semibold hover:underline">
              Return to registration
            </Link>
          </p>

        </div>
      </div>
    </div>
  );
}

export default VerifyOtp;
