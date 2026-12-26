import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Loader2 } from "lucide-react";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "pill";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-brand text-brand-fg hover:bg-brand-hover shadow-sm hover:shadow-md hover:shadow-brand/20 active:scale-[0.98] disabled:hover:bg-brand disabled:shadow-none",
  secondary:
    "border border-line bg-surface text-fg hover:bg-surface-2 hover:border-line-strong active:scale-[0.98]",
  ghost: "text-fg-muted hover:bg-surface-2 hover:text-fg active:scale-[0.98]",
  danger: "bg-danger text-white hover:opacity-95 shadow-sm active:scale-[0.98]",
  pill: "rounded-full bg-brand text-brand-fg hover:bg-brand-hover shadow-lg shadow-brand/25 active:scale-[0.98]",
};

const SIZES: Record<Size, string> = {
  sm: "h-8 px-3 text-[13px] gap-1.5 rounded-lg",
  md: "h-10 px-4 text-sm gap-2 rounded-xl",
  lg: "h-12 px-6 text-sm gap-2.5 rounded-2xl",
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  fullWidth?: boolean;
  children: ReactNode;
};

const Button = ({
  variant = "primary",
  size = "md",
  loading = false,
  fullWidth = false,
  disabled,
  className = "",
  children,
  ...props
}: ButtonProps) => {
  return (
    <button
      disabled={disabled || loading}
      className={[
        "inline-flex items-center justify-center font-medium select-none",
        "transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer",
        "disabled:cursor-not-allowed disabled:opacity-55 disabled:active:scale-100",
        VARIANTS[variant],
        SIZES[size],
        fullWidth ? "w-full" : "",
        className,
      ].join(" ")}
      {...props}
    >
      {loading && <Loader2 className="size-4 animate-spin shrink-0" />}
      {children}
    </button>
  );
};

export default Button;
