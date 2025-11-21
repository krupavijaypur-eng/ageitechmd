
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
import { useTranslation } from "@/hooks/use-translation";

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
  const { t } = useTranslation();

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
        title: t('recommendations.form.error.title'),
        description: t('recommendations.form.error.description'),
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>{t('recommendations.form.title')}</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <FormField
                  control={form.control}
                  name="soilAnalysis"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('recommendations.form.soilAnalysis.label')}</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder={t('recommendations.form.soilAnalysis.placeholder')}
                          className="h-32"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        {t('recommendations.form.soilAnalysis.description')}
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
                      <FormLabel>{t('recommendations.form.marketTrends.label')}</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder={t('recommendations.form.marketTrends.placeholder')}
                          className="h-32"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        {t('recommendations.form.marketTrends.description')}
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('recommendations.form.location.label')}</FormLabel>
                      <FormControl>
                        <Input placeholder={t('recommendations.form.location.placeholder')} {...field} />
                      </FormControl>
                      <FormDescription>
                        {t('recommendations.form.location.description')}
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
                      <FormLabel>{t('recommendations.form.farmSize.label')}</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder={t('recommendations.form.farmSize.placeholder')} {...field} />
                      </FormControl>
                      <FormDescription>
                        {t('recommendations.form.farmSize.description')}
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {t('recommendations.form.submit')}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {loading && (
        <div className="flex justify-center items-center p-8 rounded-lg border bg-card mt-6">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="ml-4 text-muted-foreground">{t('recommendations.form.loading')}</p>
        </div>
      )}

      {result && (
        <Card className="mt-6 animate-in fade-in-50">
          <CardHeader>
            <CardTitle>{t('recommendations.result.title')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="font-semibold text-lg text-primary">{t('recommendations.result.recommendedCrops')}</h3>
              <ul className="list-disc list-inside mt-2 space-y-1 bg-muted/50 p-4 rounded-md">
                {result.recommendedCrops.map((crop, index) => (
                  <li key={index} className="text-foreground font-medium">{crop}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-lg text-primary">{t('recommendations.result.rationale')}</h3>
              <p className="text-muted-foreground whitespace-pre-wrap mt-2">{result.rationale}</p>
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
}
