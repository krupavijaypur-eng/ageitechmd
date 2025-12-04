
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

import { generateBusinessProposal, type BusinessProposalOutput } from "@/ai/flows/business-proposal-generation-for-projected-profits";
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
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "@/hooks/use-translation";

const formSchema = z.object({
    farmName: z.string().min(2, "Farm name is required."),
    farmerName: z.string().min(2, "Farmer name is required."),
    currentCrops: z.string().min(2, "Current crops are required."),
    recommendedCrops: z.string().min(2, "Recommended crops are required."),
    currentProfit: z.coerce.number().positive("Current profit must be a positive number."),
    projectedProfit: z.coerce.number().positive("Projected profit must be a positive number."),
    soilAnalysisSummary: z.string().min(10, "Soil analysis summary is too short."),
    marketTrendSummary: z.string().min(10, "Market trend summary is too short."),
});

export function BusinessProposalForm() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<BusinessProposalOutput | null>(null);
  const { toast } = useToast();
  const { t } = useTranslation();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      farmName: "",
      farmerName: "",
      currentCrops: "",
      recommendedCrops: "",
      currentProfit: 0,
      projectedProfit: 0,
      soilAnalysisSummary: "",
      marketTrendSummary: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);
    try {
      const proposal = await generateBusinessProposal(values);
      setResult(proposal);
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: t('proposal.form.error.title'),
        description: t('proposal.form.error.description'),
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>{t('proposal.form.title')}</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField name="farmName" control={form.control} render={({ field }) => (
                        <FormItem><FormLabel>{t('proposal.form.farmName.label')}</FormLabel><FormControl><Input placeholder={t('proposal.form.farmName.placeholder')} {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField name="farmerName" control={form.control} render={({ field }) => (
                        <FormItem><FormLabel>{t('proposal.form.farmerName.label')}</FormLabel><FormControl><Input placeholder={t('proposal.form.farmerName.placeholder')} {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField name="currentCrops" control={form.control} render={({ field }) => (
                        <FormItem><FormLabel>{t('proposal.form.currentCrops.label')}</FormLabel><FormControl><Input placeholder={t('proposal.form.currentCrops.placeholder')} {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField name="recommendedCrops" control={form.control} render={({ field }) => (
                        <FormItem><FormLabel>{t('proposal.form.recommendedCrops.label')}</FormLabel><FormControl><Input placeholder={t('proposal.form.recommendedCrops.placeholder')} {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField name="currentProfit" control={form.control} render={({ field }) => (
                        <FormItem><FormLabel>{t('proposal.form.currentProfit.label')}</FormLabel><FormControl><Input type="number" placeholder={t('proposal.form.currentProfit.placeholder')} {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField name="projectedProfit" control={form.control} render={({ field }) => (
                        <FormItem><FormLabel>{t('proposal.form.projectedProfit.label')}</FormLabel><FormControl><Input type="number" placeholder={t('proposal.form.projectedProfit.placeholder')} {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                </div>
                <FormField name="soilAnalysisSummary" control={form.control} render={({ field }) => (
                    <FormItem><FormLabel>{t('proposal.form.soilAnalysisSummary.label')}</FormLabel><FormControl><Textarea placeholder={t('proposal.form.soilAnalysisSummary.placeholder')} {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField name="marketTrendSummary" control={form.control} render={({ field }) => (
                    <FormItem><FormLabel>{t('proposal.form.marketTrendSummary.label')}</FormLabel><FormControl><Textarea placeholder={t('proposal.form.marketTrendSummary.placeholder')} {...field} /></FormControl><FormMessage /></FormItem>
                )} />

              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {t('proposal.form.submit')}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {loading && (
        <div className="flex justify-center items-center p-8 rounded-lg border bg-card mt-6">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="ml-4 text-muted-foreground">{t('proposal.form.loading')}</p>
        </div>
      )}

      {result && (
        <Card className="mt-6 animate-in fade-in-50">
          <CardHeader>
            <CardTitle>{t('proposal.result.title')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="whitespace-pre-wrap rounded-md border p-4 bg-muted/50 text-sm text-foreground">
                {result.businessProposal}
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
}
