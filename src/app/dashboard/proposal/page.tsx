
import { BusinessProposalForm } from "./business-proposal-form";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { FileText } from "lucide-react";

export default function ProposalPage() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><FileText className="text-primary h-6 w-6" /> Business Proposal Generator</CardTitle>
          <CardDescription>
            Create a professional business proposal to showcase the projected increase in profits from our software's advice. This can be used to apply for loans or attract investors.
          </CardDescription>
        </CardHeader>
      </Card>
      <BusinessProposalForm />
    </div>
  );
}
