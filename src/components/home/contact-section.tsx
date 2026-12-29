"use client";

import { useState, type FormEvent } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  Loader2,
  Mail,
  PhoneCall,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

export function ContactSection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSubmitted(false);

    try {
      await apiFetch("/api/contact", {
        method: "POST",
        auth: false,
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
        }),
      });
      setSubmitted(true);
      setName("");
      setEmail("");
      setMessage("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not send message. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="mt-32 px-4 md:mt-40">
      <div className="mx-auto max-w-[932px] rounded-xl border border-rose-200/70 bg-gradient-to-b from-[#ffe4e6] to-white px-6 py-12 md:px-10">
        <div className="flex flex-col items-center text-center">
          <div className="inline-flex h-8 items-center gap-1.5 rounded-full border border-rose-200 bg-white/80 pr-3.5 text-sm text-zinc-600">
            <span className="flex size-8 items-center justify-center rounded-full bg-rose-600 text-white">
              <Mail className="size-4" />
            </span>
            <span>24/7 Coordination Desk</span>
          </div>

          <h2 className="mt-5 max-w-3xl text-balance text-3xl font-medium leading-tight tracking-tight text-zinc-800 md:text-[40px]">
            Need Help With an Urgent Request?
          </h2>
          <p className="mt-3 max-w-[420px] text-sm leading-5 text-zinc-500">
            Reach out to our volunteer coordinators anytime or send us a message
            for support and partnerships.
          </p>

          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700">
            <PhoneCall className="size-4 text-rose-600" />
            <span>Emergency Helpline: +880 1700-000000</span>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mx-auto mt-8 max-w-[560px] rounded-xl border border-slate-200 bg-white p-6"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="contact-name"
                className="mb-1.5 block text-xs font-medium text-zinc-700"
              >
                Your Name
              </label>
              <input
                id="contact-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Rahim Uddin"
                className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-800 outline-none focus:border-rose-400"
              />
            </div>
            <div>
              <label
                htmlFor="contact-email"
                className="mb-1.5 block text-xs font-medium text-zinc-700"
              >
                Email Address
              </label>
              <input
                id="contact-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-800 outline-none focus:border-rose-400"
              />
            </div>
          </div>

          <div className="mt-4">
            <label
              htmlFor="contact-message"
              className="mb-1.5 block text-xs font-medium text-zinc-700"
            >
              Message
            </label>
            <textarea
              id="contact-message"
              rows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="How can our blood donation coordinators help?"
              className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-800 outline-none focus:border-rose-400"
            />
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            {submitted ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#a4f4cf] bg-[#ecfdf5] px-3 py-1 text-xs font-medium text-[#009767]">
                <CheckCircle2 className="size-3.5" />
                Message received! Our coordinators will respond shortly.
              </span>
            ) : error ? (
              <span className="text-xs font-medium text-rose-600">{error}</span>
            ) : (
              <span className="text-xs text-zinc-500">
                Typical response time: under 30 minutes
              </span>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-rose-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-rose-500 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  Send Message
                  <ArrowUpRight className="size-4" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
