
"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

import { diagnosePlant, type DiagnosePlantOutput } from "@/ai/flows/diagnose-plant";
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
import { Loader2, CheckCircle, XCircle, AlertTriangle, Bug, Leaf, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  description: z.string().min(10, "Please provide a more detailed description."),
  photo: z.any()
    .refine(files => files?.length === 1, "A photo is required.")
    .refine(files => files?.[0]?.size <= 5000000, `Max file size is 5MB.`)
    .refine(
      files => ["image/jpeg", "image/png", "image/webp"].includes(files?.[0]?.type),
      "Only .jpg, .png, and .webp formats are supported."
    ),
});

export function DiagnosisForm() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DiagnosePlantOutput | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: "",
      photo: undefined,
    },
  });

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      form.setValue('photo', e.target.files);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const toDataURL = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  }

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);
    try {
      const photoDataUri = await toDataURL(values.photo[0]);
      const diagnosisResult = await diagnosePlant({
        description: values.description,
        photoDataUri,
      });
      setResult(diagnosisResult);
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "An error occurred.",
        description: "Failed to get plant diagnosis. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Diagnosis Input</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="grid md:grid-cols-2 gap-8 items-start">
                <FormField
                  control={form.control}
                  name="photo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Photo of Plant</FormLabel>
                      <FormControl>
                          <Input type="file" accept="image/png, image/jpeg, image/webp" onChange={handlePhotoChange} ref={fileInputRef} />
                      </FormControl>
                      <FormDescription>
                        Upload a clear photo of the affected plant (max 5MB).
                      </FormDescription>
                      <FormMessage />
                       {preview && (
                        <div className="mt-4 relative w-full h-64 rounded-md overflow-hidden border">
                            <Image src={preview} alt="Plant preview" fill className="object-cover" />
                        </div>
                        )}
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Problem Description</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="e.g., The leaves are turning yellow and have brown spots. I also see small white insects on the underside of the leaves."
                          className="h-48"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Describe the symptoms you've observed.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Diagnose Plant
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {loading && (
        <div className="flex justify-center items-center p-8 rounded-lg border bg-card mt-6">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="ml-4 text-muted-foreground">AI is analyzing your plant...</p>
        </div>
      )}

      {result && (
        <Card className="mt-6 animate-in fade-in-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Sparkles className="text-primary"/> AI Diagnosis Result</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {!result.isPlant ? (
                 <div className="flex items-center gap-4 bg-yellow-100 dark:bg-yellow-900/30 p-4 rounded-md">
                    <AlertTriangle className="h-8 w-8 text-yellow-600 dark:text-yellow-400" />
                    <p className="text-yellow-800 dark:text-yellow-300">{result.diagnosis}</p>
                 </div>
            ) : (
                <>
                <div className="grid md:grid-cols-2 gap-6 text-center">
                    <Card>
                        <CardHeader className="space-y-2">
                             {result.isHealthy ? 
                                <CheckCircle className="h-8 w-8 mx-auto text-green-600" /> : 
                                <XCircle className="h-8 w-8 mx-auto text-destructive" />
                            }
                            <CardTitle className="text-lg font-medium">Health Status</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className={`text-3xl font-bold ${result.isHealthy ? 'text-green-600' : 'text-destructive'}`}>
                                {result.isHealthy ? 'Healthy' : 'Unhealthy'}
                            </div>
                        </CardContent>
                    </Card>
                     <Card>
                        <CardHeader className="space-y-2">
                            <Leaf className="h-8 w-8 mx-auto text-primary" />
                            <CardTitle className="text-lg font-medium">Plant Name</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-bold">{result.plantName}</div>
                        </CardContent>
                    </Card>
                </div>
                 <Card>
                    <CardHeader className="space-y-2">
                        <Bug className="h-8 w-8 text-primary" />
                        <CardTitle className="text-lg font-medium">Diagnosis</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground">{result.diagnosis}</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="space-y-2">
                        <Sparkles className="h-8 w-8 text-primary" />
                        <CardTitle className="text-lg font-medium">Recommended Remediation</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground whitespace-pre-wrap">{result.remediation}</p>
                    </CardContent>
                </Card>
                </>
            )}
          </CardContent>
        </Card>
      )}
    </>
  );
}
