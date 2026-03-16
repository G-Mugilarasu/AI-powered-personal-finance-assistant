"use client";

import { useRouter } from "next/navigation";
import { useAuth, SignUp } from "@clerk/nextjs";
import { useEffect } from "react";

function MockSignUpPage() {
  const router = useRouter();
  useEffect(() => {
    router.push("/");
  }, [router]);
  return <div>Redirecting to dashboard (Offline Mode)...</div>;
}

function ClerkSignUpPage() {
  const router = useRouter();
  const { isSignedIn } = useAuth();

  useEffect(() => {
    if (isSignedIn) {
      router.push("/");
    }
  }, [isSignedIn, router]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-cover bg-center p-4">
      <SignUp routing="path" path="/auth/sign-up" />
    </div>
  );
}

export default function SignUpPage() {
  const isMock = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY === "offline";
  if (isMock) return <MockSignUpPage />;
  return <ClerkSignUpPage />;
}
