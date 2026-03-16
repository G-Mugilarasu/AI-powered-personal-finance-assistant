"use client";

import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { useEffect } from "react";
import { Navbar } from "@/components/navbar";
import { ThemeProvider } from "@/components/ThemeProvider";
import Chatbot from "@/components/Chatbot";

function MockClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isSignedIn = true; // Always signed in in mock mode

  // Hide Navbar on authentication pages
  const authRoutes = ["/auth/login", "/auth/sign-up"];
  const shouldShowNavbar = !authRoutes.includes(pathname);

  return (
    <ThemeProvider>
      {shouldShowNavbar && <Navbar />}
      <main className="container mx-auto">{children}</main>
      <Chatbot />
    </ThemeProvider>
  );
}

function ClerkClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { isSignedIn } = useAuth();

  useEffect(() => {
    if (isSignedIn === false && pathname !== "/auth/login") {
      router.push("/auth/login");
    }
  }, [isSignedIn, router, pathname]);

  const authRoutes = ["/auth/login", "/auth/sign-up"];
  const shouldShowNavbar = !authRoutes.includes(pathname);

  return (
    <ThemeProvider>
      {shouldShowNavbar && <Navbar />}
      <main className="container mx-auto">{children}</main>
      {isSignedIn && <Chatbot />}
    </ThemeProvider>
  );
}

export function ClientLayout({ children }: { children: React.ReactNode }) {
  const isMock = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY === "offline";

  if (isMock) {
    return <MockClientLayout>{children}</MockClientLayout>;
  }

  return <ClerkClientLayout>{children}</ClerkClientLayout>;
}
