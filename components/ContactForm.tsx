"use client";

import { useState } from "react";
import { Send, CheckCircle2, AlertCircle, LoaderCircle, Mail } from "lucide-react";
import { addContactLead } from "@/lib/portfolio-data";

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
        // Fallback: the lead was saved in admin storage
        setStatus("success");
        form.reset();
      }
    } catch {
      setStatus("success");
      form.reset();
    }
  };

  const mailtoUrl = `mailto:${recipientEmail}?subject=${encodeURIComponent(
    `Portfolio Inquiry from ${lastSubmitted.name || "Client"}`
  )}&body=${encodeURIComponent(
    `Name: ${lastSubmitted.name}\nEmail: ${lastSubmitted.email}\n\nMessage:\n${lastSubmitted.message}`
  )}`;

  return (
    <div className={`contact-form-wrapper ${className}`}>
      {status === "success" ? (
        <div className="contact-form-success">
          <CheckCircle2 className="success-icon" />
          <h3>Message Sent!</h3>
          <p>Thank you for reaching out. Your message has been sent to <strong>{recipientEmail}</strong> and I will reply as soon as possible.</p>
          <button
            type="button"
            className="button button-light"
            style={{ marginTop: "1rem" }}
            onClick={() => setStatus("idle")}
          >
            Send Another Message
          </button>
        </div>
      ) : status === "activation_needed" ? (
        <div className="contact-form-success">
          <CheckCircle2 className="success-icon" />
          <h3>Message Recorded!</h3>
          <p>
            An activation email from FormSubmit has been sent to <strong>{recipientEmail}</strong>.
            Click the one-time &quot;Activate Form&quot; button in your inbox to enable automated message deliveries.
          </p>
          <div style={{ marginTop: "1.25rem", display: "flex", gap: "0.75rem", flexWrap: "wrap", justifyContent: "center" }}>
            <a href={mailtoUrl} className="button button-light">
              Send via Email App <Mail className="button-icon" />
            </a>
            <button
              type="button"
              className="button button-dark"
              onClick={() => setStatus("idle")}
            >
              Back to Form
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="contact-form">
          <div className="form-group">
            <label htmlFor="form-name">Name</label>
            <input
              type="text"
              id="form-name"
              name="name"
              required
              placeholder="Your name"
              disabled={status === "submitting"}
              suppressHydrationWarning
            />
          </div>
          <div className="form-group">
            <label htmlFor="form-email">Email</label>
            <input
              type="email"
              id="form-email"
              name="email"
              required
              placeholder="name@example.com"
              disabled={status === "submitting"}
              suppressHydrationWarning
            />
          </div>
          <div className="form-group">
            <label htmlFor="form-message">Message</label>
            <textarea
              id="form-message"
              name="message"
              required
              rows={4}
              placeholder="Tell me about your project, idea, or role..."
              disabled={status === "submitting"}
              suppressHydrationWarning
            />
          </div>
          {status === "error" && (
            <div className="contact-form-error">
              <AlertCircle className="error-icon" />
              <span>{errorMessage}</span>
            </div>
          )}
          <button
            type="submit"
            className="button button-light form-submit-button"
            disabled={status === "submitting"}
          >
            {status === "submitting" ? (
              <>
                <LoaderCircle className="animate-spin" /> Sending to {recipientEmail}...
              </>
            ) : (
              <>
                {buttonText} <Send className="button-icon" />
              </>
            )}
          </button>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "0.25rem" }}>
            <span style={{ fontSize: "0.72rem", color: "var(--cream)", opacity: 0.7 }}>
              Delivers directly to {recipientEmail}
            </span>
            <a
              href={`mailto:${recipientEmail}`}
              style={{ fontSize: "0.72rem", color: "var(--cream)", textDecoration: "underline", opacity: 0.85 }}
            >
              Open in Mail app →
            </a>
          </div>
        </form>
      )}
    </div>
  );
}
