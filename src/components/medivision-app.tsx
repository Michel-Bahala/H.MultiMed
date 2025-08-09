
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

import { UploadCloud, Loader2, FileHeart, RefreshCcw, Hospital } from 'lucide-react';
import { ResultsCard } from '@/components/results-card';

const FormSchema = z.object({
  photo: z.custom<File>(val => val instanceof File, 'Veuillez télécharger une image.').optional(),
  nom: z.string().optional(),
  age: z.coerce.number().positive().optional().or(z.literal('')),
  sex: z.string().optional(),
  langue: z.string().optional(),
  symptoms: z.string().optional(),
  familyHistory: z.string().optional(),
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
            nom: '',
            age: '',
            sex: '',
            langue: 'fr',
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

    const handleNewAnalysis = () => {
        setAnalysisResult(null);
        setIsLoading(false);
        setImagePreview(null);
        form.reset();
    };

    const handleFindHospital = () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    const mapsUrl = `https://www.google.com/maps/search/hospital/@${latitude},${longitude},15z`;
                    window.open(mapsUrl, '_blank');
                },
                (error) => {
                    console.error("Error getting location: ", error);
                    toast({
                        title: "Erreur de géolocalisation",
                        description: "Impossible d'obtenir votre position. Veuillez autoriser l'accès à votre localisation.",
                        variant: "destructive",
                    });
                }
            );
        } else {
            toast({
                title: "Géolocalisation non supportée",
                description: "Votre navigateur ne supporte pas la géolocalisation.",
                variant: "destructive",
            });
        }
    };
    
    async function onSubmit(data: FormValues) {
        if (!data.photo && !data.symptoms) {
            toast({
                title: "Informations manquantes",
                description: "Veuillez télécharger une image ou décrire les symptômes.",
                variant: "destructive",
            });
            return;
        }

        setIsLoading(true);
        setAnalysisResult(null);
        
        try {
            const photoDataUri = data.photo ? await fileToDataUri(data.photo) : undefined;
            
            const analysisInput: AnalyzeMedicalImageInput = {
                photoDataUri,
                nom: data.nom,
                age: data.age ? Number(data.age) : undefined,
                sex: data.sex,
                langue: data.langue,
                symptoms: data.symptoms,
                familyHistory: data.familyHistory,
                audio_output: true,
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

    const showForm = !isLoading && !analysisResult;

    return (
        <div className="w-full max-w-4xl mx-auto">
            {showForm ? (
                 <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle>Nouvelle Analyse</CardTitle>
                                <CardDescription>Téléchargez une image médicale ou remplissez les informations cliniques.</CardDescription>
                            </div>
                            <Button onClick={handleFindHospital} variant="outline">
                                <Hospital className="w-4 h-4 mr-2" />
                                Trouver un hôpital
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                                <FormField
                                    control={form.control}
                                    name="photo"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Image Médicale (Optionnel)</FormLabel>
                                            <FormControl>
                                                <div
                                                    className="flex flex-col items-center justify-center w-full p-6 border-2 border-dashed rounded-lg cursor-pointer bg-background hover:bg-muted"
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

                                <h3 className="pt-4 text-lg font-semibold border-t">Données Cliniques</h3>
                                
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <FormField control={form.control} name="nom" render={({ field }) => (
                                        <FormItem><FormLabel>Nom</FormLabel><FormControl><Input placeholder="Jean Dupont" {...field} /></FormControl><FormMessage /></FormItem>
                                    )} />
                                    <FormField control={form.control} name="age" render={({ field }) => (
                                        <FormItem><FormLabel>Âge</FormLabel><FormControl><Input type="number" placeholder="46" {...field} /></FormControl><FormMessage /></FormItem>
                                    )} />
                                    <FormField control={form.control} name="sex" render={({ field }) => (
                                        <FormItem><FormLabel>Sexe</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Sélectionner le sexe" /></SelectTrigger></FormControl><SelectContent><SelectItem value="Homme">Homme</SelectItem><SelectItem value="Femme">Femme</SelectItem><SelectItem value="Autre">Autre</SelectItem></SelectContent></Select><FormMessage /></FormItem>
                                    )} />
                                    <FormField control={form.control} name="langue" render={({ field }) => (
                                        <FormItem><FormLabel>Langue</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Sélectionner la langue" /></SelectTrigger></FormControl><SelectContent><SelectItem value="fr">Français</SelectItem><SelectItem value="en">English</SelectItem><SelectItem value="es">Español</SelectItem><SelectItem value="pt">Português</SelectItem><SelectItem value="ar">العربية</SelectItem><SelectItem value="zh">中文</SelectItem></SelectContent></Select><FormMessage /></FormItem>
                                    )} />
                                </div>

                                <FormField control={form.control} name="symptoms" render={({ field }) => (
                                    <FormItem><FormLabel>Symptômes rapportés</FormLabel><FormControl><Textarea placeholder="ex: soif excessive, vision floue" {...field} /></FormControl><FormMessage /></FormItem>
                                )} />
                                <FormField control={form.control} name="familyHistory" render={({ field }) => (
                                    <FormItem><FormLabel>Antécédents familiaux (Optionnel)</FormLabel><FormControl><Textarea placeholder="ex: diabète de type 2" {...field} /></FormControl><FormMessage /></FormItem>
                                )} />

                                <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
                                    {isLoading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Analyse en cours...</> : "Lancer l'analyse"}
                                </Button>
                            </form>
                        </Form>
                    </CardContent>
                </Card>
            ) : isLoading ? (
                <div className="flex flex-col items-center gap-4 text-center">
                    <Loader2 className="w-16 h-16 animate-spin text-primary" />
                    <h3 className="text-2xl font-semibold">Analyse en cours...</h3>
                    <p className="text-muted-foreground">Veuillez patienter pendant que notre IA analyse vos informations.</p>
                </div>
            ) : analysisResult ? (
                <div className="w-full">
                    <div className="flex justify-end mb-6">
                        <Button onClick={handleNewAnalysis} variant="outline">
                            <RefreshCcw className="w-4 h-4 mr-2" />
                            Nouvelle Analyse
                        </Button>
                    </div>
                    <ResultsCard result={analysisResult} />
                </div>
            ) : null}
        </div>
    );
}

    