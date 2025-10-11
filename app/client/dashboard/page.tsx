// app/client/dashboard/page.tsx

"use client"; // <--- 1. ¡IMPORTANTE! Debe ser un Client Component

import { useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation'; // <-- Importar useRouter para limpiar la URL
import { useToast } from '@/hooks/use-toast';
import { ClientDashboard } from '@/components/client/client-dashboard'; 

// Este componente maneja la lógica de la URL y el Toast
function ToastActivator() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const { toast } = useToast();

    useEffect(() => {
        const toastTitle = searchParams.get('toastTitle');
        const toastDescription = searchParams.get('toastDescription');
        
        // 2. Si existen los parámetros en la URL, se muestra el toast.
        if (toastTitle && toastDescription) {
            
            // Decodificar el mensaje antes de mostrarlo
            const title = decodeURIComponent(toastTitle);
            const description = decodeURIComponent(toastDescription);
            
            toast({
                title: title,
                description: description,
                duration: 4000,
            });
            
            // 3. Limpiar los parámetros de la URL.
            // Esto es crucial para que el toast no vuelva a aparecer si el usuario recarga la página.
            const url = new URL(window.location.href);
            url.searchParams.delete('toastTitle');
            url.searchParams.delete('toastDescription');

            // Reemplazar la URL sin los parámetros.
            router.replace(url.pathname); 
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [toast, router]); // Solo necesita 'toast' y 'router' como dependencias

    return null; // Este componente no renderiza nada, solo activa el toast.
}


// Componente principal de la página
export default function ClientDashboardPage() {
    return (
        <>
            {/* 4. Llamar al activador del Toast justo antes del contenido */}
            <ToastActivator />
            
            {/* Contenido principal del dashboard */}
            <ClientDashboard />
        </>
    );
}