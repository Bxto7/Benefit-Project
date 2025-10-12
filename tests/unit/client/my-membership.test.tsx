/// <reference types="jest" />

import { render, screen } from '@testing-library/react';
import { MyMembership } from '@/components/client/my-membership';

// --- CONFIGURACIÓN DEL MOCK ---

const mockUserId = 1;
const mockActiveMembership = {
  status: 'active',
  planName: 'Premium',
  price: 149.00,
  end_date: '2025-12-31T00:00:00.000Z',
  features: ['Acceso 24/7', 'Clases grupales'],
  membership_plan_id: 2,
};
const mockAvailablePlans = [
  { id: 1, name: 'Básico', price: 89.00, features: '["Acceso al gimnasio"]' },
  { id: 2, name: 'Premium', price: 149.00, features: '["Acceso 24/7", "Clases grupales"]' },
];

beforeEach(() => {
  global.fetch = jest.fn().mockImplementation((url) => {
    const urlString = url.toString();
    if (urlString.includes(`/api/client/membership/${mockUserId}`)) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockActiveMembership),
      } as Response);
    }
    if (urlString.includes('/api/memberships')) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockAvailablePlans),
      } as Response);
    }
    return Promise.reject(new Error(`URL no mockeada en el test: ${urlString}`));
  });
});

afterEach(() => {
  jest.restoreAllMocks();
});


// --- LOS TESTS (CORRECCIÓN FINAL) ---

describe('MyMembership', () => {
  it('renderiza la información de la membresía activa del usuario', async () => {
    render(<MyMembership userId={mockUserId} onMembershipChange={() => {}} />);
    const heading = await screen.findByRole('heading', { name: /mi membresía/i });
    expect(heading).toBeInTheDocument();
    expect(screen.getByText(/plan premium/i)).toBeInTheDocument();
  });

  it('muestra los otros planes disponibles para cambiar', async () => {
    render(<MyMembership userId={mockUserId} onMembershipChange={() => {}} />);
    
    await screen.findByText(/cambiar de plan/i);
    
    // Busca el título del plan "Básico"
    const basicPlanTitle = await screen.findByText(/^Básico$/);
    expect(basicPlanTitle).toBeInTheDocument();
    
    // ✅ SOLUCIÓN FINAL: Usamos una expresión regular para el precio que ignora el tipo de espacio.
    // \s* significa "cero o más espacios en blanco" (normal, de no ruptura, etc.)
    const price = await screen.findByText(/S\/\s*89\.00/);
    expect(price).toBeInTheDocument();
  });
});