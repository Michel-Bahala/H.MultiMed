
'use client';

import { useState } from 'react';
import type { AnalyzeMedicalImageOutput } from '@/ai/flows/analyze-medical-image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { FileText, Stethoscope, ShieldAlert, Volume2, Loader2, Microscope, FlaskConical, Pill } from 'lucide-react';
import { getTextToSpeech } from '@/app/actions';
import { useToast } from "@/hooks/use-toast";


interface ResultsCardProps {
    result: AnalyzeMedicalImageOutput;
}

const getConfidenceVariant = (confidence: string): "default" | "secondary" | "destructive" => {
    const value = parseInt(confidence, 10);
    if (value >= 80) return "default";
    if (value >= 50) return "secondary";
    return "destructive";
};

const Section: React.FC<{ icon: React.ElementType, title: string, children: React.ReactNode, hidden?: boolean }> = ({ icon: Icon, title, children, hidden }) => {
    if (hidden) return null;
    return (
        <div className="flex items-start gap-4">
            <Icon className="flex-shrink-0 w-5 h-5 mt-1 text-primary" />
            <div className="flex-1">
                <h3 className="font-semibold text-md">{title}</h3>
                <div className="mt-1 text-sm text-muted-foreground">{children}</div>
            </div>
        </div>
    );
};

export function ResultsCard({ result }: ResultsCardProps) {
    const [audioUrl, setAudioUrl] = useState<string | null>(result.reponse_audio_url || null);
    const [isAudioLoading, setIsAudioLoading] = useState(false);
    const { toast } = useToast();

    const handleReadAloud = async () => {
        if(audioUrl) {
            const audio = document.getElementById('audio-player') as HTMLAudioElement;
            if (audio) {
                audio.play();
            }
            return;
        }

        setIsAudioLoading(true);
        setAudioUrl(null);
        try {
            let textToRead = `
                Corrélation avec les symptômes: ${result.correlation_symptomes_images}.
                Hypothèses médicales: ${result.hypotheses_medicales.join(', ')}.
                Examens complémentaires: ${result.examens_complementaires.join(', ')}.
                Options thérapeutiques: ${result.options_therapeutiques.join(', ')}.
            `;
            if (result.observations_image && result.observations_image.length > 0) {
                 textToRead = `Observations de l'image: ${result.observations_image.map(o => `${o.description} à ${o.localisation}`).join('. ')}. ` + textToRead;
            }

            const audioResult = await getTextToSpeech(textToRead);
            setAudioUrl(audioResult.media);
        } catch (error) {
            console.error(error);
            toast({
                title: "Erreur audio",
                description: "Impossible de générer la lecture audio. Veuillez réessayer.",
                variant: "destructive",
            });
        } finally {
            setIsAudioLoading(false);
        }
    };

    return (
        <Card className="w-full max-w-2xl mx-auto animate-in fade-in-50">
            <CardHeader className="flex flex-row items-start justify-between">
                <div>
                    <CardTitle className="font-headline">Résultats de l'Analyse</CardTitle>
                    <CardDescription>Analyse pour: {result.nom || 'N/A'}, {result.age || 'N/A'} ans</CardDescription>
                </div>
                 <Button onClick={handleReadAloud} disabled={isAudioLoading} size="sm" variant="outline">
                    {isAudioLoading ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                        <Volume2 className="w-4 h-4 mr-2" />
                    )}
                    Lire à haute voix
                </Button>
            </CardHeader>
            <CardContent className="space-y-6">

                {audioUrl && (
                    <div className="p-2 -my-2">
                        <audio id="audio-player" controls autoPlay className="w-full">
                            <source src={audioUrl} type="audio/wav" />
                            Votre navigateur ne supporte pas l'élément audio.
                        </audio>
                    </div>
                )}

                <Section icon={Microscope} title="Observations sur l'image" hidden={!result.observations_image || result.observations_image.length === 0}>
                    <ul className="space-y-2">
                        {result.observations_image?.map((obs, index) => (
                           <li key={index} className="p-3 rounded-md bg-muted/50">
                                <p className="font-semibold">{obs.description}</p>
                                <p className="text-xs">Localisation: {obs.localisation}</p>
                                <Badge variant={getConfidenceVariant(obs.niveau_confiance)} className="mt-1">
                                    Confiance: {obs.niveau_confiance}
                                </Badge>
                           </li>
                        ))}
                    </ul>
                </Section>
                
                {(result.observations_image && result.observations_image.length > 0) && <Separator />}


                <Section icon={Stethoscope} title="Corrélation symptômes & données">
                    <p>{result.correlation_symptomes_images}</p>
                </Section>
                
                <Separator />
                
                <Section icon={FileText} title="Hypothèses médicales (Diagnostics différentiels)">
                    <ul className="pl-5 space-y-2 list-disc">
                        {result.hypotheses_medicales.map((rec, index) => (
                            <li key={index}>{rec}</li>
                        ))}
                    </ul>
                </Section>

                <Section icon={FlaskConical} title="Examens complémentaires suggérés">
                    <ul className="pl-5 space-y-2 list-disc">
                        {result.examens_complementaires.map((rec, index) => (
                            <li key={index}>{rec}</li>
                        ))}
                    </ul>
                </Section>

                <Section icon={Pill} title="Options thérapeutiques possibles">
                     <ul className="pl-5 space-y-2 list-disc">
                        {result.options_therapeutiques.map((rec, index) => (
                            <li key={index}>{rec}</li>
                        ))}
                    </ul>
                </Section>

                <Section icon={ShieldAlert} title="Contre-indications connues" hidden={!result.medicaments_contraindiques || result.medicaments_contraindiques.length === 0}>
                    <ul className="pl-5 space-y-2 list-disc text-destructive">
                        {result.medicaments_contraindiques?.map((rec, index) => (
                            <li key={index}>{rec}</li>
                        ))}
                    </ul>
                </Section>
                
                <Alert variant="destructive" className="mt-6">
                    <ShieldAlert className="w-4 h-4" />
                    <AlertTitle>Avertissement</AlertTitle>
                    <AlertDescription>
                        {result.avertissement}
                    </AlertDescription>
                </Alert>
            </CardContent>
        </Card>
    );
}
