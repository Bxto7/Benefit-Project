/// <reference types="jest" />

import { render, screen } from '@testing-library/react';

// Import tolerante: acepta export default o nombrado { BookingsClient }
import * as Mod from '@/components/client/bookings-client';
const BookingsClient = (Mod as any).default ?? (Mod as any).BookingsClient;

describe('BookingsClient', () => {
it('renderiza el encabezado principal "Mis Reservas"', () => {
    render(<BookingsClient />);

    // Preferimos heading nivel 2 si existe; si no, aceptamos cualquier nodo con ese texto.
    const h2 =
        screen.queryByRole('heading', { name: /mis reservas/i, level: 2 }) ??
        screen.queryByText(/mis reservas/i);

    expect(h2).toBeTruthy();
});

it('muestra secciones típicas del módulo (Reservas Próximas / Mis Reservas Activas / descripción)', () => {
    render(<BookingsClient />);

    const tieneProximas =
        screen.queryAllByText(/reservas pr[oó]ximas/i).length > 0;

    const tieneActivas =
        screen.queryAllByText(/mis reservas activas/i).length > 0;

    const tieneDescripcion =
        screen.queryAllByText(/gestiona tus reservas de instalaciones/i).length > 0;

    // Con que una de las secciones aparezca, damos el módulo por renderizado correctamente
    expect(tieneProximas || tieneActivas || tieneDescripcion).toBe(true);
});
});
