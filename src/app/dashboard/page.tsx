
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRight, Leaf, LineChart, FileText, Tractor, Bug } from "lucide-react";
import Image from "next/image";
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function DashboardPage() {
    const heroImage = PlaceHolderImages.find(p => p.id === "hero");

    return (
        <div className="space-y-8">
            <Card className="relative overflow-hidden shadow-lg h-64 group">
                {heroImage && 
                    <Image
                        src={heroImage.imageUrl}
                        alt={heroImage.description}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        data-ai-hint={heroImage.imageHint}
                        priority
                    />
                }
                <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/20 p-8 md:p-12 flex flex-col justify-center text-white">
                    <h1 className="text-4xl md:text-5xl font-bold font-headline mb-4 drop-shadow-md">Welcome back, Farmer!</h1>
                    <p className="max-w-2xl text-lg text-gray-200 drop-shadow-sm">
                        Get data-driven insights to boost your farm's productivity and profitability.
                    </p>
                </div>
            </Card>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <Card className="flex flex-col hover:shadow-lg transition-shadow">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Leaf className="text-primary" /> Crop Recommendations</CardTitle>
                        <CardDescription>Get AI-powered suggestions for the best crops to plant based on your soil and market conditions.</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-grow">
                        <p className="text-sm text-muted-foreground">
                           Maximize your yield and profitability with our advanced crop recommendation engine.
                        </p>
                    </CardContent>
                    <CardFooter>
                        <Button asChild className="w-full">
                            <Link href="/dashboard/recommendations">Get Recommendations <ArrowRight className="ml-2" /></Link>
                        </Button>
                    </CardFooter>
                </Card>
                <Card className="flex flex-col hover:shadow-lg transition-shadow">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><LineChart className="text-primary" /> Market Price Predictions</CardTitle>
                        <CardDescription>Stay ahead of the market with accurate price predictions for your crops.</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-grow">
                         <p className="text-sm text-muted-foreground">
                            Make informed decisions on when to plant and sell with our AI-driven market forecasts.
                        </p>
                    </CardContent>
                    <CardFooter>
                        <Button asChild className="w-full">
                            <Link href="/dashboard/market">View Market Prices <ArrowRight className="ml-2" /></Link>
                        </Button>
                    </CardFooter>
                </Card>
                 <Card className="flex flex-col hover:shadow-lg transition-shadow">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Bug className="text-primary" /> Pest & Disease Diagnosis</CardTitle>
                        <CardDescription>Upload a photo of a plant to diagnose pests and diseases.</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-grow">
                         <p className="text-sm text-muted-foreground">
                           Quickly identify plant health issues to protect your crops and ensure a healthy harvest.
                        </p>
                    </CardContent>
                    <CardFooter>
                        <Button asChild className="w-full">
                            <Link href="/dashboard/diagnosis">Diagnose Plant <ArrowRight className="ml-2" /></Link>
                        </Button>
                    </CardFooter>
                </Card>
                <Card className="flex flex-col hover:shadow-lg transition-shadow">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><FileText className="text-primary" /> Business Proposals</CardTitle>
                        <CardDescription>Generate professional business proposals to secure funding or partnerships.</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-grow">
                         <p className="text-sm text-muted-foreground">
                           Showcase your farm's potential with data-backed profit projections.
                        </p>
                    </CardContent>
                    <CardFooter>
                        <Button asChild className="w-full">
                            <Link href="/dashboard/proposal">Create a Proposal <ArrowRight className="ml-2" /></Link>
                        </Button>
                    </CardFooter>
                </Card>
                <Card className="flex flex-col hover:shadow-lg transition-shadow">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Tractor className="text-primary" /> Manage Your Farm</CardTitle>
                        <CardDescription>Keep track of your farm's data, fields, and harvest statistics all in one place.</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-grow">
                         <p className="text-sm text-muted-foreground">
                           An overview of your farm's assets and performance to help you manage effectively.
                        </p>
                    </CardContent>
                    <CardFooter>
                        <Button asChild className="w-full">
                            <Link href="/dashboard/farm">Go to My Farm <ArrowRight className="ml-2" /></Link>
                        </Button>
                    </CardFooter>
                </Card>
            </div>
        </div>
    );
}
