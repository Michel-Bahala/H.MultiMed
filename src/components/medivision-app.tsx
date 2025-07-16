
'use client';

import { useState, useRef, type ChangeEvent } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Image from 'next/image';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from "@/hooks/use-toast";

import type { AnalyzeMedicalImageInput, AnalyzeMedicalImageOutput } from '@/ai/flows/analyze-medical-image';
import { getAnalysis } from '@/app/actions';

import { UploadCloud, Loader2, FileHeart } from 'lucide-react';
import { ResultsCard } from '@/components/results-card';

const FormSchema = z.object({
  photo: z.custom<File>(val => val instanceof File, 'Veuillez télécharger une image.'),
  age: z.coerce.number().positive().optional().or(z.literal('')),
  sex: z.string().optional(),
  weight: z.coerce.number().positive().optional().or(z.literal('')),
  height: z.coerce.number().positive().optional().or(z.literal('')),
  bmi: z.coerce.number().positive().optional().or(z.literal('')),
  bloodPressure: z.string().optional(),
  bloodSugar: z.coerce.number().positive().optional().or(z.literal('')),
  symptoms: z.string().optional(),
  familyHistory: z.string().optional(),
  physicalActivity: z.string().optional(),
});

type FormValues = z.infer<typeof FormSchema>;

const fileToDataUri = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
};

export default function MediVisionApp() {
    const [analysisResult, setAnalysisResult] = useState<AnalyzeMedicalImageOutput | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const { toast } = useToast();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const form = useForm<FormValues>({
        resolver: zodResolver(FormSchema),
        defaultValues: {
            symptoms: '',
            familyHistory: '',
            age: '',
            sex: '',
            weight: '',
            height: '',
            bmi: '',
            bloodPressure: '',
            bloodSugar: '',
            physicalActivity: '',
        },
    });

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            form.setValue('photo', file, { shouldValidate: true });
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };
    
    async function onSubmit(data: FormValues) {
        setIsLoading(true);
        setAnalysisResult(null);
        
        try {
            const photoDataUri = await fileToDataUri(data.photo);
            
            const analysisInput: AnalyzeMedicalImageInput = {
                ...data,
                photoDataUri,
                age: data.age ? Number(data.age) : undefined,
                weight: data.weight ? Number(data.weight) : undefined,
                height: data.height ? Number(data.height) : undefined,
                bmi: data.bmi ? Number(data.bmi) : undefined,
                bloodSugar: data.bloodSugar ? Number(data.bloodSugar) : undefined,
            };
            
            const result = await getAnalysis(analysisInput);
            setAnalysisResult(result);
        } catch (error) {
            console.error(error);
            toast({
                title: "Erreur d'analyse",
                description: "Une erreur est survenue lors de l'analyse. Veuillez réessayer.",
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="container grid max-w-7xl gap-12 px-4 py-8 md:grid-cols-2">
            <Card className="self-start">
                <CardHeader>
                    <CardTitle className="font-headline">Soumettre une analyse</CardTitle>
                    <CardDescription>Téléchargez une image médicale et remplissez les informations cliniques.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                            <FormField
                                control={form.control}
                                name="photo"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Image Médicale</FormLabel>
                                        <FormControl>
                                            <div
                                                className="flex flex-col items-center justify-center w-full p-6 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted"
                                                onClick={() => fileInputRef.current?.click()}
                                            >
                                                <Input
                                                    type="file"
                                                    className="hidden"
                                                    ref={fileInputRef}
                                                    onChange={handleFileChange}
                                                    accept="image/png, image/jpeg, image/webp"
                                                />
                                                {imagePreview ? (
                                                    <Image src={imagePreview} alt="Aperçu de l'image" width={200} height={200} className="object-contain rounded-md" />
                                                ) : (
                                                    <div className="text-center">
                                                        <UploadCloud className="w-10 h-10 mx-auto text-muted-foreground" />
                                                        <p className="mt-2 text-sm text-muted-foreground">Cliquez ou glissez-déposez une image</p>
                                                    </div>
                                                )}
                                            </div>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <h3 className="pt-4 text-lg font-semibold border-t font-headline">Données Cliniques (Optionnel)</h3>
                            
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <FormField control={form.control} name="age" render={({ field }) => (
                                    <FormItem><FormLabel>Âge</FormLabel><FormControl><Input type="number" placeholder="46" {...field} /></FormControl><FormMessage /></FormItem>
                                )} />
                                <FormField control={form.control} name="sex" render={({ field }) => (
                                    <FormItem><FormLabel>Sexe</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Sélectionner le sexe" /></SelectTrigger></FormControl><SelectContent><SelectItem value="Homme">Homme</SelectItem><SelectItem value="Femme">Femme</SelectItem><SelectItem value="Autre">Autre</SelectItem></SelectContent></Select><FormMessage /></FormItem>
                                )} />
                                <FormField control={form.control} name="weight" render={({ field }) => (
                                    <FormItem><FormLabel>Poids (kg)</FormLabel><FormControl><Input type="number" placeholder="80" {...field} /></FormControl><FormMessage /></FormItem>
                                )} />
                                <FormField control={form.control} name="height" render={({ field }) => (
                                    <FormItem><FormLabel>Taille (cm)</FormLabel><FormControl><Input type="number" placeholder="175" {...field} /></FormControl><FormMessage /></FormItem>
                                )} />
                                <FormField control={form.control} name="bmi" render={({ field }) => (
                                    <FormItem><FormLabel>IMC</FormLabel><FormControl><Input type="number" placeholder="26.1" {...field} /></FormControl><FormMessage /></FormItem>
                                )} />
                                <FormField control={form.control} name="bloodPressure" render={({ field }) => (
                                    <FormItem><FormLabel>Tension artérielle</FormLabel><FormControl><Input placeholder="140/90" {...field} /></FormControl><FormMessage /></FormItem>
                                )} />
                                <FormField control={form.control} name="bloodSugar" render={({ field }) => (
                                    <FormItem><FormLabel>Glycémie (mg/dL)</FormLabel><FormControl><Input type="number" placeholder="145" {...field} /></FormControl><FormMessage /></FormItem>
                                )} />
                                <FormField control={form.control} name="physicalActivity" render={({ field }) => (
                                    <FormItem><FormLabel>Activité physique</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Sélectionner le niveau" /></SelectTrigger></FormControl><SelectContent><SelectItem value="Faible">Faible</SelectItem><SelectItem value="Modérée">Modérée</SelectItem><SelectItem value="Élevée">Élevée</SelectItem></SelectContent></Select><FormMessage /></FormItem>
                                )} />
                            </div>

                            <FormField control={form.control} name="symptoms" render={({ field }) => (
                                <FormItem><FormLabel>Symptômes rapportés</FormLabel><FormControl><Textarea placeholder="ex: soif excessive, vision floue" {...field} /></FormControl><FormMessage /></FormItem>
                            )} />
                            <FormField control={form.control} name="familyHistory" render={({ field }) => (
                                <FormItem><FormLabel>Antécédents familiaux</FormLabel><FormControl><Textarea placeholder="ex: diabète de type 2" {...field} /></FormControl><FormMessage /></FormItem>
                            )} />

                            <Button type="submit" className="w-full" disabled={isLoading}>
                                {isLoading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Analyse en cours...</> : "Lancer l'analyse"}
                            </Button>
                        </form>
                    </Form>
                </CardContent>
            </Card>

            <div className="flex flex-col items-center justify-center p-4 rounded-lg bg-muted/50">
                {isLoading ? (
                    <div className="flex flex-col items-center gap-4 text-center">
                        <Loader2 className="w-16 h-16 animate-spin text-primary" />
                        <h3 className="text-xl font-semibold font-headline">Analyse en cours...</h3>
                        <p className="text-muted-foreground">Veuillez patienter pendant que notre IA analyse votre image.</p>
                    </div>
                ) : analysisResult ? (
                    <ResultsCard result={analysisResult} />
                ) : (
                    <div className="flex flex-col items-center gap-4 text-center">
                        <FileHeart className="w-24 h-24 text-primary" />
                        <h3 className="text-2xl font-semibold font-headline">Prêt pour votre analyse</h3>
                        <p className="max-w-md text-muted-foreground">Les résultats de votre analyse d'image médicale apparaîtront ici. Remplissez le formulaire pour commencer.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
