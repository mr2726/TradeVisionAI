'use server';
/**
 * @fileOverview Analyzes a chart image to identify key support and resistance levels.
 *
 * - analyzeChart - Analyzes the chart and returns key support and resistance levels.
 * - AnalyzeChartInput - The input type for the analyzeChart function.
 * - AnalyzeChartOutput - The return type for the analyzeChart function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeChartInputSchema = z.object({
  chartImage: z
    .string()
    .describe(
      "A screenshot of a futures chart, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  timeframe: z.string().describe('The timeframe of the chart (e.g., 1-minute, 15-minute, 4-hour).'),
});
export type AnalyzeChartInput = z.infer<typeof AnalyzeChartInputSchema>;

const AnalyzeChartOutputSchema = z.object({
  supportLevels: z.array(z.number()).describe('Key support levels identified in the chart.'),
  resistanceLevels: z.array(z.number()).describe('Key resistance levels identified in the chart.'),
});
export type AnalyzeChartOutput = z.infer<typeof AnalyzeChartOutputSchema>;

export async function analyzeChart(input: AnalyzeChartInput): Promise<AnalyzeChartOutput> {
  return analyzeChartFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeChartPrompt',
  input: {schema: AnalyzeChartInputSchema},
  output: {schema: AnalyzeChartOutputSchema},
  prompt: `You are an expert financial analyst specializing in futures trading.

You are given a screenshot of a futures chart and its timeframe. Your task is to identify key support and resistance levels in the chart.

Chart Image: {{media url=chartImage}}
Timeframe: {{{timeframe}}}

Based on the chart image, identify and list the key support and resistance levels.
`,
});

const analyzeChartFlow = ai.defineFlow(
  {
    name: 'analyzeChartFlow',
    inputSchema: AnalyzeChartInputSchema,
    outputSchema: AnalyzeChartOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
