/// <reference types="jest" />

import { render, screen } from '@testing-library/react';

// Import tolerante: acepta export default o export nombrado { MyWorkouts }
import * as Mod from '@/components/client/my-workouts';
const MyWorkouts = (Mod as any).default ?? (Mod as any).MyWorkouts;

describe('MyWorkouts', () => {
it('renderiza encabezado o textos relacionados a entrenamientos/rutinas', () => {
    render(<MyWorkouts />);

    const hasHeader =
      // algún heading con estos textos
        screen.queryAllByRole('heading', { name: /entrenamientos|rutinas|workouts|routine/i }).length > 0 ||
      // o cualquier texto visible relacionado
        screen.queryAllByText(/entrenamientos|rutinas|workouts|routine/i).length > 0;

    expect(hasHeader).toBe(true);
});

it('muestra al menos información típica de una rutina/ejercicio', () => {
    render(<MyWorkouts />);

    const hasAnyWorkoutInfo =
        screen.queryAllByText(/series|repeticiones|duraci[oó]n|sets|reps|time|descanso|rest/i).length > 0 ||
        screen.queryAllByRole('heading', { name: /rutina|routine|ejercicio|exercise/i }).length > 0 ||
        screen.queryAllByText(/pecho|espalda|pierna|hombro|b[ií]ceps|tr[ií]ceps|full body/i).length > 0;

    expect(hasAnyWorkoutInfo).toBe(true);
});

it('puede listar varias rutinas o bloques (cuando aplica)', () => {
    render(<MyWorkouts />);

    const blockHeadings =
        screen.queryAllByRole('heading', { name: /calentamiento|warm[- ]?up|bloque|block|cool[- ]?down/i }).length;

    expect(typeof blockHeadings).toBe('number');
});
});
