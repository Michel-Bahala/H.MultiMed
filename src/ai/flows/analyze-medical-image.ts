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
import wav from 'wav';

const AnalyzeMedicalImageInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A medical image (X-ray, fundus image, MRI, dermatological photo, etc.), as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  age: z.number().optional().describe('Age of the patient.'),
  sex: z.string().optional().describe('Sex of the patient.'),
  weight: z.number().optional().describe('Weight of the patient in kg.'),
  height: z.number().optional().describe('Height of the patient in cm.'),
  bmi: z.number().optional().describe('BMI of the patient.'),
  bloodPressure: z.string().optional().describe('Blood pressure of the patient.'),
  bloodSugar: z.number().optional().describe('Blood sugar level of the patient in mg/dL.'),
  symptoms: z.string().optional().describe('Reported symptoms of the patient.'),
  familyHistory: z.string().optional().describe('Family medical history of the patient.'),
  physicalActivity: z.string().optional().describe('Physical activity level of the patient.'),
});
export type AnalyzeMedicalImageInput = z.infer<typeof AnalyzeMedicalImageInputSchema>;

const AnalyzeMedicalImageOutputSchema = z.object({
  analyse_image: z.string().describe('Description of what is seen on the image.'),
  diagnostic_provisoire: z.string().describe('Suspected disease or absence of pathology.'),
  niveau_confiance: z.enum(['Élevé', 'Moyen', 'Faible']).describe('Confidence level of the diagnosis.'),
  recommandations: z.array(z.string()).describe('Medical recommendations.'),
  urgence: z.enum(['Urgent', 'À surveiller', 'Non critique']).describe('Urgency level of the case.'),
  image_reference_fiable: z.string().describe('URL to a reliable medical reference image (if original image is unusable).'),
  message_de_securite: z.string().describe('Safety disclaimer message.'),
});
export type AnalyzeMedicalImageOutput = z.infer<typeof AnalyzeMedicalImageOutputSchema>;

export async function analyzeMedicalImage(input: AnalyzeMedicalImageInput): Promise<AnalyzeMedicalImageOutput> {
  return analyzeMedicalImageFlow(input);
}

const analyzeMedicalImagePrompt = ai.definePrompt({
  name: 'analyzeMedicalImagePrompt',
  input: {schema: AnalyzeMedicalImageInputSchema},
  output: {schema: AnalyzeMedicalImageOutputSchema},
  prompt: `Tu es un assistant médical intelligent spécialisé en vision par ordinateur, diagnostic clinique et recherche médicale.\nTu travailles uniquement avec des sources médicales fiables, validées et professionnelles.\n
### 🎯 OBJECTIF\nAnalyser une image médicale (radiographie, fond d’œil, IRM, photo dermatologique, etc.) fournie par un utilisateur, parfois floue ou prise sur Internet. Ton rôle est :\n
1. **Analyser visuellement l’image** avec précision médicale.\n2. **Identifier toute pathologie visible** (si possible).\n3. Fournir un **diagnostic provisoire clair** avec un **niveau de confiance** (faible, moyen, élevé).\n4. Proposer **3 à 5 recommandations médicales concrètes**.\n5. Évaluer le **niveau d'urgence** (Urgent, À surveiller, Non critique).\n6. **Rechercher une image de référence médicale fiable**, si l’image d’origine est floue ou inutilisable.\n7. Toujours **rejeter les images non médicales ou douteuses** (fake news, réseaux sociaux, etc.).\n
---\n
### 📷 IMAGE À ANALYSER :\n{{media url=photoDataUri}}

---\n
### 📊 DONNÉES CLINIQUES (si disponibles) :\n- Âge : {{age}}\n- Sexe : {{sex}}\n- Poids : {{weight}} kg\n- Taille : {{height}} cm\n- IMC : {{bmi}}\n- Tension artérielle : {{bloodPressure}}\n- Glycémie : {{bloodSugar}} mg/dL\n- Symptômes rapportés : {{symptoms}}\n- Antécédents familiaux : {{familyHistory}}\n- Activité physique : {{physicalActivity}}\n

---\n
### 🔐 RÈGLES IMPORTANTES :\n- **Si l’image n’est pas exploitable**, indique-le clairement.\n- Propose une **image de remplacement fiable** issue uniquement de sources médicales comme :\n  - radiopaedia.org\n  - medpix.nlm.nih.gov\n  - pubmed.ncbi.nlm.nih.gov\n- **Refuse** toute image ou information provenant de sites non médicaux, réseaux sociaux, blogs, ou forums publics.\n- Ne donne **jamais un diagnostic définitif**.\n- **Rappelle toujours** qu’un médecin doit confirmer toute hypothèse.

---\n
### 🧾 FORMAT DE RÉPONSE ATTENDU :\n
{
  "analyse_image": "Ce que tu vois sur l’image",
  "diagnostic_provisoire": "Maladie suspectée ou absence de pathologie",
  "niveau_confiance": "Élevé / Moyen / Faible",
  "recommandations": [
    "1er conseil médical",
    "2e conseil médical",
    "3e conseil médical"
  ],
  "urgence": "Urgent / À surveiller / Non critique",
  "image_reference_fiable": "URL vers une image médicale de source fiable (si image d’origine inutilisable)",
  "message_de_securite": "Ce diagnostic est provisoire. Veuillez consulter un professionnel de santé."
}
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
  async input => {
    const {output} = await analyzeMedicalImagePrompt(input);
    return output!;
  }
);
