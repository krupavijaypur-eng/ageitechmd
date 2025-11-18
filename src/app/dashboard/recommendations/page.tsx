
import { RecommendationForm } from "./recommendation-form";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Leaf } from "lucide-react";

export default function RecommendationsPage() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Leaf className="text-primary h-6 w-6" /> Crop Recommendation</CardTitle>
          <CardDescription>
            Enter your farm's details to receive AI-powered crop recommendations. Our tool analyzes soil data and market trends to suggest the most profitable crops for you.
          </CardDescription>
        </CardHeader>
      </Card>
      <RecommendationForm />
    </div>
  );
}
