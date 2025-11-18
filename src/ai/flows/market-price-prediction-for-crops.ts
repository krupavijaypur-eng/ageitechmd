
'use server';
/**
 * @fileOverview Provides AI-driven market price predictions for various crops.
 *
 * - getMarketPricePrediction - A function that returns market price predictions for a given crop.
 * - MarketPricePredictionInput - The input type for the getMarketPricePrediction function.
 * - MarketPricePredictionOutput - The return type for the getMarketPricePrediction function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MarketPricePredictionInputSchema = z.object({
  crop: z.string().describe('The crop for which to predict the market price.'),
  location: z.string().describe('The geographic location where the crop will be sold.'),
  timeHorizon: z
    .string()
    .describe(
      'The time horizon for the prediction (e.g., "3 months", "6 months", "1 year").'
    ),
});
export type MarketPricePredictionInput = z.infer<
  typeof MarketPricePredictionInputSchema
>;

const MarketPricePredictionOutputSchema = z.object({
  predictedPrice: z
    .string()
    .describe('The predicted market price for the crop.'),
  confidence: z
    .string()
    .describe('A measure of confidence in the prediction (e.g., "high", "medium", "low").'),
  factors: z
    .string()
    .describe(
      'Key factors influencing the price prediction (e.g., weather patterns, economic indicators).'
    ),
});
export type MarketPricePredictionOutput = z.infer<
  typeof MarketPricePredictionOutputSchema
>;

export async function getMarketPricePrediction(
  input: MarketPricePredictionInput
): Promise<MarketPricePredictionOutput> {
  return marketPricePredictionFlow(input);
}

const marketPricePredictionPrompt = ai.definePrompt({
  name: 'marketPricePredictionPrompt',
  input: {schema: MarketPricePredictionInputSchema},
  output: {schema: MarketPricePredictionOutputSchema},
  prompt: `You are an agricultural economist providing market price predictions for crops.

  Provide a predicted market price, a confidence level (high, medium, or low), and the key factors influencing the prediction for the following crop:

  Crop: {{{crop}}}
  Location: {{{location}}}
  Time Horizon: {{{timeHorizon}}}

  Format your response as a JSON object:
  {
    "predictedPrice": "<predicted price>",
    "confidence": "<high, medium, or low>",
    "factors": "<key factors>"
  }`,
});

const marketPricePredictionFlow = ai.defineFlow(
  {
    name: 'marketPricePredictionFlow',
    inputSchema: MarketPricePredictionInputSchema,
    outputSchema: MarketPricePredictionOutputSchema,
  },
  async input => {
    const {output} = await marketPricePredictionPrompt(input);
    return output!;
  }
);
