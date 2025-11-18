
"use client";

import { DiagnosisForm } from "./diagnosis-form";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Bug } from "lucide-react";
import { useTranslation } from "@/hooks/use-translation.tsx";

export default function DiagnosisPage() {
  const { t } = useTranslation();
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Bug className="text-primary h-6 w-6" /> {t('diagnosis.title')}</CardTitle>
          <CardDescription>
            {t('diagnosis.description')}
          </CardDescription>
        </CardHeader>
      </Card>
      <DiagnosisForm />
    </div>
  );
}
