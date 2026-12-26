import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, ArrowRight, ArrowLeft, KeyRound, Mail, Users2 } from "lucide-react";
import { AxiosError } from "axios";

import { forgotPassword } from "../../api/authApi";
import Input from "../../components/common/Input";

function ForgotPassword() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [teamId, setTeamId] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const canSubmit = Boolean(email.trim()) && Boolean(teamId.trim());

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting || !canSubmit) return;

    setError("");
    setSubmitting(true);

    try {
      await forgotPassword({
        email: email.trim(),
        team_id: teamId.trim(),
      });

      navigate("/reset-password", {
        state: { email: email.trim() },
      });
    } catch (err) {
      console.error(err);
      const detail =
        err instanceof AxiosError
          ? (err.response?.data?.detail as string | undefined)
          : undefined;
      setError(detail ?? "We couldn't verify those account details. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto my-auto">
      <div className="relative p-2 rounded-[2rem] bg-gradient-to-b from-white/10 via-white/[0.03] to-transparent dark:from-white/[0.08] dark:via-white/[0.02] dark:to-transparent border border-line/80 shadow-2xl shadow-brand/5 backdrop-blur-xl">
        <div className="rounded-[calc(2rem-0.5rem)] bg-surface/95 dark:bg-[#0c1119]/95 border border-line/80 p-6 sm:p-8 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
          
          <div className="flex items-center justify-between pb-3 border-b border-line/60">
            <div>
              <span className="eyebrow block">Account Recovery</span>
              <h2 className="mt-0.5 text-xl font-bold tracking-tight text-fg">
                Reset Password
              </h2>
            </div>
            <div className="size-10 rounded-2xl bg-brand-soft border border-brand/20 flex items-center justify-center text-brand">
              <KeyRound className="size-5" />
            </div>
          </div>

          <p className="mt-3 text-xs text-fg-muted leading-relaxed">
            Provide your corporate email and assigned Team ID to receive a secure recovery code.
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
              label="Work Email"
              type="email"
              autoComplete="email"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              leftIcon={<Mail className="size-4" />}
              required
            />

            <Input
              label="Team ID"
              placeholder="e.g. TEAM123"
              value={teamId}
              onChange={(e) => setTeamId(e.target.value)}
              leftIcon={<Users2 className="size-4" />}
              required
            />

            <button
              type="submit"
              disabled={!canSubmit || submitting}
              className="group relative mt-1 flex h-11 w-full items-center justify-between rounded-full bg-brand pl-5 pr-1.5 text-xs font-semibold text-brand-fg shadow-md shadow-brand/25 transition-all duration-300 hover:bg-brand-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              <span>{submitting ? "Sending Reset Code…" : "Dispatch Recovery Code"}</span>
              <span className="grid size-7 place-items-center rounded-full bg-white/20 text-white transition-transform duration-300 group-hover:translate-x-0.5">
                <ArrowRight className="size-3.5" strokeWidth={2.2} />
              </span>
            </button>
          </form>

          <div className="mt-5 pt-3 border-t border-line/60 text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-fg-muted hover:text-fg transition-colors cursor-pointer"
            >
              <ArrowLeft className="size-3.5" />
              <span>Back to sign in</span>
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
