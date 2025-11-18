
import { MarketPriceForm } from "./market-price-form";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { LineChart } from "lucide-react";

export default function MarketPage() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><LineChart className="text-primary h-6 w-6" /> Market Price Prediction</CardTitle>
          <CardDescription>
            Get future price predictions for your crops. This tool helps you decide what to plant and when to sell for maximum profit.
          </CardDescription>
        </CardHeader>
      </Card>
      <MarketPriceForm />
    </div>
  );
}
