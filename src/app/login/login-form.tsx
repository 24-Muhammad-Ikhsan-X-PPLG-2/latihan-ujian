"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "./actions";
import { SubmitButton } from "@/components/confirm-button";

const initialState: LoginState = { error: null };

export function LoginForm() {
  const [state, formAction] = useActionState(loginAction, initialState);

  return (
    <form action={formAction} className="mt-7 space-y-5">
      <div>
        <label htmlFor="email" className="label">
          Email admin
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="admin@pplg2.school.id"
          className="field"
          defaultValue={state.email}
        />
      </div>
      <div>
        <label htmlFor="password" className="label">
          Kata sandi
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          placeholder="••••••••"
          className="field"
        />
      </div>

      {state.error ? (
        <p className="border border-accent/30 bg-accent-soft px-3 py-2 font-mono text-[10px] leading-5 text-accent">
          {state.error}
        </p>
      ) : null}

      <SubmitButton
        label="Masuk ke panel admin"
        className="btn btn-accent w-full"
      />
    </form>
  );
}
