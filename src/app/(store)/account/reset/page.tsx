import { ResetForm } from "@/components/account/auth-forms";
import { Container } from "@/components/ui/container";

export default async function ResetPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  return (
    <Container className="max-w-md py-16">
      <h1 className="font-display text-4xl">Choose a new password</h1>
      {token ? <ResetForm token={token} /> : <p className="mt-6 text-sm">Missing reset token.</p>}
    </Container>
  );
}
