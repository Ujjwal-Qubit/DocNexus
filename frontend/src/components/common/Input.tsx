import { useId, useState } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";

type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: ReactNode;
};

const Input = ({
  label,
  error,
  hint,
  type = "text",
  className = "",
  id,
  leftIcon,
  ...props
}: InputProps) => {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  const isPassword = type === "password";
  const [revealed, setRevealed] = useState(false);
  const resolvedType = isPassword && revealed ? "text" : type;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="text-xs font-semibold uppercase tracking-wider text-fg-muted"
        >
          {label}
        </label>
      )}

      <div className="relative">
        {leftIcon && (
          <div className="pointer-events-none absolute inset-y-0 left-0 grid w-10 place-items-center text-fg-subtle">
            {leftIcon}
          </div>
        )}

        <input
          id={inputId}
          type={resolvedType}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : undefined}
          className={[
            "h-11 w-full rounded-xl border bg-surface/80 px-3.5 text-sm text-fg",
            "placeholder:text-fg-subtle/80",
            "transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
            "disabled:cursor-not-allowed disabled:opacity-55",
            leftIcon ? "pl-10" : "",
            isPassword ? "pr-10" : "",
            error
              ? "border-danger focus:ring-2 focus:ring-danger/20"
              : "border-line hover:border-line-strong focus:border-brand focus:ring-2 focus:ring-brand/20 focus:bg-surface",
            className,
          ].join(" ")}
          {...props}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setRevealed((r) => !r)}
            aria-label={revealed ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 grid w-10 place-items-center text-fg-subtle transition-colors hover:text-fg cursor-pointer"
          >
            {revealed ? (
              <EyeOff className="size-4" strokeWidth={1.75} />
            ) : (
              <Eye className="size-4" strokeWidth={1.75} />
            )}
          </button>
        )}
      </div>

      {error ? (
        <p id={`${inputId}-error`} className="text-xs font-medium text-danger mt-0.5">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-fg-subtle">{hint}</p>
      ) : null}
    </div>
  );
};

export default Input;
