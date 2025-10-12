/// <reference types="jest" />

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MyWorkouts } from '@/components/client/my-workouts';

describe('MyWorkouts', () => {
  // Test 1: Verificar que el título principal se renderiza.
  it('renderiza el encabezado principal "Mis Rutinas"', async () => {
    render(<MyWorkouts userId={1} />);
    
    // Usamos `findByRole` para esperar a que el componente se renderice.
    const heading = await screen.findByRole('heading', { name: /mis rutinas/i });
    expect(heading).toBeInTheDocument();
  });

  // Test 2: Verificar que las rutinas de ejemplo se muestran en la pantalla.
  it('muestra la lista de rutinas asignadas por defecto', async () => {
    render(<MyWorkouts userId={1} />);

    // Verificamos que los nombres de las rutinas de ejemplo estén presentes.
    expect(await screen.findByText(/Rutina de Pecho: Fuerza y Volumen/i)).toBeInTheDocument();
    expect(await screen.findByText(/Rutina de Espalda: Grosor y Amplitud/i)).toBeInTheDocument();
  });

  // Test 3: Simular un clic en una pestaña para ver las rutinas completadas.
  it('permite cambiar a la pestaña de "Completadas" y muestra su contenido', async () => {
    render(<MyWorkouts userId={1} />);
    const user = userEvent.setup();

    // Esperamos que el componente cargue buscando uno de los elementos iniciales.
    await screen.findByText(/Rutina de Pecho: Fuerza y Volumen/i);

    // Hacemos clic en la pestaña "Completadas".
    const completedTab = screen.getByRole('tab', { name: /completadas/i });
    await user.click(completedTab);

    // Verificamos que el contenido de la pestaña "Completadas" sea visible.
    const completedWorkout = await screen.findByText(/Entrenamiento Full Body/i);
    expect(completedWorkout).toBeInTheDocument();

    // También verificamos que una de las rutinas activas ya no esté visible.
    expect(screen.queryByText(/Rutina de Pecho: Fuerza y Volumen/i)).not.toBeInTheDocument();
  });
});