
import { DiagnosisForm } from "./diagnosis-form";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Bug } from "lucide-react";

export default function DiagnosisPage() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Bug className="text-primary h-6 w-6" /> Pest & Disease Diagnosis</CardTitle>
          <CardDescription>
            Upload a photo of a plant to get an AI-powered diagnosis for pests and diseases.
          </CardDescription>
        </CardHeader>
      </Card>
      <DiagnosisForm />
    </div>
  );
}
