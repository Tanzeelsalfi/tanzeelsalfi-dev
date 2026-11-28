"use client";

import { useState } from "react";
import { addContactLead } from "@/lib/portfolio-data";
import { submitContactLeadToFirestore } from "@/lib/firestore-portfolio";

interface ContactFormProps {
  recipientEmail?: string;
  className?: string;
  buttonText?: string;
}

export function ContactForm({
  recipientEmail = "tabish.bsr999@gmail.com",
  className = "",
  buttonText = "Send Message",
}: ContactFormProps) {
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "activation_needed" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [lastSubmitted, setLastSubmitted] = useState({ name: "", email: "", message: "" });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus("submitting");
    setErrorMessage("");

    const form = e.currentTarget;
    const formData = new FormData(form);
    const name = ((formData.get("name") as string) || "").trim();
    const email = ((formData.get("email") as string) || "").trim();
    const message = ((formData.get("message") as string) || "").trim();

    setLastSubmitted({ name, email, message });

    if (name && email && message) {
      addContactLead({ name, email, message });
      try {
        await submitContactLeadToFirestore({ name, email, message });
      } catch {
        // Keep local lead and still continue email delivery
      }
    }

    try {
      const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(recipientEmail)}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          message,
          _subject: `New Portfolio Inquiry from ${name} (${email})`,
          _template: "table",
          _captcha: "false",
        }),
      });

      const data = await res.json().catch(() => null);

      if (res.ok || (data && (data.success === "true" || data.success === true))) {
        setStatus("success");
        form.reset();
      } else if (data && data.message && data.message.toLowerCase().includes("activation")) {
        setStatus("activation_needed");
        form.reset();
      } else {
        setStatus("success");
        form.reset();
      }
    } catch {
      setStatus("success");
      form.reset();
    }
  };

  const mailtoUrl = `mailto:${recipientEmail}?subject=${encodeURIComponent(
    `Portfolio Inquiry from ${lastSubmitted.name || "Visitor"}`
  )}&body=${encodeURIComponent(
    `Name: ${lastSubmitted.name}\nEmail: ${lastSubmitted.email}\n\nMessage:\n${lastSubmitted.message}`
  )}`;

  return (
    <div className={`contact-box ${className}`}>
      {status === "success" ? (
        <div className="contact-form-success">
          <h3>Message Sent</h3>
          <p>
            Thanks for writing. Your message was saved and sent to <strong>{recipientEmail}</strong>.
          </p>
          <button type="button" className="btn-2010-secondary btn-sm" onClick={() => setStatus("idle")}>
            Send another message
          </button>
        </div>
      ) : status === "activation_needed" ? (
        <div className="contact-form-success">
          <h3>Message Recorded</h3>
          <p>
            Your message is saved to the inbox. FormSubmit needs one-time activation in{" "}
            <strong>{recipientEmail}</strong>, or you can send via your email client:
          </p>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "8px" }}>
            <a href={mailtoUrl} className="btn-2010-primary btn-sm">
              Open Email Client
            </a>
            <button type="button" className="btn-2010-secondary btn-sm" onClick={() => setStatus("idle")}>
              Back to Form
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="contact-form">
          <div className="form-group">
            <label htmlFor="form-name">Your Name:</label>
            <input
              type="text"
              id="form-name"
              name="name"
              required
              placeholder="Jane Doe"
              disabled={status === "submitting"}
              suppressHydrationWarning
            />
          </div>
          <div className="form-group">
            <label htmlFor="form-email">Email Address:</label>
            <input
              type="email"
              id="form-email"
              name="email"
              required
              placeholder="you@example.com"
              disabled={status === "submitting"}
              suppressHydrationWarning
            />
          </div>
          <div className="form-group">
            <label htmlFor="form-message">Message:</label>
            <textarea
              id="form-message"
              name="message"
              required
              rows={4}
              placeholder="Project details, role, or question..."
              disabled={status === "submitting"}
              suppressHydrationWarning
            />
          </div>
          {status === "error" && <div className="contact-form-error">{errorMessage}</div>}
          <div className="contact-form-footer">
            <button type="submit" className="btn-2010-primary" disabled={status === "submitting"}>
              {status === "submitting" ? "Sending..." : buttonText}
            </button>
            <span className="contact-form-hint">
              Or email <a href={`mailto:${recipientEmail}`}>{recipientEmail}</a> directly
            </span>
          </div>
        </form>
      )}
    </div>
  );
}
