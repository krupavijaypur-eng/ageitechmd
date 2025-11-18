
'use server';

/**
 * @fileOverview Flow for recommending crops based on soil analysis and market trends.
 *
 * - recommendCrops - A function that recommends crops based on soil analysis and market trends.
 * - CropRecommendationInput - The input type for the recommendCrops function.
 * - CropRecommendationOutput - The return type for the recommendCrops function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CropRecommendationInputSchema = z.object({
  soilAnalysis: z
    .string()
    .describe('The soil analysis results, including pH, nitrogen, phosphorus, and potassium levels.'),
  marketTrends: z.string().describe('Current market trends for various crops.'),
  location: z.string().describe('The geographical location of the farm.'),
  farmSize: z.number().describe('The size of the farm in acres.'),
});
export type CropRecommendationInput = z.infer<typeof CropRecommendationInputSchema>;

const CropRecommendationOutputSchema = z.object({
  recommendedCrops: z
    .array(z.string())
    .describe('A list of recommended crops to plant.'),
  rationale: z.string().describe('The rationale behind the crop recommendations.'),
});
export type CropRecommendationOutput = z.infer<typeof CropRecommendationOutputSchema>;

export async function recommendCrops(input: CropRecommendationInput): Promise<CropRecommendationOutput> {
  return recommendCropsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'cropRecommendationPrompt',
  input: {schema: CropRecommendationInputSchema},
  output: {schema: CropRecommendationOutputSchema},
  prompt: `You are an expert agricultural advisor. Based on the provided soil analysis, market trends, location, and farm size, recommend the best crops to plant.

Soil Analysis: {{{soilAnalysis}}}
Market Trends: {{{marketTrends}}}
Location: {{{location}}}
Farm Size (acres): {{{farmSize}}}

Consider the following factors:
- Soil suitability for different crops
- Current market demand and prices
- Potential yield based on location and farm size
- Profitability

Provide a list of recommended crops and a rationale for your recommendations.

Format your output as a JSON object with "recommendedCrops" (an array of crop names) and "rationale" (a string explaining the recommendations).`,
});

const recommendCropsFlow = ai.defineFlow(
  {
    name: 'recommendCropsFlow',
    inputSchema: CropRecommendationInputSchema,
    outputSchema: CropRecommendationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
