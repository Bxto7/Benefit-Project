/// <reference types="jest" />

import { render, screen, waitFor } from '@testing-library/react';
import { BookingsClient } from '@/components/client/bookings-client';

// --- CONFIGURACIÓN DEL MOCK ---

// 1. Simular la respuesta de las APIs que el componente necesita
const mockBookings: any[] = []; // Empezamos con un array vacío para probar el estado inicial
const mockFacilities = [{ id: 1, name: 'Sala de Pesas', hourly_rate: 0 }];
const mockUserId = 1;

// 2. Interceptar la función fetch global ANTES de cada test
beforeEach(() => {
  // ✅ SOLUCIÓN: Hacemos que fetch responda diferente según la URL solicitada
  global.fetch = jest.fn().mockImplementation((url) => {
    // Si la URL es para obtener las reservas del cliente...
    if (url.toString().includes(`/api/client/bookings/${mockUserId}`)) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockBookings),
      } as any);
    }
    // Si la URL es para obtener las instalaciones...
    if (url.toString().includes('/api/facilities')) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockFacilities),
      } as any);
    }
    // Para cualquier otra llamada, devolvemos un error para detectar problemas
    return Promise.reject(new Error(`URL no mockeada en el test: ${url}`));
  });
});

// 3. Limpiamos los mocks después de cada test
afterEach(() => {
  jest.restoreAllMocks();
});


// --- LOS TESTS (CORREGIDOS Y MEJORADOS) ---

describe('BookingsClient', () => {
  it('renderiza el encabezado principal "Mis Reservas" después de cargar los datos', async () => {
    render(<BookingsClient userId={mockUserId} />);

    // Esperamos a que el título aparezca, lo que confirma que la carga finalizó
    const heading = await screen.findByRole('heading', { name: /mis reservas/i, level: 2 });
    expect(heading).toBeInTheDocument();
  });

  it('muestra el mensaje "No tienes reservas" cuando la API no devuelve ninguna', async () => {
    render(<BookingsClient userId={mockUserId} />);

    // Buscamos el texto que aparece cuando el array de reservas está vacío
    const noBookingsMessage = await screen.findByText(/no tienes reservas próximas confirmadas/i);
    expect(noBookingsMessage).toBeInTheDocument();
  });

  it('muestra el botón para crear una "Nueva Reserva"', async () => {
    render(<BookingsClient userId={mockUserId} />);
    
    // Esperamos a que el botón aparezca después de la carga inicial
    const newBookingButton = await screen.findByRole('button', { name: /nueva reserva/i });
    expect(newBookingButton).toBeInTheDocument();
  });
});