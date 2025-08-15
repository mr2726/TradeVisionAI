'use server';

/**
 * @fileOverview A flow that suggests trade parameters (entry range, stop loss, take profit) based on chart analysis.
 *
 * - suggestTradeParameters - A function that suggests trade parameters.
 * - SuggestTradeParametersInput - The input type for the suggestTradeParameters function.
 * - SuggestTradeParametersOutput - The return type for the suggestTradeParameters function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestTradeParametersInputSchema = z.object({
  chartDataUri: z
    .string()
    .describe(
      "A screenshot of a futures chart, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  timeframe: z.string().describe('The timeframe of the chart (e.g., 1-minute, 15-minute, 4-hour).'),
  leverage: z.string().describe('The leverage to use.'),
});
export type SuggestTradeParametersInput = z.infer<typeof SuggestTradeParametersInputSchema>;

const SuggestTradeParametersOutputSchema = z.object({
  tradeDirection: z.enum(['long', 'short']).describe('The recommended trade direction (long or short).'),
  entryRange: z.object({
    lower: z.number().describe('The lower bound of the entry range.'),
    upper: z.number().describe('The upper bound of the entry range.'),
  }).describe('The recommended entry range for the trade.'),
  stopLoss: z.number().describe('The recommended stop loss level.'),
  takeProfit: z.number().describe('The recommended take profit level.'),
});
export type SuggestTradeParametersOutput = z.infer<typeof SuggestTradeParametersOutputSchema>;

export async function suggestTradeParameters(input: SuggestTradeParametersInput): Promise<SuggestTradeParametersOutput> {
  return suggestTradeParametersFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestTradeParametersPrompt',
  input: {schema: SuggestTradeParametersInputSchema},
  output: {schema: SuggestTradeParametersOutputSchema},
  prompt: `You are an expert trading analyst. Based on the provided futures chart, determine the optimal trade parameters.

  Analyze the chart to identify key levels, predict the trade direction (long/short), and suggest an entry range, stop loss, and take profit level.

  Chart Timeframe: {{{timeframe}}}
  Leverage: {{{leverage}}}
  Chart Image: {{media url=chartDataUri}}
  Output in JSON format, with type information given in the description.
  `,
});

const suggestTradeParametersFlow = ai.defineFlow(
  {
    name: 'suggestTradeParametersFlow',
    inputSchema: SuggestTradeParametersInputSchema,
    outputSchema: SuggestTradeParametersOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
