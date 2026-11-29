
"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRight, Leaf, LineChart, Bug, ArrowRightLeft, Sprout } from "lucide-react";
import { useTranslation } from "@/hooks/use-translation";

const features = [
    {
        icon: Sprout,
        titleKey: "dashboard.features.advisory.title",
        descriptionKey: "dashboard.features.advisory.description",
        href: "/dashboard/advisory",
    },
    {
        icon: ArrowRightLeft,
        titleKey: "dashboard.features.comparison.title",
        descriptionKey: "dashboard.features.comparison.description",
        href: "/dashboard/market?tab=comparison",
    },
    {
        icon: Leaf,
        titleKey: "dashboard.features.recommendations.title",
        descriptionKey: "dashboard.features.recommendations.description",
        href: "/dashboard/recommendations",
    },
    {
        icon: LineChart,
        titleKey: "dashboard.features.market.title",
        descriptionKey: "dashboard.features.market.description",
        href: "/dashboard/market?tab=prediction",
    },
    {
        icon: Bug,
        titleKey: "dashboard.features.diagnosis.title",
        descriptionKey: "dashboard.features.diagnosis.description",
        href: "/dashboard/diagnosis",
    },
];

export default function DashboardPage() {
    const { t } = useTranslation();
    return (
        <div className="space-y-6">
             <Card className="border-primary/20 bg-primary/5">
                <CardHeader>
                    <CardTitle className="text-2xl">{t('dashboard.welcome')}</CardTitle>
                    <CardDescription className="text-base">
                        {t('dashboard.description')}
                    </CardDescription>
                </CardHeader>
            </Card>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {features.map((feature) => (
                    <Card key={feature.titleKey} className="flex flex-col hover:shadow-lg transition-all duration-300 border-primary/10 hover:border-primary/30 group">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-3">
                                <div className="p-2.5 rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                    <feature.icon className="h-6 w-6" />
                                </div>
                                <span className="text-lg">{t(feature.titleKey)}</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="flex-grow">
                            <p className="text-sm text-muted-foreground leading-relaxed">
                                {t(feature.descriptionKey)}
                            </p>
                        </CardContent>
                        <CardFooter>
                            <Button asChild className="w-full group-hover:shadow-md transition-shadow">
                                <Link href={feature.href}>
                                    {t('dashboard.goTo')} {t(feature.titleKey)} 
                                    <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                                </Link>
                            </Button>
                        </CardFooter>
                    </Card>
                ))}
            </div>
        </div>
    );
}
