'use server';

/**
 * @fileOverview An AI agent that finds a reliable medical reference image if the original image is unclear or unusable.
 *
 * - findReferenceImage - A function that handles the reference image search process.
 * - FindReferenceImageInput - The input type for the findReferenceImage function.
 * - FindReferenceImageOutput - The return type for the findReferenceImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FindReferenceImageInputSchema = z.object({
  query: z.string().describe('The query to use to search for a reference image.'),
});
export type FindReferenceImageInput = z.infer<typeof FindReferenceImageInputSchema>;

const FindReferenceImageOutputSchema = z.object({
  referenceImageUrl: z.string().describe('URL to a reliable medical reference image.'),
});
export type FindReferenceImageOutput = z.infer<typeof FindReferenceImageOutputSchema>;

export async function findReferenceImage(input: FindReferenceImageInput): Promise<FindReferenceImageOutput> {
  return findReferenceImageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'findReferenceImagePrompt',
  input: {schema: FindReferenceImageInputSchema},
  output: {schema: FindReferenceImageOutputSchema},
  prompt: `You are a medical image search assistant. Given a query, you will search for a reliable medical reference image from trusted sources such as radiopaedia.org, medpix.nlm.nih.gov, and pubmed.ncbi.nlm.nih.gov.

  Query: {{{query}}}

  Ensure the image is relevant and from a trusted medical source.`,
});

const findReferenceImageFlow = ai.defineFlow(
  {
    name: 'findReferenceImageFlow',
    inputSchema: FindReferenceImageInputSchema,
    outputSchema: FindReferenceImageOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
