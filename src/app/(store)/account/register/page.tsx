import Link from "next/link";
import { RegisterForm } from "@/components/account/auth-forms";
import { Container } from "@/components/ui/container";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function RegisterPage() {
  const session = await auth();
  if (session?.user) redirect("/account");
  return (
    <Container className="max-w-md py-16">
      <h1 className="font-display text-4xl">Create account</h1>
      <RegisterForm />
      <p className="mt-6 text-sm text-ink-soft">
        Already have an account?{" "}
        <Link href="/account/login" className="underline">
          Sign in
        </Link>
      </p>
    </Container>
  );
}
