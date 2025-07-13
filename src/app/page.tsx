import MediVisionApp from '@/components/medivision-app';
import { Stethoscope } from 'lucide-react';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="sticky top-0 z-10 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex items-center h-16 gap-2">
          <Stethoscope className="w-8 h-8 text-primary" />
          <h1 className="text-2xl font-bold tracking-tight font-headline text-foreground">
            MediVision AI
          </h1>
        </div>
      </header>
      <main className="flex-1">
        <MediVisionApp />
      </main>
      <footer className="py-6 md:px-8 md:py-0">
        <div className="container flex flex-col items-center justify-center gap-4 md:h-24 md:flex-row">
            <p className="text-sm leading-loose text-center text-muted-foreground">
                Built with Next.js and Firebase Genkit.
            </p>
        </div>
      </footer>
    </div>
  );
}
