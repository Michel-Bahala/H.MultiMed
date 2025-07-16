
'use server';

import { analyzeMedicalImage, type AnalyzeMedicalImageInput, type AnalyzeMedicalImageOutput } from '@/ai/flows/analyze-medical-image';
import { textToSpeech, type TextToSpeechOutput } from '@/ai/flows/text-to-speech';
import {z} from 'zod';

const cleanData = (data: any) => {
    const cleaned: any = {};
    for (const key in data) {
        if (data[key] !== '' && data[key] !== null && data[key] !== undefined && !(typeof data[key] === 'number' && isNaN(data[key]))) {
            cleaned[key] = data[key];
        }
    }
    return cleaned;
}

const AnalyzeMedicalImageInputSchema = z.object({
  photoDataUri: z.string(),
  age: z.number().optional(),
  sex: z.string().optional(),
  weight: z.number().optional(),
  height: z.number().optional(),
  bmi: z.number().optional(),
  bloodPressure: z.string().optional(),
  bloodSugar: z.number().optional(),
  symptoms: z.string().optional(),
  familyHistory: z.string().optional(),
  physicalActivity: z.string().optional(),
});


export async function getAnalysis(data: AnalyzeMedicalImageInput): Promise<AnalyzeMedicalImageOutput> {
  try {
    const validatedData = AnalyzeMedicalImageInputSchema.parse(cleanData(data));
    const result = await analyzeMedicalImage(validatedData);
    return result;
  } catch (error) {
    if (error instanceof z.ZodError) {
        console.error('Validation error:', error.errors);
        throw new Error('Invalid input data.');
    }
    console.error('Error analyzing image:', error);
    throw new Error('Failed to analyze medical image.');
  }
}

export async function getTextToSpeech(text: string): Promise<TextToSpeechOutput> {
    try {
        const result = await textToSpeech(text);
        return result;
    } catch (error) {
        console.error('Error generating audio:', error);
        throw new Error('Failed to generate audio.');
    }
}
