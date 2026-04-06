
'use client';
import { useEffect, type ReactNode } from "react";
import { SidebarProvider, Sidebar, SidebarTrigger } from "@/components/ui/sidebar";
import { MainNav } from "@/components/main-nav";
import { LanguageSwitcher } from "@/components/language-switcher";
import { useAuth, useUser } from "@/firebase";
import { initiateAnonymousSignIn } from "@/firebase/non-blocking-login";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const { status } = useUser();

  // Ensure user is signed in (anonymously or otherwise) to satisfy Firestore security rules
  // This allows "no-auth" experience while maintaining data segregation.
  useEffect(() => {
    if (auth && status === 'unauthenticated') {
      initiateAnonymousSignIn(auth);
    }
  }, [auth, status]);

  return (
    <SidebarProvider>
    <div className="grid min-h-screen w-full grid-cols-[auto_1fr] bg-muted/40">
        <Sidebar className="hidden sm:flex">
        <MainNav />
        </Sidebar>
        <div className="flex flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
            <SidebarTrigger className="sm:hidden" />
            <div className="ml-auto flex items-center gap-2">
                <LanguageSwitcher />
            </div>
        </header>
        <main className="flex-1 items-start gap-4 p-4 sm:px-6 sm:py-4 md:gap-8">
            {children}
        </main>
        </div>
    </div>
    </SidebarProvider>
  );
}
