'use server';

/**
 * @fileOverview Provides AI-driven crop price comparisons across various Indian market channels.
 *
 * - getCropPriceComparison - A function that returns price comparisons for a given crop and location.
 * - CropPriceComparisonInput - The input type for the getCropPriceComparison function.
 * - CropPriceComparisonOutput - The return type for the getCropPriceComparison function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CropPriceComparisonInputSchema = z.object({
  crop: z.string().min(2).describe('The crop for which to compare prices.'),
  state: z.string().min(2).describe('The state in India.'),
  district: z.string().min(2).describe('The district in India.'),
});
export type CropPriceComparisonInput = z.infer<typeof CropPriceComparisonInputSchema>;

const ComparisonChannelSchema = z.object({
  channel: z.string().describe('The sales channel (e.g., APMC, Private Buyer, Contract Farming, e-NAM, Direct Sales).'),
  price: z.string().describe('The current estimated price in INR per quintal/unit.'),
  description: z.string().describe('A brief explanation of why the price is at this level for this channel.'),
});

const CropPriceComparisonOutputSchema = z.object({
  crop: z.string(),
  location: z.string(),
  comparisons: z.array(ComparisonChannelSchema),
  recommendation: z.string().describe('A recommendation on which channel currently offers the best value.'),
});
export type CropPriceComparisonOutput = z.infer<typeof CropPriceComparisonOutputSchema>;

export async function getCropPriceComparison(
  input: CropPriceComparisonInput
): Promise<CropPriceComparisonOutput> {
  return cropPriceComparisonFlow(input);
}

const cropPriceComparisonPrompt = ai.definePrompt({
  name: 'cropPriceComparisonPrompt',
  input: {schema: CropPriceComparisonInputSchema},
  output: {schema: CropPriceComparisonOutputSchema},
  prompt: `You are an expert Indian agricultural market analyst. 
  
  Provide a detailed comparison of current market prices for the specified crop in the given state and district across these channels:
  1. APMC (Mandi)
  2. Private Buyers / Wholesalers
  3. Contract Farming
  4. e-NAM (Electronic National Agriculture Market)
  5. Direct-to-Consumer / Retail Sales

  Crop: {{{crop}}}
  State: {{{state}}}
  District: {{{district}}}

  Ensure prices are realistic and reflect current trends in the Indian agricultural sector for late 2024 / early 2025. All prices should be in Indian Rupees (INR).
  
  Format your response as a structured JSON object.`,
});

const cropPriceComparisonFlow = ai.defineFlow(
  {
    name: 'cropPriceComparisonFlow',
    inputSchema: CropPriceComparisonInputSchema,
    outputSchema: CropPriceComparisonOutputSchema,
  },
  async input => {
    const {output} = await cropPriceComparisonPrompt(input);
    return output!;
  }
);
