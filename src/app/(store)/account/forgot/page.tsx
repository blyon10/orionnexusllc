import { ForgotForm } from "@/components/account/auth-forms";
import { Container } from "@/components/ui/container";

export default function ForgotPage() {
  return (
    <Container className="max-w-md py-16">
      <h1 className="font-display text-4xl">Reset password</h1>
      <ForgotForm />
    </Container>
  );
}
