
'use server';

import { analyzeMedicalImage, type AnalyzeMedicalImageInput, type AnalyzeMedicalImageOutput } from '@/ai/flows/analyze-medical-image';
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
