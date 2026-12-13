import { AuthForm } from "@/components/auth-form";
export const metadata = { title: "Sign in" };
export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ district?: string }>;
}) {
  return <AuthForm district={(await searchParams).district} />;
}
