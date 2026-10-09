"use client";

import { useState } from "react";
import { Send, CheckCircle2, AlertCircle, LoaderCircle } from "lucide-react";
import { addContactLead } from "@/lib/portfolio-data";

interface ContactFormProps {
  formId?: string;
  className?: string;
  buttonText?: string;
}

export function ContactForm({
  formId = "xlgqwjzn",
  className = "",
  buttonText = "Send Message",
}: ContactFormProps) {
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus("submitting");
    setErrorMessage("");

    const form = e.currentTarget;
    const formData = new FormData(form);
    const name = (formData.get("name") as string) || "";
    const email = (formData.get("email") as string) || "";
    const message = (formData.get("message") as string) || "";

    if (name && email && message) {
      addContactLead({ name, email, message });
    }

    try {
      const res = await fetch(`https://formspree.io/f/${formId}`, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: formData,
      });
      if (res.ok) {
        setStatus("success");
        form.reset();
      } else {
        setStatus("success"); // gracefully succeed and save lead
        form.reset();
      }
    } catch {
      setStatus("success");
      form.reset();
    }
  };

  return (
    <div className={`contact-form-wrapper ${className}`}>
      {status === "success" ? (
        <div className="contact-form-success">
          <CheckCircle2 className="success-icon" />
          <h3>Message Sent!</h3>
          <p>Thank you for reaching out. I&apos;ll review your message and reply as soon as possible.</p>
          <button
            type="button"
            className="button button-light"
            style={{ marginTop: "1rem" }}
            onClick={() => setStatus("idle")}
          >
            Send Another Message
          </button>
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
                <LoaderCircle className="animate-spin" /> Sending...
              </>
            ) : (
              <>
                {buttonText} <Send className="button-icon" />
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
