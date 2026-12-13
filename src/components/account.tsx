"use client";
import { LogOut } from "lucide-react";
import type { CurrentUser } from "@/lib/model";
import { message, request } from "@/lib/client";
import { useState } from "react";
export function Account({ user }: { user: CurrentUser }) {
  const [error, setError] = useState("");
  return (
    <div className="account">
      <span className="avatar">
        {user.name
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((s) => s[0])
          .join("")}
      </span>
      <span className="account-name">{user.name}</span>
      <button
        className="icon-btn"
        type="button"
        title="Sign out"
        aria-label="Sign out"
        onClick={async () => {
          try {
            await request("/api/auth/logout", "POST", {});
            location.assign("/");
          } catch (e) {
            setError(message(e));
          }
        }}
      >
        <LogOut size={17} />
      </button>
      {error && <span role="alert">{error}</span>}
    </div>
  );
}
