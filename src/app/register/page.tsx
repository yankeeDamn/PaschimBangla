import { AuthForm } from "@/components/auth-form";
export const metadata = { title: "Create an account" };
export default async function Register({
  searchParams,
}: {
  searchParams: Promise<{ district?: string; next?: string }>;
}) {
  const params = await searchParams;
  return <AuthForm register district={params.district} next={params.next} />;
}
