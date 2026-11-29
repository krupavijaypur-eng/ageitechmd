
"use client";

import { AdvisoryForm } from "./advisory-form";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Sprout } from "lucide-react";
import { useTranslation } from "@/hooks/use-translation.tsx";

export default function AdvisoryPage() {
  const { t } = useTranslation();
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Sprout className="text-primary h-6 w-6" /> {t('advisory.title')}</CardTitle>
          <CardDescription>
            {t('advisory.description')}
          </CardDescription>
        </CardHeader>
      </Card>
      <AdvisoryForm />
    </div>
  );
}
