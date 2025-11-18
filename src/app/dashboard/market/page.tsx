
"use client";

import { MarketPriceForm } from "./market-price-form";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { LineChart } from "lucide-react";
import { useTranslation } from "@/hooks/use-translation.tsx";

export default function MarketPage() {
  const { t } = useTranslation();
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><LineChart className="text-primary h-6 w-6" /> {t('market.title')}</CardTitle>
          <CardDescription>
            {t('market.description')}
          </CardDescription>
        </CardHeader>
      </Card>
      <MarketPriceForm />
    </div>
  );
}
