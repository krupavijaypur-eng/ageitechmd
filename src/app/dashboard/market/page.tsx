
"use client";

import { MarketPriceForm } from "./market-price-form";
import { ComparisonForm } from "./comparison-form";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LineChart, ArrowRightLeft } from "lucide-react";
import { useTranslation } from "@/hooks/use-translation.tsx";

export default function MarketPage() {
  const { t } = useTranslation();
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <LineChart className="text-primary h-6 w-6" /> 
            {t('market.title')}
          </CardTitle>
          <CardDescription>
            {t('market.description')}
          </CardDescription>
        </CardHeader>
      </Card>

      <Tabs defaultValue="prediction" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="prediction" className="flex items-center gap-2">
            <LineChart className="h-4 w-4" />
            {t('market.tabs.prediction')}
          </TabsTrigger>
          <TabsTrigger value="comparison" className="flex items-center gap-2">
            <ArrowRightLeft className="h-4 w-4" />
            {t('market.tabs.comparison')}
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="prediction">
          <MarketPriceForm />
        </TabsContent>
        
        <TabsContent value="comparison">
          <ComparisonForm />
        </TabsContent>
      </Tabs>
    </div>
  );
}
