
'use client';

import { useEffect, useState } from 'react';
import { GoogleAuthProvider, signInWithRedirect, getRedirectResult } from 'firebase/auth';
import { useAuth, useUser, FirebaseProvider } from '@/firebase';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { Loader2, Bot } from 'lucide-react';
import { useTranslation, I18nProvider } from '@/hooks/use-translation.tsx';

function GoogleIcon() {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="24px" height="24px">
            <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24s8.955,20,20,20s20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z" />
            <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z" />
            <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.222,0-9.658-3.317-11.28-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z" />
            <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.574l6.19,5.238C42.012,36.45,44,30.638,44,24C44,22.659,43.862,21.35,43.611,20.083z" />
        </svg>
    );
}

export default function LoginPage() {
    return (
        <I18nProvider>
            <FirebaseProvider>
                <LoginPageContent />
            </FirebaseProvider>
        </I18nProvider>
    );
}

function LoginPageContent() {
    const auth = useAuth();
    const { user, status } = useUser();
    const router = useRouter();
    const { t } = useTranslation();
    const [isSigningIn, setIsSigningIn] = useState(true); // Start with true to handle redirect check

    useEffect(() => {
        if (status === 'authenticated') {
            router.push('/dashboard');
        }
        if (status === 'unauthenticated') {
            // Once we know the user is not logged in, we can allow sign-in attempts.
            setIsSigningIn(false);
        }
    }, [status, router]);

    // Handle the redirect result from Google
    useEffect(() => {
        if (auth && status === 'unauthenticated') {
            getRedirectResult(auth)
                .catch((error) => {
                    console.error("Error getting redirect result:", error);
                })
                .finally(() => {
                    // This will run regardless of whether there was a redirect or not.
                    // If there was a redirect, the useUser status will change to 'authenticated'
                    // and the other effect will redirect to dashboard.
                    // If not, we are ready for a user to click sign-in.
                    setIsSigningIn(false);
                });
        }
    }, [auth, status]);


    const handleSignIn = () => {
        if (auth && !isSigningIn) {
            setIsSigningIn(true);
            const provider = new GoogleAuthProvider();
            signInWithRedirect(auth, provider).catch(error => {
                console.error("Sign in error", error);
                setIsSigningIn(false);
            });
        } else {
            console.error("Auth not ready or sign-in in progress");
        }
    };

    if (status === 'loading' || isSigningIn) {
        return (
            <div className="flex h-screen w-screen items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }
    
    if (status === 'authenticated') {
        // This is a fallback, the useEffect should handle the redirect.
        return (
            <div className="flex h-screen w-screen items-center justify-center">
                <p>Redirecting to dashboard...</p>
            </div>
        );
    }


    return (
        <div className="flex h-screen w-screen items-center justify-center bg-muted/40">
            <div className="flex flex-col items-center space-y-6 p-4">
                <div className="flex items-center gap-2">
                    <Bot className="h-10 w-10 text-primary" />
                    <span className="text-2xl font-semibold tracking-tight">{t('appName')}</span>
                </div>
                <Card>
                    <CardHeader>
                        <CardTitle>{t('login.title')}</CardTitle>
                        <CardDescription>{t('login.description')}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button onClick={handleSignIn} className="w-full" disabled={isSigningIn || !auth}>
                           {isSigningIn ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <GoogleIcon />}
                            <span>{t('login.button')}</span>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}


// Minimal layout for login page
function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return <div className={`rounded-lg border bg-card text-card-foreground shadow-sm ${className}`} {...props} />;
}
function CardHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return <div className={`flex flex-col space-y-1.5 p-6 ${className}`} {...props} />;
}
function CardTitle({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return <h2 className={`text-2xl font-semibold leading-none tracking-tight ${className}`} {...props} />;
}
function CardDescription({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return <p className={`text-sm text-muted-foreground ${className}`} {...props} />;
}
function CardContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return <div className={`p-6 pt-0 ${className}`} {...props} />;
}

    