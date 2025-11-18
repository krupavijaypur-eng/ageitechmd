
"use client";

import { BusinessProposalForm } from "./business-proposal-form";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { FileText } from "lucide-react";
import { useTranslation } from "@/hooks/use-translation.tsx";

export default function ProposalPage() {
  const { t } = useTranslation();
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><FileText className="text-primary h-6 w-6" /> {t('proposal.title')}</CardTitle>
          <CardDescription>
            {t('proposal.description')}
          </CardDescription>
        </CardHeader>
      </Card>
      <BusinessProposalForm />
    </div>
  );
}
