import { config } from 'dotenv';
config();

import '@/ai/flows/analyze-chart-for-key-levels.ts';
import '@/ai/flows/predict-trade-direction.ts';
import '@/ai/flows/suggest-trade-parameters.ts';
import '@/ai/flows/draw-on-chart.ts';
