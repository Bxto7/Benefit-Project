/// <reference types="jest" />

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ClientDashboard } from '@/components/client/client-dashboard';

// --- CONFIGURACIÓN DEL MOCK ---

const mockUser = { id: 1, first_name: 'Test', email: 'test@example.com', role: 'client' };

const mockMembership = { 
  status: 'active', 
  planName: 'Básico', 
  price: 89.99, 
  end_date: '2025-12-31', 
  features: ['Acceso al gimnasio'] 
};

const mockPlans = [
  { id: 1, name: 'Básico', price: 89.99, features: '["Acceso al gimnasio"]' }
];

let storage: { [key: string]: string };

beforeAll(() => {
  Object.defineProperty(window, 'localStorage', {
    value: {
      getItem: jest.fn((key) => storage[key] || null),
      setItem: jest.fn((key, value) => { storage[key] = value.toString(); }),
      removeItem: jest.fn((key) => { delete storage[key]; }),
      clear: jest.fn(() => { storage = {}; }),
    },
    writable: true,
  });
});

beforeEach(() => {
  storage = {};
  localStorage.setItem('user', JSON.stringify(mockUser));

  // ✅ SOLUCIÓN: Simulación de fetch más específica
  global.fetch = jest.fn().mockImplementation((url) => {
    // Si la URL es para obtener la membresía del cliente...
    if (url.toString().includes(`/api/client/membership/${mockUser.id}`)) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockMembership),
      });
    }
    // Si la URL es para obtener la lista de planes...
    if (url.toString().includes('/api/memberships')) {
        return Promise.resolve({
            ok: true,
            json: () => Promise.resolve(mockPlans),
        });
    }
    // Para cualquier otra llamada (si la hubiera)
    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve({}),
    });
  }) as jest.Mock;
});

afterEach(() => {
  jest.restoreAllMocks();
});


// --- LOS TESTS ---

describe('ClientDashboard', () => {
  it('renderiza el layout principal (header + aside) para el usuario logueado', async () => {
    render(<ClientDashboard />);
    await screen.findByText(/Hola,/i);
    expect(screen.getByText(mockUser.first_name)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /cerrar sesi[oó]n/i })).toBeInTheDocument();
  });

  it('muestra el dashboard de bienvenida por defecto cuando el usuario tiene membresía', async () => {
    render(<ClientDashboard />);
    const welcomeMessage = await screen.findByRole('heading', { name: /¡Bienvenido, Test!/i });
    expect(welcomeMessage).toBeInTheDocument();
  });

  it('permite cambiar a la pestaña de "Mi Membresía"', async () => {
    render(<ClientDashboard />);
    const user = userEvent.setup();

    await screen.findByText(/Hola,/i);
    
    const membershipTab = screen.getByRole('tab', { name: /mi membresía/i });
    await user.click(membershipTab);

    // Esperamos a que el componente "MyMembership" renderice su propio título
    const membershipHeadings = await screen.findAllByRole('heading', { name: /mi membresía/i });
    expect(membershipHeadings.length).toBeGreaterThan(0);
    // Verificamos también que muestre el nombre del plan cargado desde la API simulada
    expect(await screen.findByText(/plan básico/i)).toBeInTheDocument();
  });
});