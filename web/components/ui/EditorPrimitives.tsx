import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
} from "react";
import type { EditorWorkflowStep } from "@/lib/ui/flyerEditorExperience";

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
};

export function Button({
  className,
  variant = "primary",
  ...props
}: ButtonProps) {
  const variants = {
    primary:
      "bg-[var(--chirashi-red)] text-white shadow-[var(--chirashi-shadow-button)] hover:-translate-y-0.5 hover:bg-[var(--chirashi-red-strong)]",
    secondary:
      "border border-[var(--chirashi-border-strong)] bg-[var(--chirashi-paper)] text-[var(--chirashi-ink)] shadow-[var(--chirashi-shadow-soft)] hover:-translate-y-0.5 hover:bg-[var(--chirashi-paper-2)]",
    ghost:
      "text-[var(--chirashi-rust)] hover:bg-[var(--chirashi-paper-2)] hover:text-[var(--chirashi-red)]",
    danger:
      "border border-[var(--chirashi-red)] bg-transparent text-[var(--chirashi-red)] hover:bg-[var(--chirashi-red-soft)]",
  } satisfies Record<NonNullable<ButtonProps["variant"]>, string>;

  return (
    <button
      {...props}
      className={cx(
        "inline-flex min-h-10 items-center justify-center rounded-full px-4 py-2 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-45",
        "focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[var(--chirashi-focus)]",
        variants[variant],
        className,
      )}
    />
  );
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={cx(
        "min-h-10 rounded-xl border border-[var(--chirashi-border)] bg-white px-3 py-2 text-sm text-[var(--chirashi-ink)] shadow-inner outline-none transition placeholder:text-[var(--chirashi-muted-light)]",
        "focus:border-[var(--chirashi-rust)] focus:ring-3 focus:ring-[var(--chirashi-focus)]",
        className,
      )}
    />
  );
}

export function Select({
  className,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={cx(
        "min-h-10 rounded-xl border border-[var(--chirashi-border)] bg-white px-3 py-2 text-sm font-medium text-[var(--chirashi-ink)] shadow-inner outline-none transition",
        "focus:border-[var(--chirashi-rust)] focus:ring-3 focus:ring-[var(--chirashi-focus)]",
        className,
      )}
    />
  );
}

export function Field({
  label,
  hint,
  className,
  children,
}: {
  label: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={cx("flex flex-col gap-1.5 text-sm", className)}>
      <span className="font-bold text-[var(--chirashi-ink)]">{label}</span>
      {children}
      {hint ? (
        <span className="text-xs leading-relaxed text-[var(--chirashi-muted)]">
          {hint}
        </span>
      ) : null}
    </label>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="space-y-1">
        {eyebrow ? (
          <p className="text-[11px] font-black uppercase tracking-[0.24em] text-[var(--chirashi-rust)]">
            {eyebrow}
          </p>
        ) : null}
        <h2 className="text-lg font-black tracking-tight text-[var(--chirashi-ink)]">
          {title}
        </h2>
        {description ? (
          <p className="max-w-2xl text-sm leading-relaxed text-[var(--chirashi-muted)]">
            {description}
          </p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

export function Callout({
  tone = "info",
  children,
  role,
}: {
  tone?: "info" | "warning" | "error";
  children: ReactNode;
  role?: "alert" | "status";
}) {
  const tones = {
    info: "border-[var(--chirashi-border)] bg-[var(--chirashi-paper-2)] text-[var(--chirashi-muted)]",
    warning:
      "border-[var(--chirashi-yellow-strong)] bg-[var(--chirashi-yellow-soft)] text-[var(--chirashi-ink)]",
    error:
      "border-[var(--chirashi-red)] bg-[var(--chirashi-red-soft)] text-[var(--chirashi-red-strong)]",
  } satisfies Record<"info" | "warning" | "error", string>;

  return (
    <p
      role={role}
      className={cx(
        "rounded-2xl border px-4 py-3 text-sm leading-relaxed",
        tones[tone],
      )}
    >
      {children}
    </p>
  );
}

export function StepGuide({ steps }: { steps: readonly EditorWorkflowStep[] }) {
  return (
    <ol className="grid gap-2 md:grid-cols-3" aria-label="チラシ作成の手順">
      {steps.map((item) => (
        <li
          key={item.step}
          className="flex items-start gap-3 rounded-2xl border border-[var(--chirashi-border)] bg-[var(--chirashi-paper)] p-3 shadow-[var(--chirashi-shadow-soft)]"
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--chirashi-red)] text-sm font-black text-white">
            {item.step}
          </span>
          <span className="space-y-0.5">
            <span className="block text-sm font-black text-[var(--chirashi-ink)]">
              {item.title}
            </span>
            <span className="block text-xs leading-relaxed text-[var(--chirashi-muted)]">
              {item.description}
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
}
