
'use client';
import type { ReactNode } from "react";
import { SidebarProvider, Sidebar, SidebarTrigger } from "@/components/ui/sidebar";
import { MainNav } from "@/components/main-nav";
import { UserNav } from "@/components/user-nav";
import { I18nProvider } from "@/hooks/use-translation.tsx";
import { LanguageSwitcher } from "@/components/language-switcher";
import { FirebaseProvider, useUser } from "@/firebase";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

function AuthGuard({ children }: { children: ReactNode }) {
    const { user, status } = useUser();
    const router = useRouter();

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
        }
    }, [status, router]);

    if (status === 'loading' || status === 'unauthenticated') {
        return (
             <div className="flex h-screen w-screen items-center justify-center">
                <div className="text-lg font-medium text-muted-foreground">Loading application...</div>
            </div>
        );
    }

    return <>{children}</>;
}


export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <I18nProvider>
      <FirebaseProvider>
        <AuthGuard>
            <SidebarProvider>
            <div className="grid min-h-screen w-full grid-cols-[auto_1fr] bg-muted/40">
                <Sidebar className="hidden sm:flex">
                <MainNav />
                </Sidebar>
                <div className="flex flex-col">
                <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
                    <SidebarTrigger className="sm:hidden" />
                    <div className="ml-auto flex items-center gap-4">
                      <LanguageSwitcher />
                      <UserNav />
                    </div>
                </header>
                <main className="flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
                    {children}
                </main>
                </div>
            </div>
            </SidebarProvider>
        </AuthGuard>
      </FirebaseProvider>
    </I18nProvider>
  );
}
