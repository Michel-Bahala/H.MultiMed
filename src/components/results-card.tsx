
'use client';

import { useState } from 'react';
import type { AnalyzeMedicalImageOutput } from '@/ai/flows/analyze-medical-image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { FileText, Stethoscope, ShieldAlert, Volume2, Loader2, Microscope, FlaskConical, Pill, Hospital } from 'lucide-react';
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
        <div className="grid gap-3">
             <h3 className="flex items-center gap-2 text-lg font-semibold">
                <Icon className="flex-shrink-0 w-5 h-5 text-primary" />
                <span>{title}</span>
            </h3>
            <div className="text-sm text-muted-foreground">{children}</div>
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

    return (
        <Card className="w-full animate-in fade-in-50">
            <CardHeader className="flex flex-row items-start justify-between">
                <div>
                    <CardTitle>Rapport d'Analyse</CardTitle>
                    <CardDescription>Patient: {result.nom || 'N/A'}, {result.age || 'N/A'} ans</CardDescription>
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
            <CardContent className="space-y-8">

                {audioUrl && (
                    <div className="p-2 -my-2">
                        <audio id="audio-player" controls autoPlay className="w-full">
                            <source src={audioUrl} type="audio/wav" />
                            Votre navigateur ne supporte pas l'élément audio.
                        </audio>
                    </div>
                )}
                
                 <div className="space-y-6">

                    <Section icon={Microscope} title="Observations sur l'image" hidden={!result.observations_image || result.observations_image.length === 0}>
                        <ul className="space-y-3">
                            {result.observations_image?.map((obs, index) => (
                               <li key={index} className="p-3 border rounded-md bg-background">
                                    <div className="flex items-center justify-between">
                                        <p className="font-medium">{obs.description}</p>
                                        <Badge variant={getConfidenceVariant(obs.niveau_confiance)} className="ml-2 shrink-0">
                                            {obs.niveau_confiance}
                                        </Badge>
                                    </div>
                                    <p className="text-xs text-muted-foreground">Localisation: {obs.localisation}</p>
                               </li>
                            ))}
                        </ul>
                    </Section>
                
                    <Section icon={Stethoscope} title="Corrélation symptômes & données">
                        <p>{result.correlation_symptomes_images}</p>
                    </Section>
                                    
                    <Section icon={FileText} title="Hypothèses médicales (Diagnostics différentiels)">
                        <ul className="pl-5 space-y-1 list-disc">
                            {result.hypotheses_medicales.map((rec, index) => (
                                <li key={index}>{rec}</li>
                            ))}
                        </ul>
                    </Section>

                    <Section icon={FlaskConical} title="Examens complémentaires suggérés">
                        <ul className="pl-5 space-y-1 list-disc">
                            {result.examens_complementaires.map((rec, index) => (
                                <li key={index}>{rec}</li>
                            ))}
                        </ul>
                    </Section>

                    <Section icon={Pill} title="Options thérapeutiques possibles">
                         <ul className="pl-5 space-y-1 list-disc">
                            {result.options_therapeutiques.map((rec, index) => (
                                <li key={index}>{rec}</li>
                            ))}
                        </ul>
                    </Section>

                    <Section icon={ShieldAlert} title="Contre-indications connues" hidden={!result.medicaments_contraindiques || result.medicaments_contraindiques.length === 0}>
                        <ul className="pl-5 space-y-1 list-disc text-destructive">
                            {result.medicaments_contraindiques?.map((rec, index) => (
                                <li key={index}>{rec}</li>
                            ))}
                        </ul>
                    </Section>

                    <div className="pt-6 border-t">
                        <Section icon={Hospital} title="Action rapide">
                           <Button onClick={handleFindHospital}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 mr-2"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                                Trouver l'hôpital le plus proche
                            </Button>
                        </Section>
                    </div>

                </div>

                <Alert variant="destructive" className="mt-8">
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
