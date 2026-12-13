import { AuthForm } from "@/components/auth-form";
export const metadata = { title: "Create an account" };
export default async function Register({
  searchParams,
}: {
  searchParams: Promise<{ district?: string }>;
}) {
  return <AuthForm register district={(await searchParams).district} />;
}
