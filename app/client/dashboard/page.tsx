// File: app/client/dashboard/page.tsx

"use client"; // <--- 1. ¡IMPORTANTE! Debe ser un Client Component

import { useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation'; 
import { useToast } from '@/hooks/use-toast';
import { ClientDashboard } from '@/components/client/client-dashboard'; 
import React, { Suspense } from 'react'; // <<<< AÑADIR ESTA LÍNEA

// Este componente maneja la lógica de la URL y el Toast
function ToastActivator() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const { toast } = useToast();

    useEffect(() => {
        const toastTitle = searchParams.get('toastTitle');
        const toastDescription = searchParams.get('toastDescription');
        
        if (toastTitle && toastDescription) {
            
            const title = decodeURIComponent(toastTitle);
            const description = decodeURIComponent(toastDescription);
            
            toast({
                title: title,
                description: description,
                duration: 4000,
            });
            
            const url = new URL(window.location.href);
            url.searchParams.delete('toastTitle');
            url.searchParams.delete('toastDescription');

            router.replace(url.pathname); 
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [toast, router]); 

    return null; // Este componente no renderiza nada, solo activa el toast.
}


// Componente principal de la página
export default function ClientDashboardPage() {
    return (
        // <<< ENVUELVE EL CONTENIDO EN SUSPENSE >>>
        <Suspense fallback={<div>Cargando dashboard del cliente...</div>}> 
            <ToastActivator />
            
            {/* Contenido principal del dashboard */}
            <ClientDashboard />
        </Suspense>
    );
}

export const dynamic = 'force-dynamic';