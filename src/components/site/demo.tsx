"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";

import { demoSchema, teamSizes, type DemoInput } from "@/lib/demo-schema";
import { Icon, LogoMark } from "./marks";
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
      if (!values.phone?.trim() && !values.email?.trim()) next.phone ??= "Add a phone number or an email address.";
      setErrors(next);
      const first = ["name", "company", "phone", "email", "teamSize"].find((k) => next[k]);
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
      <div className="demo-shell">
        <header className="demo-head">
          <div className="demo-head-top">
            <span className="demo-brand">
              <LogoMark /> Vartilo
            </span>
            <span className="demo-pill">Live 15-min walkthrough</span>
            <button type="button" className="demo-close" onClick={onClose} aria-label="Close">
              <Icon name="close" />
            </button>
          </div>
          {state !== "done" && (
            <div className="demo-head-copy">
              <h2 id="demo-title">Book a live walkthrough</h2>
              <p>See Vartilo tailored to your office GSM gateway and sales team.</p>
            </div>
          )}
        </header>

        <div className="demo-inner">
          {state === "done" ? (
            <div role="status" className="demo-done">
              <span className="demo-done-mark" aria-hidden="true">✓</span>
              <h2 id="demo-title">Walkthrough requested.</h2>
              <p>We received your details and will reach out shortly to schedule your live session.</p>
              <button type="button" className="demo-submit" onClick={onClose}>
                <span>Back to the site</span>
                <i><Icon name="right" /></i>
              </button>
            </div>
          ) : (
            <form ref={form} onSubmit={submit} noValidate>
              <Field id="name" label="Your name" error={errors.name}>
                <input {...attrs("name")} autoComplete="name" placeholder="Aarav Sharma" />
              </Field>
              <Field id="company" label="Company" error={errors.company}>
                <input {...attrs("company")} autoComplete="organization" placeholder="Acme Mobility" />
              </Field>
              <Field id="phone" label="Phone" error={errors.phone}>
                <input {...attrs("phone")} type="tel" autoComplete="tel" placeholder="+91 98765 43210" />
              </Field>
              <Field id="email" label="Work email" error={errors.email}>
                <input {...attrs("email")} type="email" autoComplete="email" placeholder="aarav@company.com" />
              </Field>
              <fieldset className="field demo-full demo-sizes" aria-describedby={errors.teamSize ? "demo-teamSize-error" : undefined}>
                <legend>Team size</legend>
                <div className="demo-size-grid">
                  {teamSizes.map((s) => (
                    <label key={s} className="demo-size-opt">
                      <input type="radio" name="teamSize" value={s} />
                      <span>{s}</span>
                    </label>
                  ))}
                </div>
                {errors.teamSize && <p id="demo-teamSize-error" className="field-error">{errors.teamSize}</p>}
              </fieldset>
              <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
              {problem && <p className="field-error demo-problem" role="alert">{problem}</p>}
              <button type="submit" className="demo-submit" disabled={state === "sending"}>
                <span>{state === "sending" ? "Sending request..." : "Request live walkthrough"}</span>
                <i><Icon name="right" /></i>
              </button>
              <p className="demo-note">Add a phone number or work email (or both). No credit card required.</p>
            </form>
          )}
        </div>
      </div>
    </dialog>
  );
}
