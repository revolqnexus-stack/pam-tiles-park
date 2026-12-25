import { useId, type ReactNode } from "react";

export function inputClass(invalid: boolean) {
  return `block w-full min-h-11 border bg-chalk px-4 py-3 body-3 text-graphite placeholder:text-taupe transition-colors duration-300 ease-soft focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-olive ${
    invalid ? "border-[#9a3b2f]" : "border-line hover:border-taupe"
  }`;
}

type FieldProps = {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: (id: string, describedBy: string | undefined) => ReactNode;
  className?: string;
};

/** Label, control, hint and inline error, wired up for screen readers. */
export function Field({ label, hint, error, required, children, className = "" }: FieldProps) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <label htmlFor={id} className="title-4 text-graphite">
        {label}
        {required && <span className="text-ink-soft"> (required)</span>}
      </label>
      {children(id, describedBy)}
      {hint && !error && (
        <p id={hintId} className="caption-5 text-ink-soft">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="caption-4 text-[#9a3b2f]">
          {error}
        </p>
      )}
    </div>
  );
}
