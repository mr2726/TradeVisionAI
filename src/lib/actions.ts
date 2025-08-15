'use server';

import { analyzeChart, type AnalyzeChartOutput } from '@/ai/flows/analyze-chart-for-key-levels';
import { predictTradeDirection, type PredictTradeDirectionOutput } from '@/ai/flows/predict-trade-direction';
import { suggestTradeParameters, type SuggestTradeParametersOutput } from '@/ai/flows/suggest-trade-parameters';
import { drawOnChart } from '@/ai/flows/draw-on-chart';
import type { FormData } from '@/components/trade-analysis-form';

export type AnalysisResult = {
  keyLevels: AnalyzeChartOutput;
  direction: PredictTradeDirectionOutput;
  parameters: SuggestTradeParametersOutput;
  annotatedChartDataUri: string;
};

export async function getTradeAnalysis(input: FormData): Promise<AnalysisResult> {
  if (!input.photoDataUri) {
    throw new Error('Chart image is required for analysis.');
  }

  try {
    const [keyLevels, direction, parameters] = await Promise.all([
      analyzeChart({ chartImage: input.photoDataUri, timeframe: input.timeframe }),
      predictTradeDirection({ photoDataUri: input.photoDataUri, timeframe: input.timeframe }),
      suggestTradeParameters({ chartDataUri: input.photoDataUri, timeframe: input.timeframe, leverage: input.leverage }),
    ]);
    
    const analysisForDrawing = { keyLevels, direction, parameters };
    
    const annotatedChart = await drawOnChart({
      chartDataUri: input.photoDataUri,
      analysis: analysisForDrawing,
    });

    return { 
      keyLevels, 
      direction, 
      parameters, 
      annotatedChartDataUri: annotatedChart.annotatedChartDataUri 
    };
  } catch (error) {
    console.error("AI Analysis failed:", error);
    throw new Error("Failed to perform analysis. The AI was unable to process the image. Try another screenshot or check the parameters.");
  }
}
