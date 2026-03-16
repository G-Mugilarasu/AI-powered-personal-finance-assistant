"use client";

import { useRouter } from "next/navigation";
import { useAuth, SignIn } from "@clerk/nextjs";
import { useEffect } from "react";

function MockLoginPage() {
  const router = useRouter();
  useEffect(() => {
    router.push("/");
  }, [router]);
  return <div>Redirecting to dashboard (Offline Mode)...</div>;
}

function ClerkLoginPage() {
  const router = useRouter();
  const { isSignedIn } = useAuth();

  useEffect(() => {
    if (isSignedIn) {
      router.push("/");
    }
  }, [isSignedIn, router]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-cover bg-center">
      <div className="mt-32">
        <SignIn routing="path" path="/auth/login" signUpUrl="/auth/sign-up" />
      </div>
    </div>
  );
}

export default function LoginPage() {
  const isMock = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY === "offline";
  if (isMock) return <MockLoginPage />;
  return <ClerkLoginPage />;
}
