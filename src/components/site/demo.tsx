"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";

import { demoLanguages, demoSchema, teamSizes, type DemoInput } from "@/lib/demo-schema";
import { Icon } from "./marks";
import { useUi } from "./ui";

type Errors = Partial<Record<string, string>>;

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  return (
    <div className="field">
      <label htmlFor={`demo-${id}`}>{label}</label>
      {children}
      {error && <p id={`demo-${id}-error`} className="field-error">{error}</p>}
    </div>
  );
}

export function DemoModal({ onClose }: { onClose: () => void }) {
  const { motion } = useUi();
  const dialog = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [problem, setProblem] = useState("");

  useEffect(() => {
    const el = dialog.current;
    const restore = motion()?.freeze();
    el?.showModal();
    return () => {
      if (el?.open) el.close();
      restore?.();
    };
  }, [motion]);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state === "sending") return;
    const values = Object.fromEntries(new FormData(e.currentTarget)) as unknown as DemoInput;
    const parsed = demoSchema.safeParse(values);
    if (!parsed.success) {
      const next: Errors = {};
      parsed.error.issues.forEach((i) => {
        next[String(i.path[0])] ??= i.message;
      });
      if (!values.phone.trim() && !values.email.trim()) next.phone ??= "Add a phone number or an email address.";
      setErrors(next);
      const first = ["name", "company", "teamSize", "phone", "email", "language"].find((k) => next[k]);
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setErrors({});
    setProblem("");
    setState("sending");
    try {
      const response = await fetch("/api/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const result = (await response.json()) as { ok: boolean; reason?: "limit" | "unavailable" | "invalid" };
      if (result.ok) return setState("done");
      setProblem(
        result.reason === "limit"
          ? "You have sent several requests already. Please try again in an hour."
          : "Your request was not saved. Please try again in a few minutes.",
      );
    } catch {
      setProblem("Your request was not sent. Check your connection and try again.");
    }
    setState("idle");
  };

  const attrs = (id: string) => ({
    id: `demo-${id}`,
    name: id,
    "aria-invalid": errors[id] ? true : undefined,
    "aria-describedby": errors[id] ? `demo-${id}-error` : undefined,
  });

  return (
    <dialog
      ref={dialog}
      className="demo"
      aria-labelledby="demo-title"
      data-lenis-prevent=""
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="demo-inner">
        <button type="button" className="demo-close" onClick={onClose} aria-label="Close">
          <Icon name="close" />
        </button>
        {state === "done" ? (
          <div role="status" className="demo-done">
            <h2 id="demo-title">Request received.</h2>
            <p>We will use the details you gave to arrange your walkthrough.</p>
            <button type="button" className="demo-submit" onClick={onClose}>Back to the site</button>
          </div>
        ) : (
          <>
            <h2 id="demo-title">Book a live walkthrough</h2>
            <p>See Vartilo with your own calling setup in mind.</p>
            <form ref={form} onSubmit={submit} noValidate>
              <Field id="name" label="Your name" error={errors.name}>
                <input {...attrs("name")} autoComplete="name" />
              </Field>
              <Field id="company" label="Company" error={errors.company}>
                <input {...attrs("company")} autoComplete="organization" />
              </Field>
              <Field id="phone" label="Phone" error={errors.phone}>
                <input {...attrs("phone")} type="tel" autoComplete="tel" />
              </Field>
              <Field id="email" label="Email" error={errors.email}>
                <input {...attrs("email")} type="email" autoComplete="email" />
              </Field>
              <Field id="teamSize" label="Team size" error={errors.teamSize}>
                <select {...attrs("teamSize")} defaultValue="">
                  <option value="" disabled>Choose</option>
                  {teamSizes.map((s) => <option key={s}>{s}</option>)}
                </select>
              </Field>
              <fieldset className="field demo-lang">
                <legend>Preferred language</legend>
                {demoLanguages.map((l, i) => (
                  <label key={l}>
                    <input type="radio" name="language" value={l} defaultChecked={i === 0} />
                    <span>{l}</span>
                  </label>
                ))}
              </fieldset>
              <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
              <p className="demo-note">Add a phone number or an email address, or both.</p>
              {problem && <p className="field-error demo-problem" role="alert">{problem}</p>}
              <button type="submit" className="demo-submit" disabled={state === "sending"}>
                {state === "sending" ? "Sending" : "Request walkthrough"}
              </button>
            </form>
          </>
        )}
      </div>
    </dialog>
  );
}
