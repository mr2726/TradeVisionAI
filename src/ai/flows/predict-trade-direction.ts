'use server';

/**
 * @fileOverview This file defines a Genkit flow for predicting the likely trade direction (long or short) based on a given chart image and timeframe.
 *
 * - predictTradeDirection - A function that takes a chart image and timeframe as input and returns a prediction of the trade direction.
 * - PredictTradeDirectionInput - The input type for the predictTradeDirection function.
 * - PredictTradeDirectionOutput - The return type for the predictTradeDirection function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PredictTradeDirectionInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A screenshot of a futures chart, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  timeframe: z
    .string()
    .describe('The timeframe of the chart (e.g., 1-minute, 15-minute, 4-hour).'),
});
export type PredictTradeDirectionInput = z.infer<typeof PredictTradeDirectionInputSchema>;

const PredictTradeDirectionOutputSchema = z.object({
  tradeDirection: z
    .enum(['long', 'short'])
    .describe('The predicted trade direction (long or short).'),
  confidence: z
    .number()
    .describe('A confidence score (0-1) indicating the reliability of the prediction.'),
  reasoning: z
    .string()
    .describe('The AI reasoning behind the predicted trade direction.'),
});
export type PredictTradeDirectionOutput = z.infer<typeof PredictTradeDirectionOutputSchema>;

export async function predictTradeDirection(
  input: PredictTradeDirectionInput
): Promise<PredictTradeDirectionOutput> {
  return predictTradeDirectionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'predictTradeDirectionPrompt',
  input: {schema: PredictTradeDirectionInputSchema},
  output: {schema: PredictTradeDirectionOutputSchema},
  prompt: `You are an expert trading analyst. Analyze the provided futures chart image and the specified timeframe to predict the most likely trade direction (long or short).

  Provide a confidence score (0-1) to reflect the certainty of your prediction, where 1 is the highest confidence.  Also, explain your reasoning behind the prediction.

Chart Image: {{media url=photoDataUri}}
Timeframe: {{{timeframe}}}

Consider key levels, trends, and any identifiable patterns.

Trade Direction:`, // The AI should predict 'long' or 'short'
});

const predictTradeDirectionFlow = ai.defineFlow(
  {
    name: 'predictTradeDirectionFlow',
    inputSchema: PredictTradeDirectionInputSchema,
    outputSchema: PredictTradeDirectionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
