'use server';
/**
 * @fileOverview A flow that draws trade analysis on a chart image.
 *
 * - drawOnChart - A function that takes a chart image and analysis data and returns an annotated chart image.
 * - DrawOnChartInput - The input type for the drawOnChart function.
 * - DrawOnChartOutput - The return type for the drawOnChart function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import type { AnalysisResult } from '@/lib/actions';

const DrawOnChartInputSchema = z.object({
  chartDataUri: z
    .string()
    .describe(
      "A screenshot of a futures chart, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  analysis: z.any().describe('The analysis result object containing levels, direction, and parameters.'),
});
export type DrawOnChartInput = z.infer<typeof DrawOnChartInputSchema>;

const DrawOnChartOutputSchema = z.object({
    annotatedChartDataUri: z.string().describe('The annotated chart image as a data URI.')
});
export type DrawOnChartOutput = z.infer<typeof DrawOnChartOutputSchema>;

export async function drawOnChart(input: DrawOnChartInput): Promise<DrawOnChartOutput> {
    return drawOnChartFlow(input);
}
  
const drawOnChartFlow = ai.defineFlow(
  {
    name: 'drawOnChartFlow',
    inputSchema: DrawOnChartInputSchema,
    outputSchema: DrawOnChartOutputSchema,
  },
  async (input) => {
    const analysis: AnalysisResult = input.analysis;
    const isLong = analysis.parameters.tradeDirection === 'long';

    const prompt = `You are an expert technical analyst. Your task is to annotate a trading chart based on the provided analysis.

    Original Chart:
    {{media url=chartDataUri}}

    Analysis Data:
    - Trade Direction: ${analysis.parameters.tradeDirection}
    - Entry Range: ${analysis.parameters.entryRange.lower} - ${analysis.parameters.entryRange.upper}
    - Stop Loss: ${analysis.parameters.stopLoss}
    - Take Profit: ${analysis.parameters.takeProfit}
    - Support Levels: ${analysis.keyLevels.supportLevels.join(', ')}
    - Resistance Levels: ${analysis.keyLevels.resistanceLevels.join(', ')}

    Instructions:
    1.  On the provided chart image, draw thin, dashed, horizontal lines for all support and resistance levels.
        - Use a GREEN color for SUPPORT levels.
        - Use a RED color for RESISTANCE levels.
    2.  Draw the trade entry, stop loss, and take profit levels as thicker, solid horizontal lines.
        - If the trade direction is LONG:
            - Entry Range: BLUE solid line.
            - Stop Loss: RED solid line.
            - Take Profit: GREEN solid line.
        - If the trade direction is SHORT:
            - Entry Range: BLUE solid line.
            - Stop Loss: RED solid line.
            - Take Profit: GREEN solid line.
    3.  Add clear, small text labels to the right of each line indicating its value (e.g., "SL: ${analysis.parameters.stopLoss}", "TP: ${analysis.parameters.takeProfit}", "Entry", "Support", "Resistance"). The text should be easily readable against the chart background.
    4.  Ensure the annotations are precise and do not obscure the chart's price action.
    5.  Output ONLY the annotated image. Do not add any extra text or explanation.`;
    
    const { media } = await ai.generate({
        model: 'googleai/gemini-2.0-flash-preview-image-generation',
        prompt: [{text: prompt, media: { url: input.chartDataUri } }],
        config: {
            responseModalities: ['IMAGE'],
        },
    });

    if (!media?.url) {
      throw new Error('Image generation failed to return an annotated chart.');
    }

    return {
        annotatedChartDataUri: media.url,
    };
  }
);
