'use client';

import type { AnalysisResult } from '@/lib/actions';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowDown, ArrowUp, Crosshair, Shield, Target, TrendingDown, TrendingUp, Zap } from 'lucide-react';
import { Separator } from './ui/separator';
import { Progress } from './ui/progress';

interface TradeRecommendationProps {
  data: AnalysisResult;
}

const InfoPill = ({ icon: Icon, label, value }: { icon: React.ElementType, label: string, value: string | number }) => (
    <div className="flex items-center justify-between rounded-lg bg-muted/50 p-3">
        <div className="flex items-center gap-3">
            <Icon className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm font-medium">{label}</span>
        </div>
        <span className="text-sm font-semibold">{value}</span>
    </div>
);

export function TradeRecommendation({ data }: TradeRecommendationProps) {
  const { keyLevels, direction, parameters } = data;
  const isLong = parameters.tradeDirection === 'long';
  const confidencePercent = Math.round(direction.confidence * 100);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 animate-in fade-in-50 duration-700">
      <Card className="lg:col-span-3">
        <CardHeader className="flex-row items-center justify-between">
            <div>
                <CardTitle>Прогноз направления</CardTitle>
                <CardDescription>Основной прогноз и уверенность ИИ.</CardDescription>
            </div>
          <Badge variant={isLong ? 'secondary' : 'destructive'} className={`text-base px-4 py-1.5 ${isLong ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
            {isLong ? <TrendingUp className="mr-2 h-5 w-5" /> : <TrendingDown className="mr-2 h-5 w-5" />}
            {isLong ? 'LONG' : 'SHORT'}
          </Badge>
        </CardHeader>
        <CardContent className="space-y-4">
           <div className="space-y-2">
            <div className="flex justify-between text-sm font-medium text-muted-foreground">
                <span>Уверенность</span>
                <span>{confidencePercent}%</span>
            </div>
            <Progress value={confidencePercent} className={isLong ? '[&>div]:bg-green-500' : '[&>div]:bg-red-500'} />
           </div>
          <p className="text-sm text-muted-foreground p-4 bg-muted/50 rounded-lg border">
            <span className="font-semibold text-foreground">Обоснование ИИ:</span> {direction.reasoning}
          </p>
        </CardContent>
      </Card>
      
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Параметры сделки</CardTitle>
          <CardDescription>Рекомендованные точки входа и выхода.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
            <InfoPill 
                icon={Crosshair}
                label="Диапазон входа"
                value={`${parameters.entryRange.lower} - ${parameters.entryRange.upper}`}
            />
            <InfoPill 
                icon={Shield}
                label="Stop Loss"
                value={parameters.stopLoss}
            />
            <InfoPill 
                icon={Target}
                label="Take Profit"
                value={parameters.takeProfit}
            />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Ключевые уровни</CardTitle>
          <CardDescription>Определенные ИИ уровни поддержки и сопротивления.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div>
                <h4 className="mb-2 flex items-center gap-2 text-sm font-medium text-green-400">
                    <ArrowDown className="h-4 w-4"/> Поддержка
                </h4>
                <div className="flex flex-wrap gap-2">
                    {keyLevels.supportLevels.map((level, i) => (
                        <Badge key={i} variant="outline" className="text-green-400 border-green-500/30">{level}</Badge>
                    ))}
                </div>
            </div>
            <Separator/>
             <div>
                <h4 className="mb-2 flex items-center gap-2 text-sm font-medium text-red-400">
                    <ArrowUp className="h-4 w-4"/> Сопротивление
                </h4>
                <div className="flex flex-wrap gap-2">
                    {keyLevels.resistanceLevels.map((level, i) => (
                        <Badge key={i} variant="outline" className="text-red-400 border-red-500/30">{level}</Badge>
                    ))}
                </div>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
