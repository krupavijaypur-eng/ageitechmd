
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

import { recommendCrops, type CropRecommendationOutput } from "@/ai/flows/crop-recommendation-based-on-soil-analysis-and-market-trends";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  soilAnalysis: z.string().min(10, "Please provide more detailed soil analysis."),
  marketTrends: z.string().min(10, "Please provide more detailed market trends."),
  location: z.string().min(2, "Location is required."),
  farmSize: z.coerce.number().positive("Farm size must be a positive number."),
});

export function RecommendationForm() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CropRecommendationOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      soilAnalysis: "",
      marketTrends: "",
      location: "",
      farmSize: 10,
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);
    try {
      const recommendation = await recommendCrops(values);
      setResult(recommendation);
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "An error occurred.",
        description: "Failed to get crop recommendations. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Farm Data</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="grid md:grid-cols-2 gap-8">
                <FormField
                  control={form.control}
                  name="soilAnalysis"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Soil Analysis</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="e.g., pH: 6.5, Nitrogen: High, Phosphorus: Medium, Potassium: Low"
                          className="h-32"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Enter the results from your soil test.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="marketTrends"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Market Trends</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="e.g., High demand for organic vegetables, stable prices for corn."
                          className="h-32"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Describe any local or regional market trends you're aware of.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid md:grid-cols-2 gap-8">
                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Location</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Central Valley, California" {...field} />
                      </FormControl>
                      <FormDescription>
                        The geographical location of your farm.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="farmSize"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Farm Size (acres)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g., 50" {...field} />
                      </FormControl>
                      <FormDescription>
                        The total acreage of your farm.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Get Recommendations
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {loading && (
        <div className="flex justify-center items-center p-8 rounded-lg border bg-card mt-6">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="ml-4 text-muted-foreground">Generating recommendations...</p>
        </div>
      )}

      {result && (
        <Card className="mt-6 animate-in fade-in-50">
          <CardHeader>
            <CardTitle>AI-Powered Recommendations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="font-semibold text-lg text-primary">Recommended Crops</h3>
              <ul className="list-disc list-inside mt-2 space-y-1 bg-muted/50 p-4 rounded-md">
                {result.recommendedCrops.map((crop, index) => (
                  <li key={index} className="text-foreground font-medium">{crop}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-lg text-primary">Rationale</h3>
              <p className="text-muted-foreground whitespace-pre-wrap mt-2">{result.rationale}</p>
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
}
