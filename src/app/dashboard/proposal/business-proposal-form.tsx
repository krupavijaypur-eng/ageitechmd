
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

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      farmName: "",
      farmerName: "",
      currentCrops: "",
      recommendedCrops: "",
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
        title: "An error occurred.",
        description: "Failed to generate business proposal. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Proposal Details</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                    <FormField name="farmName" control={form.control} render={({ field }) => (
                        <FormItem><FormLabel>Farm Name</FormLabel><FormControl><Input placeholder="e.g., Sunny Meadows Farm" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField name="farmerName" control={form.control} render={({ field }) => (
                        <FormItem><FormLabel>Farmer Name</FormLabel><FormControl><Input placeholder="e.g., John Appleseed" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                    <FormField name="currentCrops" control={form.control} render={({ field }) => (
                        <FormItem><FormLabel>Current Crops</FormLabel><FormControl><Input placeholder="e.g., Corn, Soybeans" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField name="recommendedCrops" control={form.control} render={({ field }) => (
                        <FormItem><FormLabel>Recommended Crops</FormLabel><FormControl><Input placeholder="e.g., Organic Kale, Cherry Tomatoes" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                    <FormField name="currentProfit" control={form.control} render={({ field }) => (
                        <FormItem><FormLabel>Current Annual Profit (INR)</FormLabel><FormControl><Input type="number" placeholder="e.g., 50000" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField name="projectedProfit" control={form.control} render={({ field }) => (
                        <FormItem><FormLabel>Projected Annual Profit (INR)</FormLabel><FormControl><Input type="number" placeholder="e.g., 85000" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                </div>
                <FormField name="soilAnalysisSummary" control={form.control} render={({ field }) => (
                    <FormItem><FormLabel>Soil Analysis Summary</FormLabel><FormControl><Textarea placeholder="Summary of soil test results..." {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField name="marketTrendSummary" control={form.control} render={({ field }) => (
                    <FormItem><FormLabel>Market Trend Summary</FormLabel><FormControl><Textarea placeholder="Summary of market trends..." {...field} /></FormControl><FormMessage /></FormItem>
                )} />

              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Generate Proposal
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {loading && (
        <div className="flex justify-center items-center p-8 rounded-lg border bg-card mt-6">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="ml-4 text-muted-foreground">Generating business proposal...</p>
        </div>
      )}

      {result && (
        <Card className="mt-6 animate-in fade-in-50">
          <CardHeader>
            <CardTitle>Generated Business Proposal</CardTitle>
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
