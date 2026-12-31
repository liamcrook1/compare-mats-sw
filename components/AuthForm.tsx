"use client";
import { useActionState } from "react";
import type { FormState } from "@/app/actions";
import { Submit } from "./Submit";

type Props = { action: (s: FormState, f: FormData) => Promise<FormState>; button: string; email?: boolean; password?: "current-password" | "new-password"; danger?: boolean };
export function AuthForm({ action, button, email, password, danger }: Props) {
  const [state, run] = useActionState(action, null);
  if (state?.done) return <p className="msg" role="status">{state.done}</p>;
  return <form action={run} className="stack">
    {state?.error && <p className="msg bad" role="alert">{state.error}</p>}
    {email && <div><label htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="email" required defaultValue={state?.email} /></div>}
    {password && <div><label htmlFor="password">{password === "new-password" ? "Choose a password" : "Password"}</label>
      <input id="password" name="password" type="password" autoComplete={password} required minLength={password === "new-password" ? 10 : undefined} aria-describedby={password === "new-password" ? "hint" : undefined} />
      {password === "new-password" && <span id="hint" className="soft small">At least 10 characters.</span>}</div>}
    {danger && <div><label htmlFor="confirm">Type delete to confirm</label><input id="confirm" name="confirm" autoComplete="off" required /></div>}
    <Submit className={danger ? "btn stop" : "btn"}>{button}</Submit>
  </form>;
}
