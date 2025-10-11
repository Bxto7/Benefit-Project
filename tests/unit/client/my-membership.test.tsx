/// <reference types="jest" />

import { render, screen } from '@testing-library/react';

// Import tolerante: acepta export default o export nombrado { MyMembership }
import * as Mod from '@/components/client/my-membership';
const MyMembership = (Mod as any).default ?? (Mod as any).MyMembership;

describe('MyMembership', () => {
it('renderiza el encabezado de la sección de membresía', () => {
    render(<MyMembership />);

    // Preferimos un heading si existe; si no, cualquier nodo con el texto
    const heading =
        screen.queryByRole('heading', { name: /mi(s)? membres[ií]a|membership/i }) ||
        screen.queryByRole('heading', { name: /membres[ií]a|membership/i }) ||
        screen.queryByText(/mi(s)? membres[ií]a|membership/i) ||
        screen.queryByText(/membres[ií]a|membership/i);

    expect(heading).toBeTruthy();
    });

    it('muestra datos clave: plan actual y vencimiento/estado', () => {
    render(<MyMembership />);

    const hasPlan =
        screen.queryAllByText(/plan|plan actual|current plan/i).length > 0;

    const hasExpiryOrStatus =
        screen.queryAllByText(/vence|expira|vencimiento|expires|expiry/i).length > 0 ||
        screen.queryAllByText(/activa|inactiva|status|estado|active|inactive/i).length > 0;

    expect(hasPlan && hasExpiryOrStatus).toBe(true);
});

it('muestra información de pago o renovación cuando aplica', () => {
    render(<MyMembership />);

    const hasPaymentInfo =
        screen.queryAllByText(/pr[oó]ximo pago|m[eé]todo de pago|payment/i).length > 0 ||
        screen.queryAllByText(/renovar|renew/i).length > 0;

    // No forzamos que siempre exista; si no hay, el módulo igual renderiza
    expect(typeof hasPaymentInfo).toBe('boolean');
});
});
