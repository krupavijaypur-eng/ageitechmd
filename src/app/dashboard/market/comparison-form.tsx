
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

import { getCropPriceComparison, type CropPriceComparisonOutput } from "@/ai/flows/crop-price-comparison";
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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2, ArrowRightLeft, Store, Users, ShoppingBag, Globe, Handshake, Info } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "@/hooks/use-translation";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

const formSchema = z.object({
  crop: z.string().min(2, "Crop name is required."),
  state: z.string().min(2, "State is required."),
  district: z.string().min(2, "District is required."),
});

const channelIcons: Record<string, any> = {
  "APMC": Store,
  "Private Buyer": Users,
  "Contract Farming": Handshake,
  "e-NAM": Globe,
  "Direct Sales": ShoppingBag,
};

export function ComparisonForm() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CropPriceComparisonOutput | null>(null);
  const { toast } = useToast();
  const { t } = useTranslation();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      crop: "",
      state: "",
      district: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);
    try {
      const comparison = await getCropPriceComparison(values);
      setResult(comparison);
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: t('market.comparison.error.title'),
        description: t('market.comparison.error.description'),
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ArrowRightLeft className="h-5 w-5 text-primary" />
            {t('market.comparison.form.title')}
          </CardTitle>
          <CardDescription>{t('market.comparison.form.description')}</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FormField
                  control={form.control}
                  name="crop"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('market.comparison.form.crop.label')}</FormLabel>
                      <FormControl>
                        <Input placeholder={t('market.comparison.form.crop.placeholder')} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="state"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('market.comparison.form.state.label')}</FormLabel>
                      <FormControl>
                        <Input placeholder={t('market.comparison.form.state.placeholder')} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="district"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('market.comparison.form.district.label')}</FormLabel>
                      <FormControl>
                        <Input placeholder={t('market.comparison.form.district.placeholder')} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <Button type="submit" disabled={loading} className="w-full md:w-auto">
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {t('market.comparison.form.submit')}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {loading && (
        <div className="flex justify-center items-center p-12 rounded-lg border bg-card">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="ml-4 text-lg font-medium text-muted-foreground">{t('market.comparison.form.loading')}</p>
        </div>
      )}

      {result && (
        <div className="space-y-6 animate-in fade-in-50 slide-in-from-bottom-5">
          <Card className="border-primary/20 shadow-md">
            <CardHeader className="bg-primary/5">
              <CardTitle className="text-xl">{t('market.comparison.result.title')} for {result.crop}</CardTitle>
              <CardDescription>{result.location}</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="rounded-md border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50 hover:bg-muted/50">
                      <TableHead className="w-[200px]">{t('market.comparison.result.channel')}</TableHead>
                      <TableHead>{t('market.comparison.result.price')}</TableHead>
                      <TableHead className="hidden md:table-cell">{t('market.comparison.result.details')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {result.comparisons.map((item, index) => {
                      const Icon = channelIcons[item.channel] || Info;
                      return (
                        <TableRow key={index} className="hover:bg-muted/30">
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-2">
                              <div className="p-1.5 rounded-full bg-primary/10 text-primary">
                                <Icon className="h-4 w-4" />
                              </div>
                              {item.channel}
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className="text-lg font-bold text-primary">{item.price}</span>
                          </TableCell>
                          <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                            {item.description}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
              
              <div className="mt-8 p-4 rounded-lg bg-accent/10 border border-accent/20">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-full bg-accent text-accent-foreground mt-1">
                    <Info className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-lg mb-1">{t('market.comparison.result.recommendation')}</h4>
                    <p className="text-muted-foreground">{result.recommendation}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
