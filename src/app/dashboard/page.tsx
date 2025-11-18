
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRight, Leaf, LineChart, FileText, Tractor, Bug } from "lucide-react";

const features = [
    {
        icon: Leaf,
        title: "Crop Recommendations",
        description: "Get AI-powered suggestions for the best crops to plant based on your soil and market conditions.",
        href: "/dashboard/recommendations",
    },
    {
        icon: LineChart,
        title: "Market Price Predictions",
        description: "Stay ahead of the market with accurate price predictions for your crops.",
        href: "/dashboard/market",
    },
    {
        icon: Bug,
        title: "Pest & Disease Diagnosis",
        description: "Upload a photo of a plant to diagnose pests and diseases.",
        href: "/dashboard/diagnosis",
    },
    {
        icon: FileText,
        title: "Business Proposals",
        description: "Generate professional business proposals to secure funding or partnerships.",
        href: "/dashboard/proposal",
    },
    {
        icon: Tractor,
        title: "Manage Your Farm",
        description: "Keep track of your farm's data, fields, and harvest statistics.",
        href: "/dashboard/farm",
    },
];

export default function DashboardPage() {
    return (
        <div className="space-y-6">
             <Card>
                <CardHeader>
                    <CardTitle>Welcome to AgriTech Business Model</CardTitle>
                    <CardDescription>
                        Get data-driven insights to boost your farm's productivity and profitability. Select a feature below to get started.
                    </CardDescription>
                </CardHeader>
            </Card>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {features.map((feature) => (
                    <Card key={feature.title} className="flex flex-col hover:shadow-lg transition-shadow">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-3">
                                <feature.icon className="h-6 w-6 text-primary" />
                                <span className="text-lg">{feature.title}</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="flex-grow">
                            <p className="text-sm text-muted-foreground">
                                {feature.description}
                            </p>
                        </CardContent>
                        <CardFooter>
                            <Button asChild className="w-full">
                                <Link href={feature.href}>Go to {feature.title} <ArrowRight className="ml-2" /></Link>
                            </Button>
                        </CardFooter>
                    </Card>
                ))}
            </div>
        </div>
    );
}
