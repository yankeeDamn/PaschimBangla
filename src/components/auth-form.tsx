"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole, MapPin } from "lucide-react";
import { Brand } from "./common";
import { request, message } from "@/lib/client";
import { districtSeed } from "@/data/districts";
import { mapShapes } from "@/lib/map-geometry";
export function AuthForm({
  register = false,
  district,
  next,
}: {
  register?: boolean;
  district?: string;
  next?: string;
}) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [show, setShow] = useState(false);
  const dest = districtSeed.find((d) => d.slug === district);
  const safeNext =
    next === "/citizen" ||
    next === "/lawyers/register" ||
    next === "/lawyers/dashboard" ||
    next === "/dashboard?view=lawyers"
      ? next
      : undefined;
  const suffix = safeNext
    ? "?next=" + encodeURIComponent(safeNext)
    : dest
      ? "?district=" + encodeURIComponent(dest.slug)
      : "";
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const fields = Object.fromEntries(new FormData(e.currentTarget));
      const data = await request<{ redirect: string }>(
        "/api/auth/" + (register ? "register" : "login"),
        "POST",
        fields,
      );
      location.assign(
        data.redirect === "/dashboard"
          ? safeNext ?? data.redirect + (dest ? "?district=" + encodeURIComponent(dest.slug) : "")
          : data.redirect,
      );
    } catch (e) {
      setError(message(e));
      setBusy(false);
    }
  }
  return (
    <main className="auth-page">
      <aside className="auth-art">
        <Brand />
        <svg viewBox="0 0 520 650" aria-hidden="true">
          {mapShapes.map((s, i) => (
            <path
              key={s.key}
              d={s.path}
              fill={["#558573", "#709a81", "#63927a", "#7ea18a"][i % 4]}
              stroke="#214d40"
              strokeWidth="1.2"
            />
          ))}
        </svg>
        <div>
          <span className="eyebrow">West Bengal civic atlas</span>
          <h2>
            Your district.
            <br />
            <em>Your records.</em>
          </h2>
        </div>
      </aside>
      <section className="auth-body">
        <Link href="/" className="text-link back">
          <ArrowLeft size={16} /> Back to the atlas
        </Link>
        <div className="auth-card">
          <div className="feature-icon">
            <LockKeyhole size={24} />
          </div>
          <h1>{register ? "Create your account" : "Welcome back"}</h1>
          <p>
            {register
              ? "Create a citizen account to explore the directory and keep your own case records."
              : "Sign in to your BanglaTrack workspace."}
          </p>
          {dest && (
            <p className="destination">
              <MapPin size={14} /> Opening {dest.name}
            </p>
          )}
          <form onSubmit={submit} className="form-stack">
            {register && (
              <label>
                Full name
                <input name="name" autoComplete="name" required minLength={2} maxLength={100} />
              </label>
            )}
            <label>
              Email address
              <input type="email" name="email" autoComplete="email" required maxLength={254} />
            </label>
            <label>
              Password
              <span className="password-field">
                <input
                  type={show ? "text" : "password"}
                  name="password"
                  autoComplete={register ? "new-password" : "current-password"}
                  minLength={register ? 12 : 1}
                  maxLength={256}
                  required
                />
                <button
                  type="button"
                  aria-label={show ? "Hide password" : "Show password"}
                  onClick={() => setShow(!show)}
                >
                  {show ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </span>
              {register && <small>Use at least 12 characters.</small>}
            </label>
            {error && (
              <p role="alert" className="error">
                {error}
              </p>
            )}
            <button className="btn primary" disabled={busy}>
              {busy ? "Please wait…" : register ? "Create account" : "Sign in"}{" "}
              <ArrowRight size={16} />
            </button>
          </form>
          <p className="auth-switch">
            {register ? "Already have an account?" : "New to BanglaTrack?"}{" "}
            <Link href={(register ? "/login" : "/register") + suffix}>
              {register ? "Sign in" : "Create an account"}
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
