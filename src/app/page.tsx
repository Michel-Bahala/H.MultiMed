
'use client';

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import MediVisionApp from '@/components/medivision-app';
import { Activity, History, Settings, Stethoscope, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

function Nav() {
  const pathname = usePathname();
  return (
      <SidebarProvider>
        <Sidebar side="left" collapsible="icon">
          <SidebarHeader>
            <div className="flex items-center gap-2 py-2">
              <Button variant="ghost" size="icon" className="shrink-0">
                <Stethoscope className="text-primary size-5" />
              </Button>
              <span className="text-lg font-semibold tracking-tight">H.MultiMed</span>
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
                   <h1 className="text-xl font-semibold tracking-tight">Analyse Médicale</h1>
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
             <MediVisionApp />
          </main>
        </SidebarInset>
      </SidebarProvider>
  )
}

export default function Home() {
  return <Nav />;
}
