import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { googleEnabled } from "@/lib/auth";

export const metadata: Metadata = { title: "Sign up · Money Saver" };

export default function SignupPage() {
  return <AuthForm mode="signup" googleEnabled={googleEnabled} />;
}
