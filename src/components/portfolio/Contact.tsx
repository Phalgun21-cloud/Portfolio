"use client";

import { ArrowUpRight, Check, Copy, LoaderCircle, RotateCcw } from "lucide-react";
import { MotionConfig, motion } from "motion/react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { portfolio } from "@/data/portfolio";
import { Roll, Swap } from "./Button";
import { MaskedLines, trackLight } from "./motion-kit";

type Draft = { url: string; subject: string; body: string };
type FormStatus = "editing" | "preparing" | "ready" | "error";

/* Closing spread: a centred invitation over one wide card, with direct
   details on the left and an honest email-draft form on the right. */
export function Contact() {
  const { profile, socials } = portfolio;
  const [copyMessage, setCopyMessage] = useState("");
  const [status, setStatus] = useState<FormStatus>("editing");
  const [error, setError] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const confirmation = useRef<HTMLDivElement>(null);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (copyTimer.current) clearTimeout(copyTimer.current); }, []);
  useEffect(() => { if (status === "ready") confirmation.current?.focus({ preventScroll: true }); }, [status]);

  const copy = async (text: string, success: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopyMessage(success);
    } catch {
      setCopyMessage("Copy unavailable. Please select and copy the text manually.");
    }
    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopyMessage(""), 4000);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const field = (name: string) => String(values.get(name) || "").trim();
    const name = field("name"), email = field("email"), subject = field("subject"), message = field("message");
    if (!name || !email || !subject || message.length < 20) {
      setError("Please complete every field and include at least 20 characters in your message.");
      setStatus("error");
      return;
    }
    setStatus("preparing");
    setError("");
    // Prepared locally: nothing is sent to a server or delivery provider.
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    const body = `${message}\n\nFrom: ${name} (${email})`;
    setDraft({ url: `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`, subject, body });
    setStatus("ready");
  };

  const editDraft = () => {
    setStatus("editing");
    requestAnimationFrame(() => form.current?.querySelector<HTMLInputElement>('input[name="name"]')?.focus());
  };
  const busy = status === "preparing";

  return (
    <MotionConfig reducedMotion="user">
      <section className="sec contact" id="contact" aria-labelledby="contact-heading">
        <div className="container">
          <div className="contact-head" data-flow="head">
            <motion.h2 id="contact-heading" className="sh-title is-xl" aria-label="Let’s make something good." initial="hidden" whileInView="shown" viewport={{ margin: "0px 0px -12% 0px" }} variants={{ hidden: {}, shown: { transition: { staggerChildren: .07 } } }}>
              <MaskedLines lines={["Let’s make", "something good."]} />
            </motion.h2>
            <p>An internship, a project, or a problem you can’t stop thinking about. I’d like to hear it.</p>
          </div>

          <div className="glass contact-card" data-flow="rise" onPointerMove={trackLight}>
            <div className="contact-direct">
              <div>
                <h3>Write directly</h3>
                <a className="contact-email" href={`mailto:${profile.email}`}>{profile.email}</a>
                <button className="contact-copy" type="button" onClick={() => copy(profile.email, "Email copied.")}>
                  {copyMessage === "Email copied." ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}{copyMessage === "Email copied." ? "Copied" : "Copy address"}
                </button>
              </div>
              <dl>
                <div><dt>Open to</dt><dd>Internships and collaborations</dd></div>
                <div><dt>Based in</dt><dd>{profile.location}</dd></div>
                <div><dt>Elsewhere</dt><dd className="contact-links">
                  {socials.map((link) => link.url.startsWith("https://")
                    ? <a key={link.label} href={link.url} target="_blank" rel="noreferrer">{link.label}</a>
                    : <span key={link.label} aria-disabled="true" title="Demo profile link is not configured">{link.label}</span>)}
                  {profile.resumeUrl && <a href={profile.resumeUrl} download>Résumé</a>}
                </dd></div>
              </dl>
              <p className="sr-only" role="status" aria-live="polite">{copyMessage}</p>
            </div>

            <div className="contact-form">
              <form ref={form} onSubmit={submit} hidden={status === "ready"} aria-busy={busy} aria-describedby="contact-note">
                <label>Name<input required name="name" autoComplete="name" maxLength={80} placeholder="Your name" disabled={busy} /></label>
                <label>Email<input required type="email" name="email" autoComplete="email" maxLength={254} placeholder="you@example.com" disabled={busy} /></label>
                <label className="is-wide">Subject<input required name="subject" maxLength={160} placeholder="What do you have in mind?" disabled={busy} /></label>
                <label className="is-wide">Message<textarea required minLength={20} maxLength={2000} name="message" placeholder="A little context goes a long way" disabled={busy} /></label>
                {status === "error" && <p className="contact-error is-wide" role="alert">{error}</p>}
                <div className="contact-send is-wide">
                  <button className="btn btn-primary" data-magnetic type="submit" disabled={busy}>{busy ? <>Preparing draft<LoaderCircle className="contact-spinner" aria-hidden="true" /></> : <><Roll>Prepare email</Roll><Swap icon={ArrowUpRight} /></>}</button>
                  <small id="contact-note">Opens as a draft in your own email app. Nothing is sent from this page.</small>
                </div>
              </form>
              {status === "ready" && draft && (
                <div ref={confirmation} className="contact-ready" tabIndex={-1} aria-labelledby="draft-ready-heading">
                  <span className="contact-tick"><Check aria-hidden="true" /></span>
                  <h3 id="draft-ready-heading">Your draft is ready.</h3>
                  <p>Nothing has been sent. Open your email app to review “{draft.subject}” and send it when you’re ready.</p>
                  <a className="btn btn-primary" data-magnetic href={draft.url}><Roll>Open email app</Roll><Swap icon={ArrowUpRight} /></a>
                  <div className="contact-after">
                    <button type="button" onClick={editDraft}><RotateCcw aria-hidden="true" />Edit draft</button>
                    <button type="button" onClick={() => copy(draft.body, "Message copied.")}><Copy aria-hidden="true" />{copyMessage === "Message copied." ? "Copied" : "Copy message"}</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
