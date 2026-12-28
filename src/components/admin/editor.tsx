"use client";

import {
  createContext,
  useActionState,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { submit, type Target } from "@/app/admin/actions";
import type { Fields } from "@/lib/domain/editor";

const Errors = createContext<Fields>({});
export function Editor({
  target,
  button,
  children,
}: {
  target: Target;
  button: string;
  children: ReactNode;
}) {
  const [errors, action, pending] = useActionState(
    submit.bind(null, target),
    {},
  );
  const [dirty, setDirty] = useState(false);
  const summary = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (Object.keys(errors).length) summary.current?.focus();
  }, [errors]);
  useEffect(() => {
    if (!dirty || pending) return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = true;
    }
    // App Router links can change the page without firing beforeunload.
    function confirmLink(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey ||
        event.button !== 0 ||
        !(event.target instanceof Element)
      )
        return;
      const link = event.target.closest("a");
      if (
        !link ||
        link.target === "_blank" ||
        link.hash ||
        link.href === location.href
      )
        return;
      if (!window.confirm("Leave this editor and discard unsaved changes?"))
        event.preventDefault();
    }
    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", confirmLink, true);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("click", confirmLink, true);
    };
  }, [dirty, pending]);
  return (
    <form
      action={action}
      // React also resets native selects after a resolved validation failure.
      onReset={(event) => event.preventDefault()}
      onChange={() => setDirty(true)}
      data-dirty={dirty && target.kind !== "publication" ? true : undefined}
      aria-busy={pending}
      className="peer space-y-6"
    >
      <Errors.Provider value={errors}>
        {Object.keys(errors).length > 0 && (
          <div
            ref={summary}
            role="alert"
            tabIndex={-1}
            className="border-l-4 border-warning bg-muted p-4"
          >
            <strong>Changes not saved</strong>
            <ul>
              {Object.entries(errors).map(([name, message]) => (
                <li key={name}>
                  {name === "form" ? (
                    message
                  ) : (
                    <a href={"#" + name}>{message}</a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
        <fieldset disabled={pending} className="min-w-0 space-y-6">
          {children}
        </fieldset>
        <div className="flex flex-wrap items-center gap-4">
          <button
            disabled={pending}
            className="min-h-11 bg-primary px-5 py-2 font-bold text-background hover:bg-paper disabled:opacity-60"
          >
            {pending ? "Saving…" : button}
          </button>
          <span role="status" className="text-muted-foreground">
            {pending ? "Saving changes…" : dirty ? "Unsaved changes" : ""}
          </span>
        </div>
      </Errors.Provider>
    </form>
  );
}

type Props = {
  name: string;
  label: string;
  initial?: string | number | boolean | null;
  options?: Record<string, string>;
  kind?: "text" | "long" | "check" | "numeric" | "decimal";
  required?: boolean;
  placeholder?: string;
};
/** Controlled values survive React's form reset when an action returns validation errors. */
export function Field({
  name,
  label,
  initial,
  options,
  kind = "text",
  required,
  placeholder,
}: Props) {
  const error = useContext(Errors)[name];
  const [value, setValue] = useState(String(initial ?? ""));
  const props = {
    name,
    id: name,
    required,
    "aria-invalid": !!error,
    "aria-describedby": error ? name + "-error" : undefined,
  };
  return (
    <div className="min-w-0">
      {kind === "check" ? (
        <label className="flex min-h-11 items-center gap-3">
          <input
            {...props}
            className="shrink-0"
            type="checkbox"
            checked={value === "true"}
            onChange={(e) => setValue(String(e.target.checked))}
          />
          {label}
        </label>
      ) : (
        <>
          <label htmlFor={name}>
            {label}
            {required && " *"}
          </label>
          {options ? (
            <select
              {...props}
              className="w-full"
              value={value}
              onChange={(e) => setValue(e.target.value)}
            >
              {Object.entries(options).map(([id, text]) => (
                <option key={id} value={id}>
                  {text}
                </option>
              ))}
            </select>
          ) : kind === "long" ? (
            <textarea
              {...props}
              className="mt-1 block w-full rounded-xs border border-muted-foreground bg-background p-3"
              rows={3}
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
          ) : (
            <input
              {...props}
              inputMode={kind}
              placeholder={placeholder}
              className="w-full"
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
          )}
        </>
      )}
      {error && (
        <p id={name + "-error"} className="mt-1 text-warning">
          {error}
        </p>
      )}
    </div>
  );
}
