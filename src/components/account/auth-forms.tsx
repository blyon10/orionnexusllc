"use client";

import { useActionState } from "react";
import { loginUser, registerUser, requestPasswordReset, resetPassword, updateProfile } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

export function LoginForm({ callbackUrl }: { callbackUrl?: string }) {
  const [state, action, pending] = useActionState(loginUser, undefined);
  return (
    <form action={action} className="mt-8 space-y-4">
      <input type="hidden" name="callbackUrl" value={callbackUrl ?? "/account"} />
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" required />
      </div>
      <div>
        <Label htmlFor="password">Password</Label>
        <Input id="password" name="password" type="password" required />
      </div>
      {state?.error ? <p className="text-sm text-sale">{state.error}</p> : null}
      <Button type="submit" disabled={pending} className="w-full">
        Sign in
      </Button>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerUser, undefined);
  return (
    <form action={action} className="mt-8 space-y-4">
      <div>
        <Label htmlFor="name">Name</Label>
        <Input id="name" name="name" required />
      </div>
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" required />
      </div>
      <div>
        <Label htmlFor="password">Password</Label>
        <Input id="password" name="password" type="password" required minLength={8} />
      </div>
      {state?.error ? <p className="text-sm text-sale">{state.error}</p> : null}
      <Button type="submit" disabled={pending} className="w-full">
        Create account
      </Button>
    </form>
  );
}

export function ForgotForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, undefined);
  return (
    <form action={action} className="mt-8 space-y-4">
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" required />
      </div>
      {state && "error" in state ? <p className="text-sm text-sale">{state.error}</p> : null}
      {state && "message" in state ? <p className="text-sm">{state.message}</p> : null}
      <Button type="submit" disabled={pending} className="w-full">
        Send reset link
      </Button>
    </form>
  );
}

export function ResetForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(resetPassword, undefined);
  return (
    <form action={action} className="mt-8 space-y-4">
      <input type="hidden" name="token" value={token} />
      <div>
        <Label htmlFor="password">New password</Label>
        <Input id="password" name="password" type="password" required minLength={8} />
      </div>
      {state?.error ? <p className="text-sm text-sale">{state.error}</p> : null}
      <Button type="submit" disabled={pending} className="w-full">
        Update password
      </Button>
    </form>
  );
}

export function ProfileForm({ name }: { name: string }) {
  const [state, action, pending] = useActionState(updateProfile, undefined);
  return (
    <form action={action} className="max-w-md space-y-4">
      <div>
        <Label htmlFor="name">Name</Label>
        <Input id="name" name="name" defaultValue={name} required />
      </div>
      {state && "error" in state ? <p className="text-sm text-sale">{state.error}</p> : null}
      {state && "ok" in state ? <p className="text-sm">Saved.</p> : null}
      <Button type="submit" disabled={pending}>
        Save
      </Button>
    </form>
  );
}
