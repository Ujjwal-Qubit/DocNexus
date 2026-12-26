import { useEffect, useRef, useState } from "react";
import type { FormEvent, MouseEvent } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import {
  AlertCircle,
  ArrowRight,
  Lock,
  Mail,
  ShieldCheck,
  CheckCircle2,
  Zap,
} from "lucide-react";

import { login } from "../../api/authApi";
import { useAuthStore } from "../../store/authStore";
import Input from "../../components/common/Input";

interface DecodedToken {
  user_id: string;
  name: string;
  email: string;
  role: string;
  team_id: string;
  exp: number;
}

// ---------------------------------------------------------------------------
// Zero-Scroll Interactive 3D Knowledge Lattice Canvas
// ---------------------------------------------------------------------------
interface Node3D {
  x: number;
  y: number;
  z: number;
  label: string;
  type: "doc" | "entity" | "citation" | "core";
}

const INITIAL_NODES: Node3D[] = [
  { x: 0, y: 0, z: 0, label: "Core", type: "core" },
  { x: -110, y: -50, z: 45, label: "Sec_Architecture.pdf", type: "doc" },
  { x: 120, y: -65, z: -35, label: "Q3_Financials.docx", type: "doc" },
  { x: 80, y: 75, z: 50, label: "API_Spec_v3.md", type: "doc" },
  { x: -100, y: 70, z: -60, label: "SLA_Incident.pptx", type: "doc" },
  { x: -45, y: -110, z: -15, label: "JWT Auth Claims", type: "entity" },
  { x: 55, y: -100, z: 70, label: "AES-256 Storage", type: "entity" },
  { x: -120, y: 10, z: 75, label: "RBAC Governance", type: "entity" },
  { x: 120, y: 25, z: -70, label: "Hybrid Search BGE", type: "entity" },
  { x: 0, y: 120, z: -35, label: "Groq Llama-3.3-70B", type: "entity" },
  { x: -60, y: -35, z: 100, label: "[1] Page 18", type: "citation" },
  { x: 70, y: -45, z: -90, label: "[2] Page 4", type: "citation" },
  { x: 60, y: 60, z: 85, label: "[3] Page 9", type: "citation" },
];

const Interactive3DLattice = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ isDown: false, lastX: 0, lastY: 0 });
  const rotRef = useRef({ rotX: 0.25, rotY: 0.35, velX: 0.002, velY: 0.004 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || 480);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 280);

    const handleResize = () => {
      if (!canvas || !canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight;
    };
    window.addEventListener("resize", handleResize);

    const nodes = INITIAL_NODES.map((n) => ({ ...n }));
    const edges: [number, number][] = [
      [0, 1], [0, 2], [0, 3], [0, 4],
      [1, 5], [1, 7], [1, 10],
      [2, 6], [2, 8], [2, 11],
      [3, 8], [3, 9], [3, 12],
      [4, 7], [4, 9], [5, 6], [7, 9], [10, 5], [11, 8], [12, 9]
    ];

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      if (!mouseRef.current.isDown) {
        rotRef.current.rotY += rotRef.current.velY;
        rotRef.current.rotX += rotRef.current.velX * 0.5;
      }

      const cosY = Math.cos(rotRef.current.rotY);
      const sinY = Math.sin(rotRef.current.rotY);
      const cosX = Math.cos(rotRef.current.rotX);
      const sinX = Math.sin(rotRef.current.rotX);

      const fov = 340;
      const cx = width / 2;
      const cy = height / 2;

      const projected = nodes.map((node) => {
        const x1 = node.x * cosY - node.z * sinY;
        const z1 = node.z * cosY + node.x * sinY;
        const y2 = node.y * cosX - z1 * sinX;
        const z2 = z1 * cosX + node.y * sinX;

        const distance = 360;
        const depth = distance + z2;
        const scale = fov / Math.max(10, depth);

        return {
          px: cx + x1 * scale,
          py: cy + y2 * scale,
          z: z2,
          scale,
          node,
        };
      });

      projected.sort((a, b) => a.z - b.z);

      // Lines
      ctx.lineWidth = 1;
      for (const [fromIdx, toIdx] of edges) {
        const p1 = projected.find((p) => p.node === nodes[fromIdx]);
        const p2 = projected.find((p) => p.node === nodes[toIdx]);
        if (!p1 || !p2) continue;

        const avgDepth = (p1.z + p2.z) / 2;
        const alpha = Math.max(0.08, Math.min(0.6, (avgDepth + 160) / 320));

        const gradient = ctx.createLinearGradient(p1.px, p1.py, p2.px, p2.py);
        gradient.addColorStop(0, `rgba(14, 165, 133, ${alpha * 0.7})`);
        gradient.addColorStop(0.5, `rgba(52, 211, 153, ${alpha * 0.9})`);
        gradient.addColorStop(1, `rgba(14, 165, 133, ${alpha * 0.3})`);

        ctx.strokeStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(p1.px, p1.py);
        ctx.lineTo(p2.px, p2.py);
        ctx.stroke();
      }

      // Nodes
      for (const p of projected) {
        const radius = Math.max(2, (p.node.type === "core" ? 6 : p.node.type === "doc" ? 4.5 : 3.5) * p.scale);
        const alpha = Math.max(0.2, Math.min(1, (p.z + 180) / 340));

        ctx.save();
        ctx.beginPath();
        ctx.arc(p.px, p.py, radius, 0, Math.PI * 2);

        if (p.node.type === "core") {
          ctx.fillStyle = `rgba(52, 211, 153, ${alpha})`;
          ctx.shadowColor = "#0ea585";
          ctx.shadowBlur = 14;
        } else if (p.node.type === "citation") {
          ctx.fillStyle = `rgba(52, 211, 153, ${alpha * 0.9})`;
          ctx.shadowColor = "#34d399";
          ctx.shadowBlur = 8;
        } else if (p.node.type === "doc") {
          ctx.fillStyle = `rgba(241, 245, 249, ${alpha * 0.9})`;
          ctx.shadowColor = "rgba(255, 255, 255, 0.3)";
          ctx.shadowBlur = 6;
        } else {
          ctx.fillStyle = `rgba(14, 165, 133, ${alpha * 0.7})`;
          ctx.shadowBlur = 0;
        }
        ctx.fill();
        ctx.restore();

        if (p.z > -20) {
          ctx.font = `${Math.max(8.5, Math.round(10 * p.scale))}px "JetBrains Mono", monospace`;
          ctx.fillStyle = p.node.type === "citation"
            ? `rgba(52, 211, 153, ${alpha * 0.95})`
            : `rgba(203, 213, 225, ${alpha * 0.8})`;
          ctx.fillText(p.node.label, p.px + radius + 5, p.py + 3);
        }
      }

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const handleMouseDown = (e: MouseEvent<HTMLCanvasElement>) => {
    mouseRef.current.isDown = true;
    mouseRef.current.lastX = e.clientX;
    mouseRef.current.lastY = e.clientY;
  };

  const handleMouseMove = (e: MouseEvent<HTMLCanvasElement>) => {
    if (!mouseRef.current.isDown) return;
    const deltaX = e.clientX - mouseRef.current.lastX;
    const deltaY = e.clientY - mouseRef.current.lastY;

    rotRef.current.rotY += deltaX * 0.007;
    rotRef.current.rotX += deltaY * 0.007;

    mouseRef.current.lastX = e.clientX;
    mouseRef.current.lastY = e.clientY;
  };

  const handleMouseUp = () => {
    mouseRef.current.isDown = false;
  };

  return (
    <div className="relative size-full select-none overflow-hidden rounded-2xl bg-gradient-to-b from-surface/40 to-surface-2/30 border border-line/60">
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />

      <div className="pointer-events-none absolute top-3 left-3">
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface/80 dark:bg-surface-2/90 border border-line backdrop-blur-md shadow text-[10px] font-mono">
          <span className="size-1.5 rounded-full bg-brand animate-ping" />
          <span className="text-fg font-semibold">[1] Citation Tether</span>
          <span className="text-fg-subtle">· Page 14 verified</span>
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-3 right-3 hidden sm:block">
        <div className="flex flex-col gap-0.5 p-2 rounded-xl bg-surface/80 dark:bg-surface-2/90 border border-line backdrop-blur-md shadow-lg text-left">
          <div className="flex items-center justify-between gap-2 text-[9px] font-mono text-fg-subtle">
            <span>Graph</span>
            <span className="text-brand font-semibold">Qwen2.5</span>
          </div>
          <p className="text-[11px] font-semibold text-fg">
            Entity: "IAM Gateway" ──▶ "RBAC Policy"
          </p>
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-3 left-3">
        <span className="text-[10px] font-mono text-fg-subtle/80 bg-surface/50 px-2 py-0.5 rounded border border-line/40 backdrop-blur-sm">
          Drag to Rotate
        </span>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Zero-Section Login Page Component
// ---------------------------------------------------------------------------
function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const setToken = useAuthStore((state) => state.setToken);
  const setUser = useAuthStore((state) => state.setUser);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const successMessage = (
    location.state as { successMessage?: string } | undefined
  )?.successMessage;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;

    setError("");
    setSubmitting(true);

    try {
      const response = await login({ email, password });
      setToken(response.access_token);
      setUser(jwtDecode<DecodedToken>(response.access_token));
      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      setError("Invalid workspace credentials. Verify your email and password.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickDemo = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword("password123");
    setError("");
  };

  return (
    <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center max-h-[calc(100dvh-5.75rem)]">
      {/* LEFT COLUMN: 3D Neural Brand Experience */}
      <div className="lg:col-span-7 hidden lg:flex flex-col justify-between h-full max-h-[500px] space-y-4">
        <div className="space-y-2 text-left">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-brand-soft border border-brand/20 text-brand text-[11px] font-mono font-semibold tracking-wide">
            <Zap className="size-3" />
            <span>RETRIEVAL-AUGMENTED INTELLIGENCE</span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-fg leading-tight">
            Every answer cited. <br />
            <span className="text-brand">Every claim proven.</span>
          </h1>

          <p className="text-xs sm:text-sm text-fg-muted max-w-lg leading-relaxed">
            DocNexus queries your multi-format enterprise corpus with zero hallucination. 
            Inline citations link to exact page coordinates with instant cryptographic traceability.
          </p>
        </div>

        {/* 3D Interactive Knowledge Lattice */}
        <div className="w-full h-[260px] relative">
          <Interactive3DLattice />
        </div>

        {/* Compact Feature Highlights Bento Row */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="p-2.5 rounded-xl bg-surface/60 border border-line backdrop-blur-sm">
            <span className="font-mono text-[9px] text-fg-subtle uppercase block">Ingestion</span>
            <span className="text-xs font-semibold text-fg mt-0.5 block">PDF, DOCX, PPTX</span>
          </div>
          <div className="p-2.5 rounded-xl bg-surface/60 border border-line backdrop-blur-sm">
            <span className="font-mono text-[9px] text-fg-subtle uppercase block">Dual LLM</span>
            <span className="text-xs font-semibold text-fg mt-0.5 block">Groq 70B + Qwen</span>
          </div>
          <div className="p-2.5 rounded-xl bg-surface/60 border border-line backdrop-blur-sm">
            <span className="font-mono text-[9px] text-fg-subtle uppercase block">Security</span>
            <span className="text-xs font-semibold text-fg mt-0.5 block">4-Tier RBAC Scope</span>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: The Double-Bezel Login Card (Zero-Scroll Form) */}
      <div className="lg:col-span-5 w-full max-w-md mx-auto">
        <div className="relative p-2 rounded-[2rem] bg-gradient-to-b from-white/10 via-white/[0.03] to-transparent dark:from-white/[0.08] dark:via-white/[0.02] dark:to-transparent border border-line/80 shadow-2xl shadow-brand/5 backdrop-blur-xl">
          <div className="rounded-[calc(2rem-0.5rem)] bg-surface/95 dark:bg-[#0c1119]/95 border border-line/80 p-5 sm:p-6 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
            
            <div className="flex items-center justify-between pb-3 border-b border-line/60">
              <div>
                <span className="eyebrow block">Authentication</span>
                <h2 className="mt-0.5 text-xl font-bold tracking-tight text-fg">
                  Sign in
                </h2>
              </div>

              <div className="size-8 rounded-xl bg-brand-soft border border-brand/20 flex items-center justify-center text-brand">
                <ShieldCheck className="size-4" strokeWidth={2} />
              </div>
            </div>

            <p className="mt-2 text-xs text-fg-muted leading-relaxed">
              Use your enterprise credentials to access documents and knowledge graphs.
            </p>

            {successMessage && (
              <div
                role="status"
                className="mt-3 flex items-start gap-2 rounded-lg border border-brand/30 bg-brand-soft p-2.5 text-xs font-medium text-brand"
              >
                <CheckCircle2 className="mt-0.5 size-3.5 shrink-0" />
                <span>{successMessage}</span>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mt-3 flex items-start gap-2 rounded-lg border border-danger/30 bg-danger-soft p-2.5 text-xs font-medium text-danger"
              >
                <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Login Form */}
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

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-[11px] font-medium text-brand hover:underline underline-offset-4 cursor-pointer"
                  >
                    Forgot?
                  </Link>
                </div>

                <Input
                  type="password"
                  autoComplete="current-password"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  leftIcon={<Lock className="size-4" />}
                  required
                />
              </div>

              {/* Nested CTA Button-in-Button */}
              <button
                type="submit"
                disabled={submitting || !email || !password}
                className="group relative mt-1 flex h-11 w-full items-center justify-between rounded-full bg-brand pl-5 pr-1.5 text-xs font-semibold text-brand-fg shadow-md shadow-brand/25 transition-all duration-300 hover:bg-brand-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 cursor-pointer"
              >
                <span>{submitting ? "Authenticating…" : "Access Workspace"}</span>
                <span className="grid size-7 place-items-center rounded-full bg-white/20 text-white transition-transform duration-300 group-hover:translate-x-0.5">
                  <ArrowRight className="size-3.5" strokeWidth={2.2} />
                </span>
              </button>
            </form>

            {/* Quick Demo Pre-fill Toolbar */}
            <div className="mt-4 pt-3 border-t border-line/60">
              <div className="flex items-center justify-between text-[10px] font-mono text-fg-subtle mb-1.5">
                <span>Quick Test Presets:</span>
                <span className="text-brand">password123</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickDemo("admin@docnexus.internal")}
                  className="px-2 py-1 rounded-lg border border-line bg-surface-2/60 text-[10px] font-medium text-fg-muted hover:text-fg hover:border-brand/50 transition-all cursor-pointer truncate text-left"
                >
                  ⚡ Admin
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemo("lead@docnexus.internal")}
                  className="px-2 py-1 rounded-lg border border-line bg-surface-2/60 text-[10px] font-medium text-fg-muted hover:text-fg hover:border-brand/50 transition-all cursor-pointer truncate text-left"
                >
                  ⚡ Team Leader
                </button>
              </div>
            </div>

            {/* Create account link */}
            <p className="mt-4 text-center text-xs text-fg-muted">
              Don't have an enterprise account?{" "}
              <Link
                to="/signup"
                className="font-semibold text-brand underline-offset-4 hover:underline cursor-pointer"
              >
                Register workspace
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
