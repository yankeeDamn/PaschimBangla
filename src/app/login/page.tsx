import { AuthForm } from "@/components/auth-form";
export const metadata = { title: "Sign in" };
export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ district?: string; next?: string }>;
}) {
  const params = await searchParams;
  return <AuthForm district={params.district} next={params.next} />;
}
