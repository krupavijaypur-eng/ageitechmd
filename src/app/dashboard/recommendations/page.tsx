
"use client";

import { RecommendationForm } from "./recommendation-form";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Leaf } from "lucide-react";
import { useTranslation } from "@/hooks/use-translation.tsx";

export default function RecommendationsPage() {
  const { t } = useTranslation();
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Leaf className="text-primary h-6 w-6" /> {t('recommendations.title')}</CardTitle>
          <CardDescription>
            {t('recommendations.description')}
          </CardDescription>
        </CardHeader>
      </Card>
      <RecommendationForm />
    </div>
  );
}
