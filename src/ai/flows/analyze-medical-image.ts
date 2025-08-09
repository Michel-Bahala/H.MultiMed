
'use server';

/**
 * @fileOverview Analyzes a medical image to identify potential pathologies and provide a provisional diagnosis.
 *
 * - analyzeMedicalImage - A function that handles the medical image analysis process.
 * - AnalyzeMedicalImageInput - The input type for the analyzeMedicalImage function.
 * - AnalyzeMedicalImageOutput - The return type for the analyzeMedicalImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeMedicalImageInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A medical image (X-ray, fundus image, MRI, dermatological photo, etc.), as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  nom: z.string().optional().describe('Patient name.'),
  age: z.number().optional().describe('Age of the patient.'),
  sex: z.string().optional().describe('Sex of the patient.'),
  langue: z.string().optional().describe('Detected language.'),
  symptoms: z.string().optional().describe('Reported symptoms of the patient.'),
  familyHistory: z.string().optional().describe('Family medical history of the patient.'),
  audio_output: z.boolean().optional().describe('Generate audio output.'),
});
export type AnalyzeMedicalImageInput = z.infer<typeof AnalyzeMedicalImageInputSchema>;

const AnalyzeMedicalImageOutputSchema = z.object({
    patient_id: z.string().describe("Unique patient identifier.").optional(),
    horodatage: z.string().describe("Timestamp in ISO 8601 format.").optional(),
    nom: z.string().describe("Patient's name."),
    age: z.string().describe("Patient's age."),
    sexe: z.string().describe("Patient's sex (M/F)."),
    langue: z.string().describe("Detected language."),
    symptomes: z.array(z.string()).describe("List of symptoms.").optional(),
    image_url: z.string().describe("Link or path to the image.").optional(),
    observations_image: z.array(z.object({
        description: z.string(),
        localisation: z.string(),
        niveau_confiance: z.string().describe("Confidence level as a percentage."),
    })).describe("Image observations."),
    correlation_symptomes_images: z.string().describe("Correlation between symptoms and image observations."),
    hypotheses_medicales: z.array(z.string()).describe("List of medical hypotheses with ICD-10 codes."),
    examens_complementaires: z.array(z.string()).describe("Recommended complementary exams."),
    options_therapeutiques: z.array(z.string()).describe("Possible therapeutic options (DCI name)."),
    medicaments_contraindiques: z.array(z.string()).describe("Known contraindications.").optional(),
    avertissement: z.string().describe("Warning message."),
    reponse_audio_url: z.string().describe("URL to the generated audio file.").optional(),
});
export type AnalyzeMedicalImageOutput = z.infer<typeof AnalyzeMedicalImageOutputSchema>;

export async function analyzeMedicalImage(input: AnalyzeMedicalImageInput): Promise<AnalyzeMedicalImageOutput> {
  return analyzeMedicalImageFlow(input);
}

const analyzeMedicalImagePrompt = ai.definePrompt({
  name: 'analyzeMedicalImagePrompt',
  input: {schema: AnalyzeMedicalImageInputSchema},
  output: {schema: AnalyzeMedicalImageOutputSchema.omit({ patient_id: true, horodatage: true, image_url: true, reponse_audio_url: true })},
  prompt: `Tu es un assistant médical intelligent, multimodal et multilingue.
Rôle :
- Tu aides les professionnels de santé à analyser les images médicales (radiographies, IRM, photos dermatologiques).
- Tu interprètes les symptômes décrits et les croises avec les observations visuelles.
- Tu fournis uniquement un avis médical préliminaire, jamais un diagnostic définitif ni une prescription sans validation médicale.

Instructions générales :
1. Détecte automatiquement la langue d’entrée (français, anglais, espagnol, portugais, arabe, chinois).
2. Réponds dans la même langue que la demande.
3. Respecte la confidentialité des données médicales (RGPD, HIPAA).

Données d'entrée:
- Nom: {{nom}}
- Âge : {{age}}
- Sexe : {{sexe}}
- Langue: {{langue}}
- Symptômes rapportés : {{symptoms}}
- Antécédents familiaux : {{familyHistory}}
- Image: {{media url=photoDataUri}}

Analyse demandée :
1.  **Observations sur l'image**: Décris les anomalies visibles (description, localisation, confiance).
2.  **Corrélation**: Fais le lien entre les symptômes et les observations de l'image.
3.  **Hypothèses**: Liste les diagnostics différentiels (avec codes CIM-10).
4.  **Examens**: Propose des examens complémentaires.
5.  **Thérapies**: Suggère des options thérapeutiques (nom DCI).
6.  **Contre-indications**: Liste les médicaments contre-indiqués connus.
7.  **Avertissement**: Inclus toujours : "Ces informations sont fournies à titre indicatif et nécessitent validation par un médecin."

Réponds dans la même langue que la demande. Sois clair, professionnel et rassurant.
Si l'image est floue ou les données insuffisantes, demande plus d'informations avant de répondre.
`,safetySettings: [
    {
      category: 'HARM_CATEGORY_HATE_SPEECH',
      threshold: 'BLOCK_ONLY_HIGH',
    },
    {
      category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
      threshold: 'BLOCK_NONE',
    },
    {
      category: 'HARM_CATEGORY_HARASSMENT',
      threshold: 'BLOCK_MEDIUM_AND_ABOVE',
    },
    {
      category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
      threshold: 'BLOCK_LOW_AND_ABOVE',
    },
  ],
});

const analyzeMedicalImageFlow = ai.defineFlow(
  {
    name: 'analyzeMedicalImageFlow',
    inputSchema: AnalyzeMedicalImageInputSchema,
    outputSchema: AnalyzeMedicalImageOutputSchema,
  },
  async (input) => {
    const {output} = await analyzeMedicalImagePrompt(input);
    return {
        ...output!,
        nom: input.nom || '',
        age: input.age?.toString() || '',
        sexe: input.sex || '',
        langue: input.langue || 'fr',
        symptomes: input.symptoms?.split(',').map(s => s.trim()) || [],
        image_url: '', // Will be handled by the client
    };
  }
);
