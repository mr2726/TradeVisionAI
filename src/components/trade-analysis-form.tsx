'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useState } from 'react';
import Image from 'next/image';
import { UploadCloud, Loader2 } from 'lucide-react';

const formSchema = z.object({
  timeframe: z.string({ required_error: 'Пожалуйста, выберите таймфрейм.' }),
  leverage: z.string().min(1, 'Пожалуйста, укажите плечо.'),
  photoDataUri: z.string().optional(),
});

export type FormData = z.infer<typeof formSchema>;

interface TradeAnalysisFormProps {
  onSubmit: (data: FormData) => void;
  isLoading: boolean;
}

export function TradeAnalysisForm({ onSubmit, isLoading }: TradeAnalysisFormProps) {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      leverage: '10x',
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUri = reader.result as string;
        setImagePreview(dataUri);
        form.setValue('photoDataUri', dataUri);
      };
      reader.readAsDataURL(file);
    } else {
      setImagePreview(null);
      setFileName('');
      form.setValue('photoDataUri', undefined);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Параметры анализа</CardTitle>
        <CardDescription>Загрузите скриншот вашего графика и заполните поля ниже.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="space-y-4">
              <FormItem>
                <FormLabel>Скриншот графика</FormLabel>
                <FormControl>
                  <div className="relative flex justify-center w-full h-48 px-6 pt-5 pb-6 border-2 border-dashed rounded-md border-border">
                    <div className="space-y-1 text-center">
                      {imagePreview ? (
                        <>
                           <Image src={imagePreview} alt="Chart preview" layout="fill" objectFit="contain" className="rounded-md" />
                           <p className="absolute bottom-2 left-1/2 -translate-x-1/2 text-xs bg-background/80 px-2 py-1 rounded-full">{fileName}</p>
                        </>
                      ) : (
                        <>
                          <UploadCloud className="w-12 h-12 mx-auto text-muted-foreground" />
                          <p className="text-sm text-muted-foreground">
                            <span className="font-semibold text-primary">Нажмите, чтобы загрузить</span> или перетащите файл
                          </p>
                          <p className="text-xs text-muted-foreground">PNG, JPG, GIF до 10MB</p>
                        </>
                      )}
                    </div>
                    <Input
                        id="file-upload"
                        type="file"
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        accept="image/*"
                        onChange={handleFileChange}
                        disabled={isLoading}
                    />
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="timeframe"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Таймфрейм</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isLoading}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Выберите таймфрейм" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="1-минутный">1-минутный</SelectItem>
                          <SelectItem value="5-минутный">5-минутный</SelectItem>
                          <SelectItem value="15-минутный">15-минутный</SelectItem>
                          <SelectItem value="1-часовой">1-часовой</SelectItem>
                          <SelectItem value="4-часовой">4-часовой</SelectItem>
                          <SelectItem value="1-дневной">1-дневной</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="leverage"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Кредитное плечо</FormLabel>
                      <FormControl>
                        <Input placeholder="например, 10x" {...field} disabled={isLoading} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Анализ...
                </>
              ) : (
                'Анализировать'
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
