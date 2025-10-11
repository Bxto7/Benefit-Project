// File: components/client/client-dashboard.tsx

"use client";

import { useState, useEffect, useCallback } from "react";
import { useTheme } from "next-themes"; // <-- 🚨 NUEVA IMPORTACIÓN
import { 
    Card, 
    CardContent, 
    CardDescription, 
    CardHeader, 
    CardTitle 
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
// <-- IMPORTACIONES DE DIALOG Y SELECT NECESARIAS -->
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"; 
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"; 
import { Label } from "@/components/ui/label"; 
// <-- IMPORTACIÓN DE LUCIDE (Settings, LogOut, etc.) -->
import {
    User,
    CreditCard,
    ShoppingCart,
    Calendar,
    Dumbbell,
    Settings,
    LogOut,
    TrendingUp,
    DollarSign
} from "lucide-react";

// --- IMPORTACIONES DE CONTENIDO ---
import { MyMembership } from "./my-membership";
import { MyWorkouts } from "./my-workouts";
import { StoreClient } from "./store-client";
import { BookingsClient } from "./bookings-client";
import { ProfileSettings } from "./profile-settings";

// Tipos de datos
type AuthUser = { id: number; first_name: string; };
type Membership = { status: 'active' | 'expired' | 'cancelled'; }; 


export function ClientDashboard() {
    const [activeTab, setActiveTab] = useState("overview");
    const [user, setUser] = useState<AuthUser | null>(null);
    const [membership, setMembership] = useState<Membership | null>(null); 
    const [isLoading, setIsLoading] = useState(true);
    
    // <-- ESTADO Y HOOK DE TEMA -->
    const { setTheme } = useTheme(); 
    const [isSettingsOpen, setIsSettingsOpen] = useState(false); 


    // La función de fetch utiliza useCallback para estabilidad
    const fetchClientData = useCallback(async (userId: number) => {
        setIsLoading(true);
        try {
            const membershipRes = await fetch(`/api/client/membership/${userId}`); 
            const membershipData = await membershipRes.json();
            setMembership(membershipData); 
        } catch (error) {
            console.error("Error al cargar los datos del cliente:", error);
            setMembership(null); 
        } finally {
            setIsLoading(false);
        }
    }, []); 

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
            const parsedUser = JSON.parse(storedUser);
            setUser(parsedUser);
            if(parsedUser.id) {
                fetchClientData(parsedUser.id); 
            }
        } else {
            window.location.href = "/auth/login";
        }
    }, [fetchClientData]); 

    const handleMembershipChange = useCallback(() => {
        if (user?.id) {
            fetchClientData(user.id); 
        }
    }, [user, fetchClientData]);

    const handleLogout = () => {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        window.location.href = "/auth/login";
    };

    if (!user || isLoading) {
        return <div className="flex h-screen items-center justify-center">Cargando tu dashboard...</div>;
    }
    
    const hasMembership = membership?.status === 'active';
    const currentUserId = user.id;

    return (
        <div className="min-h-screen bg-background">
            <header className="border-b bg-card">
                <div className="flex h-16 items-center justify-between px-6">
                    <div className="flex items-center space-x-4">
                        <h1 className="text-2xl font-bold text-primary">BENEFIT</h1>
                        <Badge variant="secondary">Portal del Cliente</Badge>
                    </div>
                    <div className="flex items-center space-x-4">
                        <span className="text-sm text-muted-foreground">Hola, <span className="font-medium">{user.first_name}</span></span>
                        
                        {/* 🚨 DIALOG DE CONFIGURACIÓN CON SELECTOR DE TEMA 🚨 */}
                        <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
                            <DialogTrigger asChild>
                                <Button variant="ghost" size="sm">
                                    <Settings className="h-4 w-4 mr-2" />
                                    Configuración
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[425px]">
                                <DialogHeader><DialogTitle>Configuración de Apariencia</DialogTitle></DialogHeader>
                                <div className="grid gap-4 py-4">
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="theme-selector" className="text-right">Tema</Label>
                                        <Select onValueChange={(value) => setTheme(value)}>
                                            <SelectTrigger id="theme-selector" className="col-span-3"><SelectValue placeholder="Seleccionar tema" /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="light">Claro</SelectItem>
                                                <SelectItem value="dark">Oscuro</SelectItem>
                                                <SelectItem value="system">Automático</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    {/* Botón opcional para ir a la configuración completa del perfil */}
                                    <Button variant="outline" className="mt-4" onClick={() => { setIsSettingsOpen(false); setActiveTab('profile'); }}>
                                        Ir a Mi Perfil y Ajustes Completos
                                    </Button>
                                </div>
                            </DialogContent>
                        </Dialog>
                        
                        <Button variant="ghost" size="sm" onClick={handleLogout}><LogOut className="h-4 w-4 mr-2" />Cerrar Sesión</Button>
                    </div>
                </div>
            </header>

            <div className="flex">
                {/* Sidebar */}
                <aside className="w-64 border-r bg-card h-[calc(100vh-4rem)]">
                    <nav className="p-4">
                        <Tabs value={activeTab} onValueChange={setActiveTab} orientation="vertical" className="w-full">
                            <TabsList className="grid w-full grid-cols-1 h-auto bg-transparent">
                                <TabsTrigger value="overview" className="justify-start"><TrendingUp className="h-4 w-4 mr-2" />Mi Dashboard</TabsTrigger>
                                <TabsTrigger value="membership" className="justify-start"><CreditCard className="h-4 w-4 mr-2" />Mi Membresía</TabsTrigger>
                                <TabsTrigger value="profile" className="justify-start"><User className="h-4 w-4 mr-2" />Mi Perfil</TabsTrigger>
                                
                                <TabsTrigger value="workouts" className="justify-start" disabled={!hasMembership}><Dumbbell className="h-4 w-4 mr-2" />Mis Rutinas</TabsTrigger>
                                <TabsTrigger value="bookings" className="justify-start" disabled={!hasMembership}><Calendar className="h-4 w-4 mr-2" />Mis Reservas</TabsTrigger>
                                <TabsTrigger value="store" className="justify-start"><ShoppingCart className="h-4 w-4 mr-2" />Tienda</TabsTrigger>
                            </TabsList>
                        </Tabs>
                    </nav>
                </aside>

                <main className="flex-1 p-6 overflow-auto">
                    <Tabs value={activeTab} onValueChange={setActiveTab}>
                        <TabsContent value="overview">
                            <div className="space-y-6">
                            {!hasMembership ? (
                                <Card className="bg-primary/10 border-primary text-center">
                                    <CardHeader>
                                        <CardTitle className="text-2xl">¡Activa tu cuenta para empezar!</CardTitle>
                                        <CardDescription>Para acceder a todas las funcionalidades como rutinas y reservas, necesitas una membresía activa.</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <Button onClick={() => setActiveTab('membership')}>Ver Planes de Membresía</Button>
                                    </CardContent>
                                </Card>
                            ) : (
                                <div>
                                    <h2 className="text-3xl font-bold tracking-tight">¡Bienvenido, {user.first_name}!</h2>
                                    <p className="text-muted-foreground">Aquí tienes tu resumen de actividad.</p>
                                </div>
                            )}
                            </div>
                        </TabsContent>
                        
                        {/* Contenido de pestañas que requieren el userId */}
                        <TabsContent value="membership">
                            <MyMembership userId={currentUserId} onMembershipChange={handleMembershipChange} />
                        </TabsContent>

                        <TabsContent value="workouts">
                            {hasMembership ? <MyWorkouts userId={currentUserId} /> : <div/>}
                        </TabsContent>
                        
                        <TabsContent value="bookings">
                            {hasMembership ? <BookingsClient userId={currentUserId} /> : <div/>}
                        </TabsContent>
                        
                        <TabsContent value="store">
                            <StoreClient userId={currentUserId} />
                        </TabsContent>
                        
                        <TabsContent value="profile"><ProfileSettings userId={currentUserId} /></TabsContent>
                    </Tabs>
                </main>
            </div>
        </div>
    );
}