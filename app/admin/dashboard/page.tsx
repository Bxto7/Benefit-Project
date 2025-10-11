// File: app/admin/dashboard/page.tsx

"use client"; // <-- 1. Componente de cliente para usar hooks

import { useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { AdminDashboard } from "@/components/admin/admin-dashboard"
import React, { Suspense } from 'react'; // <<<< AÑADIDO: Importar Suspense

function ToastActivator() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const { toast } = useToast();

    useEffect(() => {
        const toastTitle = searchParams.get('toastTitle');
        const toastDescription = searchParams.get('toastDescription');
      
        if (toastTitle && toastDescription) {
            
            toast({
                title: decodeURIComponent(toastTitle),
                description: decodeURIComponent(toastDescription),
                duration: 4000,
            });
            
            const url = new URL(window.location.href);
            url.searchParams.delete('toastTitle');
            url.searchParams.delete('toastDescription');

            router.replace(url.pathname); 
        }

    }, [toast, router]); 

    return null;
}

export default function AdminDashboardPage() {
    return (
        // <<< CORRECCIÓN: Se envuelve en Suspense para manejar useSearchParams >>>
        <Suspense fallback={<div>Cargando dashboard de administración...</div>}> 
            <ToastActivator />
            <AdminDashboard />
        </Suspense>
    );
}

// <<< CORRECCIÓN: Fuerza el renderizado dinámico para evitar la falla de conexión a DB >>>
export const dynamic = 'force-dynamic';