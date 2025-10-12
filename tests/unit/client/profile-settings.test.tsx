/// <reference types="jest" />

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProfileSettings } from '@/components/client/profile-settings';

// --- CONFIGURACIÓN DEL MOCK ---

// 1. Datos simulados para el perfil del usuario
const mockProfile = {
  id: 1,
  first_name: 'Juan',
  last_name: 'Pérez',
  email: 'juan.perez@example.com',
  phone: '999888777',
  is_membership_active: true,
  // Añade otros campos que tu componente pueda necesitar
  date_of_birth: '1990-01-01',
  gender: 'male',
  address: 'Av. Siempre Viva 123',
  emergency_contact_name: 'Jane Doe',
  emergency_contact_phone: '111222333',
};

const mockUserId = 1;

// 2. Interceptar fetch ANTES de cada test
beforeEach(() => {
  global.fetch = jest.fn().mockImplementation((url) => {
    if (url.toString().includes(`/api/users/${mockUserId}`)) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockProfile),
      } as Response);
    }
    return Promise.reject(new Error(`URL no mockeada en el test: ${url}`));
  });
});

// 3. Limpiar mocks después de cada test
afterEach(() => {
  jest.restoreAllMocks();
});


// --- LOS TESTS (CORREGIDOS) ---

describe('ProfileSettings', () => {
  it('renderiza el encabezado y los datos del perfil después de cargarlos', async () => {
    render(<ProfileSettings userId={mockUserId} />);

    // Espera a que el estado de "cargando" desaparezca
    await waitFor(() => {
      expect(screen.queryByText(/cargando perfil/i)).not.toBeInTheDocument();
    });

    // Verifica que el encabezado principal esté visible
    expect(screen.getByRole('heading', { name: /mi perfil/i })).toBeInTheDocument();
    
    // Verifica que los campos del formulario se hayan llenado con los datos del mock
    expect(screen.getByDisplayValue(mockProfile.first_name)).toBeInTheDocument();
    expect(screen.getByDisplayValue(mockProfile.last_name)).toBeInTheDocument();
    expect(screen.getByDisplayValue(mockProfile.email)).toBeInTheDocument();
    expect(screen.getByDisplayValue(mockProfile.phone)).toBeInTheDocument();
  });

  it('habilita los campos del formulario cuando se hace clic en "Editar Perfil"', async () => {
    render(<ProfileSettings userId={mockUserId} />);
    const user = userEvent.setup();

    // Espera a que la carga inicial termine
    const editButton = await screen.findByRole('button', { name: /editar perfil/i });
    
    // Al inicio, el campo de nombre debería estar deshabilitado
    const firstNameInput = screen.getByDisplayValue(mockProfile.first_name);
    expect(firstNameInput).toBeDisabled();

    // Hacemos clic en el botón de editar
    await user.click(editButton);

    // Ahora, el campo de nombre debería estar habilitado
    expect(firstNameInput).toBeEnabled();

    // Y los botones de "Guardar" y "Cancelar" deberían ser visibles
    expect(screen.getByRole('button', { name: /guardar/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /cancelar/i })).toBeInTheDocument();
  });
});