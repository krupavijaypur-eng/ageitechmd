
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

import { getMarketPricePrediction, type MarketPricePredictionOutput } from "@/ai/flows/market-price-prediction-for-crops";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, TrendingUp, Shield, BarChart } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "@/hooks/use-translation";

const formSchema = z.object({
  crop: z.string().min(2, "Crop name is required."),
  location: z.string().min(2, "Location is required."),
  timeHorizon: z.string({ required_error: "Please select a time horizon."}),
});

export function MarketPriceForm() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<MarketPricePredictionOutput | null>(null);
  const { toast } = useToast();
  const { t } = useTranslation();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      crop: "",
      location: "",
      timeHorizon: "3 months",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);
    try {
      const prediction = await getMarketPricePrediction(values);
      setResult(prediction);
    } catch (error) {
      console.error(error);
       toast({
        variant: "destructive",
        title: t('market.form.error.title'),
        description: t('market.form.error.description'),
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>{t('market.form.title')}</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <FormField
                  control={form.control}
                  name="crop"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('market.form.crop.label')}</FormLabel>
                      <FormControl>
                        <Input placeholder={t('market.form.crop.placeholder')} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('market.form.location.label')}</FormLabel>
                      <FormControl>
                        <Input placeholder={t('market.form.location.placeholder')} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                    control={form.control}
                    name="timeHorizon"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>{t('market.form.timeHorizon.label')}</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder={t('market.form.timeHorizon.placeholder')} />
                            </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                            <SelectItem value="3 months">{t('market.form.timeHorizon.3months')}</SelectItem>
                            <SelectItem value="6 months">{t('market.form.timeHorizon.6months')}</SelectItem>
                            <SelectItem value="1 year">{t('market.form.timeHorizon.1year')}</SelectItem>
                            </SelectContent>
                        </Select>
                        <FormMessage />
                        </FormItem>
                    )}
                />
              </div>
              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {t('market.form.submit')}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {loading && (
        <div className="flex justify-center items-center p-8 rounded-lg border bg-card mt-6">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="ml-4 text-muted-foreground">{t('market.form.loading')}</p>
        </div>
      )}

      {result && (
        <Card className="mt-6 animate-in fade-in-50">
          <CardHeader>
            <CardTitle>{t('market.result.title')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-center">
                <Card>
                    <CardHeader className="space-y-2">
                        <TrendingUp className="h-8 w-8 mx-auto text-primary" />
                        <CardTitle className="text-lg font-medium">{t('market.result.predictedPrice')}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold">{result.predictedPrice}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="space-y-2">
                        <Shield className="h-8 w-8 mx-auto text-primary" />
                        <CardTitle className="text-lg font-medium">{t('market.result.confidence')}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold capitalize">{result.confidence}</div>
                    </CardContent>
                </Card>
            </div>
             <Card>
                <CardHeader className="space-y-2">
                    <BarChart className="h-8 w-8 text-primary" />
                    <CardTitle className="text-lg font-medium">{t('market.result.factors')}</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">{result.factors}</p>
                </CardContent>
            </Card>
          </CardContent>
        </Card>
      )}
    </>
  );
}
