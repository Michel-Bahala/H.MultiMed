import { config } from 'dotenv';
config();

import '@/ai/flows/analyze-medical-image.ts';
import '@/ai/flows/find-reference-image.ts';
import '@/ai/flows/text-to-speech.ts';
