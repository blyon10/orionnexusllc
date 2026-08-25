import Link from "next/link";
import { LoginForm } from "@/components/account/auth-forms";
import { Container } from "@/components/ui/container";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const session = await auth();
  if (session?.user) redirect("/account");
  const { callbackUrl } = await searchParams;
  return (
    <Container className="max-w-md py-16">
      <h1 className="font-display text-4xl">Sign in</h1>
      <LoginForm callbackUrl={callbackUrl} />
      <p className="mt-6 text-sm text-ink-soft">
        New here?{" "}
        <Link href="/account/register" className="underline">
          Create an account
        </Link>
      </p>
      <p className="mt-2 text-sm">
        <Link href="/account/forgot" className="underline">
          Forgot password
        </Link>
      </p>
    </Container>
  );
}
