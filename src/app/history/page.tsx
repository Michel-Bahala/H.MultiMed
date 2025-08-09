
'use client';

import { useEffect, useState } from 'react';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Activity, History, Settings, Stethoscope, User } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getPatientHistory } from '../actions';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

function PatientHistoryPage() {
    const [history, setHistory] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadHistory() {
            setLoading(true);
            const patientHistory = await getPatientHistory();
            setHistory(patientHistory);
            setLoading(false);
        }
        loadHistory();
    }, []);

    const pathname = usePathname();

    return (
        <SidebarProvider>
            <Sidebar side="left" collapsible="icon">
                <SidebarHeader>
                    <div className="flex items-center gap-2 py-2">
                        <Button variant="ghost" size="icon" className="shrink-0">
                            <Stethoscope className="text-primary size-5" />
                        </Button>
                        <span className="text-lg font-semibold tracking-tight">MediVision</span>
                    </div>
                </SidebarHeader>
                <SidebarContent>
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <Link href="/">
                                <SidebarMenuButton tooltip="Analysis" isActive={pathname === '/'}>
                                    <Activity />
                                    <span>Analyse</span>
                                </SidebarMenuButton>
                            </Link>
                        </SidebarMenuItem>
                        <SidebarMenuItem>
                            <Link href="/history">
                                <SidebarMenuButton tooltip="Patient History" isActive={pathname === '/history'}>
                                    <History />
                                    <span>Historique</span>
                                </SidebarMenuButton>
                            </Link>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarContent>
            </Sidebar>
            <SidebarInset>
                <header className="sticky top-0 z-10 flex items-center justify-between h-16 px-4 border-b bg-background sm:px-8">
                    <div className="flex items-center gap-4">
                        <SidebarTrigger className="md:hidden" />
                        <h1 className="text-xl font-semibold tracking-tight">Historique des Patients</h1>
                    </div>
                     <div className="flex items-center gap-2">
                        <Button variant="outline" size="icon">
                            <Settings className="size-4" />
                            <span className="sr-only">Settings</span>
                        </Button>
                        <Button variant="outline" size="icon">
                            <User className="size-4" />
                            <span className="sr-only">Profile</span>
                        </Button>
                    </div>
                </header>
                <main className="p-4 sm:p-8">
                    <Card>
                        <CardHeader>
                            <CardTitle>Historique des Analyses</CardTitle>
                            <CardDescription>
                                Liste de toutes les analyses médicales enregistrées.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {loading ? (
                                <p>Chargement de l'historique...</p>
                            ) : (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Date</TableHead>
                                            <TableHead>Patient</TableHead>
                                            <TableHead>Âge</TableHead>
                                            <TableHead>Sexe</TableHead>
                                            <TableHead>Hypothèse Principale</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {history.map((item) => (
                                            <TableRow key={item.id}>
                                                <TableCell>{item.horodatage?.seconds ? format(new Date(item.horodatage.seconds * 1000), 'd MMM yyyy, HH:mm', { locale: fr }) : 'N/A'}</TableCell>
                                                <TableCell>{item.nom || 'N/A'}</TableCell>
                                                <TableCell>{item.age || 'N/A'}</TableCell>
                                                <TableCell>{item.sexe || 'N/A'}</TableCell>
                                                <TableCell>
                                                    {item.hypotheses_medicales && item.hypotheses_medicales.length > 0 ? (
                                                        <Badge variant="secondary">{item.hypotheses_medicales[0]}</Badge>
                                                    ) : (
                                                        'N/A'
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            )}
                        </CardContent>
                    </Card>
                </main>
            </SidebarInset>
        </SidebarProvider>
    );
}

export default PatientHistoryPage;
