
'use client';

import { useState } from 'react';
import type { AnalyzeMedicalImageOutput } from '@/ai/flows/analyze-medical-image';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { FileText, Lightbulb, HeartPulse, ShieldAlert, Image as ImageIcon, Volume2, Loader2 } from 'lucide-react';
import { getTextToSpeech } from '@/app/actions';
import { useToast } from "@/hooks/use-toast";


interface ResultsCardProps {
    result: AnalyzeMedicalImageOutput;
}

const getBadgeVariant = (level: string): "default" | "secondary" | "destructive" => {
    const lowerLevel = level.toLowerCase();
    if (lowerLevel.includes('élevé') || lowerLevel.includes('urgent') || lowerLevel.includes('non critique')) {
        return lowerLevel.includes('non critique') ? 'default' : 'destructive';
    }
    if (lowerLevel.includes('moyen') || lowerLevel.includes('à surveiller')) {
        return 'secondary';
    }
    return 'default';
};

const Section: React.FC<{ icon: React.ElementType, title: string, children: React.ReactNode }> = ({ icon: Icon, title, children }) => (
    <div className="flex items-start gap-4">
        <Icon className="flex-shrink-0 w-5 h-5 mt-1 text-primary" />
        <div className="flex-1">
            <h3 className="font-semibold text-md">{title}</h3>
            <div className="mt-1 text-sm text-muted-foreground">{children}</div>
        </div>
    </div>
);

export function ResultsCard({ result }: ResultsCardProps) {
    const [audioUrl, setAudioUrl] = useState<string | null>(null);
    const [isAudioLoading, setIsAudioLoading] = useState(false);
    const { toast } = useToast();

    const handleReadAloud = async () => {
        setIsAudioLoading(true);
        setAudioUrl(null);
        try {
            const textToRead = `
                Analyse de l'image: ${result.analyse_image}.
                Diagnostic provisoire: ${result.diagnostic_provisoire}.
                Niveau de confiance: ${result.niveau_confiance}.
                Niveau d'urgence: ${result.urgence}.
                Recommandations: ${result.recommandations.join(', ')}.
            `;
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
        <Card className="w-full max-w-2xl animate-in fade-in-50">
            <CardHeader className="flex flex-row items-start justify-between">
                <div>
                    <CardTitle className="font-headline">Résultats de l'Analyse</CardTitle>
                    <CardDescription>Voici l'analyse provisoire générée par l'IA.</CardDescription>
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
                        <audio controls autoPlay className="w-full">
                            <source src={audioUrl} type="audio/wav" />
                            Votre navigateur ne supporte pas l'élément audio.
                        </audio>
                    </div>
                )}


                <Section icon={FileText} title="Analyse de l'image">
                    <p>{result.analyse_image}</p>
                </Section>

                <Separator />
                
                <div className="p-4 space-y-4 rounded-lg bg-muted/50">
                    <h3 className="text-lg font-semibold text-center font-headline">Diagnostic Provisoire</h3>
                    <p className="text-2xl font-bold text-center text-primary">{result.diagnostic_provisoire}</p>
                    <div className="flex justify-center gap-4">
                        <Badge variant={getBadgeVariant(result.niveau_confiance)}>Confiance: {result.niveau_confiance}</Badge>
                        <Badge variant={getBadgeVariant(result.urgence)}>Urgence: {result.urgence}</Badge>
                    </div>
                </div>

                <Section icon={Lightbulb} title="Recommandations">
                    <ul className="pl-5 space-y-2 list-disc">
                        {result.recommandations.map((rec, index) => (
                            <li key={index}>{rec}</li>
                        ))}
                    </ul>
                </Section>
                
                {result.image_reference_fiable && (
                    <>
                        <Separator />
                        <Section icon={ImageIcon} title="Image de référence fiable">
                             <div className="relative w-full overflow-hidden border rounded-lg aspect-video">
                                <Image
                                    src={result.image_reference_fiable}
                                    alt="Image de référence médicale"
                                    layout="fill"
                                    objectFit="contain"
                                    className="bg-white"
                                />
                            </div>
                        </Section>
                    </>
                )}

                <Alert variant="destructive" className="mt-6">
                    <ShieldAlert className="w-4 h-4" />
                    <AlertTitle>Message de sécurité</AlertTitle>
                    <AlertDescription>
                        {result.message_de_securite}
                    </AlertDescription>
                </Alert>
            </CardContent>
        </Card>
    );
}
