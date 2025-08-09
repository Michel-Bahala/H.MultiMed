
'use server';

import { analyzeMedicalImage, type AnalyzeMedicalImageInput, type AnalyzeMedicalImageOutput } from '@/ai/flows/analyze-medical-image';
import { textToSpeech, type TextToSpeechOutput } from '@/ai/flows/text-to-speech';
import { saveAnalysis, getAnalyses } from '@/services/patient-service';
import {z} from 'zod';

const cleanData = (data: any) => {
    const cleaned: any = {};
    for (const key in data) {
        if (data[key] !== '' && data[key] !== null && data[key] !== undefined && !(typeof data[key] === 'number' && isNaN(data[key])) && !(data[key] instanceof File && data[key].size === 0) ) {
            cleaned[key] = data[key];
        }
    }
    return cleaned;
}

const AnalyzeMedicalImageInputSchema = z.object({
  photoDataUri: z.string().optional(),
  nom: z.string().optional(),
  age: z.number().optional(),
  sex: z.string().optional(),
  langue: z.string().optional(),
  symptoms: z.string().optional(),
  familyHistory: z.string().optional(),
  audio_output: z.boolean().optional(),
});


export async function getAnalysis(data: AnalyzeMedicalImageInput): Promise<AnalyzeMedicalImageOutput> {
  try {
    const validatedData = AnalyzeMedicalImageInputSchema.parse(cleanData(data));
    const result = await analyzeMedicalImage(validatedData);

    const { patient_id, horodatage } = await saveAnalysis(result);
    result.patient_id = patient_id;
    result.horodatage = horodatage;

    if (validatedData.audio_output && !result.reponse_audio_url) {
        let textToRead = `
            Corrélation avec les symptômes: ${result.correlation_symptomes_images}.
            Hypothèses médicales: ${result.hypotheses_medicales.join(', ')}.
            Examens complémentaires: ${result.examens_complementaires.join(', ')}.
            Options thérapeutiques: ${result.options_therapeutiques.join(', ')}.
        `;
        if (result.observations_image && result.observations_image.length > 0) {
            textToRead = `Observations de l'image: ${result.observations_image.map(o => `${o.description} à ${o.localisation}`).join('. ')}. ` + textToRead;
        }

        const audioResult = await textToSpeech(textToRead);
        result.reponse_audio_url = audioResult.media;
    }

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


export async function getPatientHistory() {
    try {
        const history = await getAnalyses();
        return history;
    } catch (error) {
        console.error('Error fetching patient history:', error);
        throw new Error('Failed to fetch patient history.');
    }
}
