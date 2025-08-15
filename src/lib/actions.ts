'use server';

import { analyzeChart, type AnalyzeChartOutput } from '@/ai/flows/analyze-chart-for-key-levels';
import { predictTradeDirection, type PredictTradeDirectionOutput } from '@/ai/flows/predict-trade-direction';
import { suggestTradeParameters, type SuggestTradeParametersOutput } from '@/ai/flows/suggest-trade-parameters';
import type { FormData } from '@/components/trade-analysis-form';

export type AnalysisResult = {
  keyLevels: AnalyzeChartOutput;
  direction: PredictTradeDirectionOutput;
  parameters: SuggestTradeParametersOutput;
};

export async function getTradeAnalysis(input: FormData): Promise<AnalysisResult> {
  if (!input.photoDataUri) {
    throw new Error('Изображение графика обязательно для анализа.');
  }

  try {
    const [keyLevels, direction, parameters] = await Promise.all([
      analyzeChart({ chartImage: input.photoDataUri, timeframe: input.timeframe }),
      predictTradeDirection({ photoDataUri: input.photoDataUri, timeframe: input.timeframe }),
      suggestTradeParameters({ chartDataUri: input.photoDataUri, timeframe: input.timeframe, leverage: input.leverage }),
    ]);

    return { keyLevels, direction, parameters };
  } catch (error) {
    console.error("AI Analysis failed:", error);
    throw new Error("Не удалось выполнить анализ. ИИ не смог обработать изображение. Попробуйте другой скриншот или проверьте параметры.");
  }
}
