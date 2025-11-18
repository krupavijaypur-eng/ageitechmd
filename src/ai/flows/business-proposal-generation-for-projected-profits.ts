
'use server';

/**
 * @fileOverview Generates a business proposal showcasing projected profit increases from crop recommendations.
 *
 * - generateBusinessProposal - A function to generate the business proposal.
 * - BusinessProposalInput - The input type for the generateBusinessProposal function.
 * - BusinessProposalOutput - The return type for the generateBusinessProposal function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const BusinessProposalInputSchema = z.object({
  farmName: z.string().describe('The name of the farm.'),
  farmerName: z.string().describe('The name of the farmer.'),
  currentCrops: z
    .string()
    .describe('The crops currently being grown on the farm.'),
  recommendedCrops: z
    .string()
    .describe('The crops recommended by the software.'),
  currentProfit: z
    .number()
    .describe('The current annual profit of the farm in INR.'),
  projectedProfit: z
    .number()
    .describe(
      'The projected annual profit of the farm in INR after implementing the recommended crops.'
    ),
  soilAnalysisSummary: z
    .string()
    .describe('A summary of the soil analysis results.'),
  marketTrendSummary: z
    .string()
    .describe('A summary of the relevant market trends.'),
});
export type BusinessProposalInput = z.infer<typeof BusinessProposalInputSchema>;

const BusinessProposalOutputSchema = z.object({
  businessProposal: z.string().describe('The generated business proposal.'),
});
export type BusinessProposalOutput = z.infer<typeof BusinessProposalOutputSchema>;

export async function generateBusinessProposal(input: BusinessProposalInput): Promise<BusinessProposalOutput> {
  return businessProposalFlow(input);
}

const prompt = ai.definePrompt({
  name: 'businessProposalPrompt',
  input: {schema: BusinessProposalInputSchema},
  output: {schema: BusinessProposalOutputSchema},
  prompt: `You are an AI assistant specialized in creating business proposals for farmers.

  Based on the information provided, generate a business proposal that highlights the potential increase in profits from switching to the recommended crops. All financial figures should be in Indian Rupees (INR).

  Farm Name: {{{farmName}}}
  Farmer Name: {{{farmerName}}}
  Current Crops: {{{currentCrops}}}
  Recommended Crops: {{{recommendedCrops}}}
  Current Annual Profit: {{{currentProfit}}} INR
  Projected Annual Profit: {{{projectedProfit}}} INR
  Soil Analysis Summary: {{{soilAnalysisSummary}}}
  Market Trend Summary: {{{marketTrendSummary}}}

  The business proposal should include:
  - An introduction to the farm and the farmer.
  - A summary of the current farming situation and its financial performance.
  - An explanation of the recommended crops and their potential benefits.
  - A projection of the increased profits resulting from the change.
  - A summary of the soil analysis and market trends supporting the recommendation.
  - A compelling conclusion that encourages investment or lending.

  Please ensure the proposal is well-structured, persuasive, and professional.
  `,
});

const businessProposalFlow = ai.defineFlow(
  {
    name: 'businessProposalFlow',
    inputSchema: BusinessProposalInputSchema,
    outputSchema: BusinessProposalOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
