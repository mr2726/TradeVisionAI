'use client';

import { useState } from 'react';
import { Logo } from '@/components/icons';
import { TradeAnalysisForm, type FormData } from '@/components/trade-analysis-form';
import { TradeRecommendation } from '@/components/trade-recommendation';
import { getTradeAnalysis, type AnalysisResult } from '@/lib/actions';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal, Bot } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import Image from 'next/image';

export default function Home() {
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFormSubmit = async (data: FormData) => {
    setIsLoading(true);
    setError(null);
    setAnalysis(null);
    try {
      const result = await getTradeAnalysis(data);
      setAnalysis(result);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-dvh w-full flex-col">
      <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
        <div className="container mx-auto flex h-14 items-center px-4 md:px-6">
          <div className="flex items-center gap-2 font-semibold">
            <Logo className="h-6 w-6 text-primary" />
            <span className="text-lg">TradeVisionAI</span>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <section className="container mx-auto px-4 py-8 md:px-6 md:py-12 lg:py-16">
          <div className="mx-auto grid max-w-4xl gap-8 lg:gap-12">
            <div className="space-y-4 text-center">
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl font-headline">
                AI-Powered Futures Chart Analysis
              </h1>
              <p className="text-muted-foreground md:text-xl">
                Upload a chart screenshot, specify the timeframe and leverage to get trading recommendations from our AI.
              </p>
            </div>
            
            {!analysis && <TradeAnalysisForm onSubmit={handleFormSubmit} isLoading={isLoading} />}
            
            <div className="mt-4 min-h-[300px]">
              {isLoading && (
                <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-border bg-card/50 p-8 text-center animate-in fade-in-50">
                  <Bot className="h-12 w-12 animate-bounce text-primary" />
                  <p className="font-medium text-muted-foreground">AI is analyzing and annotating your chart...</p>
                  <p className="text-sm text-muted-foreground/80">This may take up to 45 seconds.</p>
                </div>
              )}
              {error && (
                <Alert variant="destructive" className="animate-in fade-in-50">
                  <Terminal className="h-4 w-4" />
                  <AlertTitle>Analysis Error</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              {analysis && (
                <div className="space-y-8 animate-in fade-in-50">
                    <Card>
                        <CardHeader>
                            <CardTitle>Annotated Chart</CardTitle>
                            <CardDescription>The AI has drawn the analysis directly on your chart.</CardDescription>
                        </CardHeader>
                        <CardContent>
                             <div className="relative aspect-video w-full">
                                <Image 
                                    src={analysis.annotatedChartDataUri} 
                                    alt="Annotated chart" 
                                    layout="fill" 
                                    objectFit="contain" 
                                    className="rounded-md border"
                                />
                            </div>
                        </CardContent>
                    </Card>
                    <TradeRecommendation data={analysis} />
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
      <footer className="border-t">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-muted-foreground md:px-6">
          © {new Date().getFullYear()} TradeVisionAI. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
