import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { googleEnabled } from "@/lib/auth";

export const metadata: Metadata = { title: "Log in · Money Saver" };

export default function LoginPage() {
  return <AuthForm mode="login" googleEnabled={googleEnabled} />;
}
