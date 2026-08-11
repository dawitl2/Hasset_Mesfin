"use client";

import { useState, type FormEvent } from "react";

type FormState = "idle" | "loading" | "success" | "error";

export function ContactForm() {
  const [state, setState] = useState<FormState>("idle");

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.checkValidity()) { form.reportValidity(); return; }
    setState("loading");
    try {
      const csrfResponse = await fetch("/api/csrf.php", { credentials: "same-origin", headers: { Accept: "application/json" } });
      if (!csrfResponse.ok) throw new Error("Unable to start a secure inquiry session");
      const csrfPayload = await csrfResponse.json() as { csrfToken?: string };
      if (!csrfPayload.csrfToken) throw new Error("Missing security token");
      const values = Object.fromEntries(new FormData(form).entries());
      const response = await fetch("/api/inquiry.php", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json", Accept: "application/json", "X-CSRF-Token": csrfPayload.csrfToken },
        body: JSON.stringify({ ...values, csrfToken: csrfPayload.csrfToken }),
      });
      if (!response.ok) throw new Error("Inquiry delivery failed");
      setState("success");
      form.reset();
    } catch { setState("error"); }
  };

  if (state === "success") return <div className="form-success" role="status"><span>Thank you</span><h2>Your inquiry was received.</h2><p>Your message has been stored securely and will be reviewed as soon as possible.</p><button type="button" className="text-link" onClick={() => setState("idle")}>Send another inquiry <span>↗</span></button></div>;

  return <form className="booking-form" onSubmit={submit}>
    <div className="inquiry-honeypot" aria-hidden="true"><label htmlFor="website">Website</label><input id="website" name="website" tabIndex={-1} autoComplete="off" /></div>
    <div className="field"><label htmlFor="name">Your name *</label><input id="name" name="name" autoComplete="name" maxLength={120} required /></div>
    <div className="field"><label htmlFor="email">Email address *</label><input id="email" name="email" type="email" autoComplete="email" maxLength={190} required /></div>
    <div className="field"><label htmlFor="phone">Phone / WhatsApp</label><input id="phone" name="phone" type="tel" autoComplete="tel" maxLength={50} /></div>
    <div className="field"><label htmlFor="company">Company / production</label><input id="company" name="company" autoComplete="organization" maxLength={150} /></div>
    <div className="field"><label htmlFor="type">Inquiry type *</label><select id="type" name="type" required defaultValue=""><option value="" disabled>Select one</option><option>Acting opportunity</option><option>Modeling booking</option><option>Brand campaign</option><option>Editorial collaboration</option><option>Production / casting</option><option>Other</option></select></div>
    <div className="field"><label htmlFor="date">Project date</label><input id="date" name="date" type="date" /></div>
    <div className="field"><label htmlFor="location">Project location</label><input id="location" name="location" maxLength={150} /></div>
    <div className="field"><label htmlFor="budget">Budget range</label><select id="budget" name="budget" defaultValue=""><option value="">Select a range</option><option>To be discussed</option><option>Under ETB 25,000</option><option>ETB 25,000–75,000</option><option>ETB 75,000–150,000</option><option>ETB 150,000+</option></select></div>
    <div className="field field--full"><label htmlFor="message">Tell me about the project *</label><textarea id="message" name="message" rows={6} required maxLength={5000} placeholder="Share the role, concept, deliverables, timing, and anything else that helps." /></div>
    <label className="consent"><input type="checkbox" name="consent" value="yes" required /> <span>I agree that these details may be used to respond to my inquiry. *</span></label>
    <button className="button button--gold form-submit" type="submit" disabled={state === "loading"}>{state === "loading" ? "Sending…" : "Send inquiry"}<span>↗</span></button>
    {state === "error" && <p className="form-error" role="alert">Something went wrong. Please try again.</p>}
  </form>;
}
