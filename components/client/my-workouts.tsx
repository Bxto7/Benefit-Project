// File: components/client/my-workouts.tsx

"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dumbbell, Clock, Target, CheckCircle, Play, Calendar, TrendingUp, StopCircle } from "lucide-react"

// --- TYPES (Necesario para manejar el estado de los mocks) ---
type Workout = {
    id: number;
    name: string;
    description: string;
    difficulty: string;
    duration: number;
    targetMuscles: string[];
    status: string;
    assignedDate: string;
    targetDate: string;
    progress: number;
    exercises: { name: string; sets: number; reps: string | number; weight: string; }[];
};
type CompletedWorkout = {
    id: number;
    name: string;
    completedDate: string;
    duration: number; // Duración en minutos
    rating: number;
};

// 🚨 MOCKS ACTUALIZADOS CON RUTINAS SOLICITADAS
const initialAssignedWorkouts: Workout[] = [
    {
      id: 1,
      name: "Rutina de Pecho: Fuerza y Volumen",
      description: "Entrenamiento pesado enfocado en el crecimiento del pectoral.",
      difficulty: "advanced",
      duration: 60,
      targetMuscles: ["Pecho", "Tríceps"],
      status: "assigned",
      assignedDate: "2025-10-10",
      targetDate: "2025-10-30",
      progress: 0,
      exercises: [
        { name: "Press de Banca con Barra", sets: 4, reps: "6-8", weight: "Pesado" },
        { name: "Press Inclinado con Mancuernas", sets: 3, reps: "10-12", weight: "Medio" },
        { name: "Cruce de Cables Alto", sets: 3, reps: 15, weight: "Medio-ligero" },
        { name: "Fondos en Paralelas (Pecho)", sets: 3, reps: "Al fallo", weight: "Peso corporal" },
        { name: "Extensiones de Tríceps con Cuerda", sets: 3, reps: 15, weight: "Medio" },
      ],
    },
    {
      id: 2,
      name: "Rutina de Espalda: Grosor y Amplitud",
      description: "Sesión intensiva para desarrollar una espalda ancha y densa.",
      difficulty: "intermediate",
      duration: 60,
      targetMuscles: ["Espalda", "Bíceps"],
      status: "in_progress",
      assignedDate: "2025-10-05",
      targetDate: "2025-11-05",
      progress: 40,
      exercises: [
        { name: "Dominadas al pecho", sets: 3, reps: "Al fallo", weight: "Peso corporal" },
        { name: "Remo con Barra (Pendlay)", sets: 4, reps: "8-10", weight: "Pesado" },
        { name: "Jalón al Pecho (agarre neutro)", sets: 3, reps: 12, weight: "Medio" },
        { name: "Remo a un brazo con Mancuerna", sets: 3, reps: 10, weight: "Pesado" },
        { name: "Curl de Bíceps con Barra EZ", sets: 3, reps: 10, weight: "Medio" },
        { name: "Curl Predicador", sets: 2, reps: 12, weight: "Ligero" },
      ],
    },
    {
      id: 3,
      name: "Rutina de Pierna: Cuádriceps y Glúteos",
      description: "Fuerza explosiva y resistencia en el tren inferior.",
      difficulty: "advanced",
      duration: 75,
      targetMuscles: ["Cuádriceps", "Glúteos", "Isquios"],
      status: "assigned",
      assignedDate: "2025-10-12",
      targetDate: "2025-11-12",
      progress: 0,
      exercises: [
        { name: "Sentadillas Profundas", sets: 4, reps: "6-8", weight: "100kg" },
        { name: "Prensa de Piernas Inclinada", sets: 3, reps: 15, weight: "150kg" },
        { name: "Extensión de Cuádriceps", sets: 3, reps: 20, weight: "40kg" },
        { name: "Femoral Tumbado", sets: 3, reps: 15, weight: "30kg" },
        { name: "Elevación de Gemelos", sets: 4, reps: 20, weight: "50kg" },
        { name: "Zancadas Búlgaras", sets: 3, reps: 10, weight: "Peso corporal" },
      ],
    },
    {
      id: 4,
      name: "Rutina de Brazos: Biceps y Triceps",
      description: "Superseries para máxima congestión de brazos.",
      difficulty: "intermediate",
      duration: 40,
      targetMuscles: ["Bíceps", "Tríceps"],
      status: "assigned",
      assignedDate: "2025-10-15",
      targetDate: "2025-10-25",
      progress: 0,
      exercises: [
        { name: "Superserie: Curl con Barra", sets: 3, reps: 12, weight: "Medio" },
        { name: "Superserie: Press Francés", sets: 3, reps: 12, weight: "Medio" },
        { name: "Jalón de Tríceps con Cuerda", sets: 3, reps: 15, weight: "Ligero" },
        { name: "Curl Martillo en Polea", sets: 3, reps: 12, weight: "Medio" },
        { name: "Dips en Máquina", sets: 3, reps: 15, weight: "Medio" },
      ],
    },
];

const initialCompletedWorkouts: CompletedWorkout[] = [
    { id: 5, name: "Entrenamiento Full Body", completedDate: "2025-09-29", duration: 45, rating: 4, },
    { id: 6, name: "Cardio HIIT", completedDate: "2025-09-25", duration: 30, rating: 5, },
];

// Helper para formatear el tiempo (segundos a MM:SS o HH:MM:SS)
const formatTime = (totalSeconds: number): string => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    
    const formattedMinutes = String(minutes).padStart(2, '0');
    const formattedSeconds = String(seconds).padStart(2, '0');

    if (hours > 0) {
        const formattedHours = String(hours).padStart(2, '0');
        return `${formattedHours}:${formattedMinutes}:${formattedSeconds}`;
    }
    return `${formattedMinutes}:${formattedSeconds}`;
};

export function MyWorkouts({ userId }: { userId: number }) {
  // 1. Estados para los mocks (para simular el movimiento)
  const [assignedWorkouts, setAssignedWorkouts] = useState<Workout[]>(initialAssignedWorkouts);
  const [completedWorkouts, setCompletedWorkouts] = useState<CompletedWorkout[]>(initialCompletedWorkouts);
  const [selectedWorkout, setSelectedWorkout] = useState<number | null>(null);

  // ⭐ NUEVO ESTADO PARA CONTROLAR LA PESTAÑA ACTIVA
  const [activeTab, setActiveTab] = useState("active");

  // 2. Estados para el Reloj/Timer
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0); // Tiempo en segundos
  const [activeTimerId, setActiveTimerId] = useState<number | null>(null);

  // 3. Lógica del Temporizador (Reloj)
  useEffect(() => {
      let interval: NodeJS.Timeout | null = null;
      if (isTimerActive) {
          interval = setInterval(() => {
              setElapsedTime(prevTime => prevTime + 1);
          }, 1000);
      } else if (elapsedTime !== 0 && !isTimerActive && interval) {
          if(interval) clearInterval(interval);
      }
      return () => {
          if (interval) clearInterval(interval);
      };
  }, [isTimerActive]);

  // 4. ACCIÓN: COMENZAR / CONTINUAR
  const handleStartWorkout = (id: number) => {
    if (isTimerActive && activeTimerId !== id) {
        alert("Ya tienes un entrenamiento en curso. Finaliza el actual para empezar uno nuevo.");
        return;
    }
    
    setActiveTimerId(id);
    setIsTimerActive(true);
    
    // Marcar como "in_progress" si estaba en "assigned"
    setAssignedWorkouts(prev => prev.map(w => 
        w.id === id && w.status === 'assigned' ? { ...w, status: 'in_progress', progress: 10 } : w
    ));

    setSelectedWorkout(id); // Abrir detalles si no están abiertos
  };

  // 5. ACCIÓN: FINALIZAR (Simulado)
  const handleFinishWorkout = (id: number) => {
    // ⭐ El tiempo actual de la sesión
    const durationMinutes = Math.round(elapsedTime / 60);

    const finishedWorkout = assignedWorkouts.find(w => w.id === id);
    if (finishedWorkout) {
        // 1. Registrar la sesión completada en el historial
        setCompletedWorkouts(prev => [...prev, {
            id: Date.now(), // Usamos un ID de tiempo para evitar colisión de IDs en el historial
            name: finishedWorkout.name,
            completedDate: new Date().toISOString().split('T')[0],
            duration: durationMinutes, // ⭐ FIX: Usar la duración real calculada
            rating: 5, // Simulación de calificación
        }]);

        // 2. 🚨 FIX CRÍTICO: Resetear la rutina para que esté disponible nuevamente
        setAssignedWorkouts(prev => prev.map(w => 
            w.id === id 
            ? { ...w, status: 'assigned', progress: 0 } 
            : w
        ));
    }
    
    // 3. Resetear el reloj
    setIsTimerActive(false);
    setElapsedTime(0);
    setActiveTimerId(null);
    setSelectedWorkout(null);

    // ⭐ Control de la pestaña: Cambiar a la pestaña de "Completadas"
    setActiveTab("completed");

    alert(`Rutina ${finishedWorkout?.name || 'desconocida'} completada en ${durationMinutes} minutos. Lista para comenzar de nuevo. ¡Felicidades!`);
  };

  // Funciones de utilería para estilos (sin cambios)
  const getDifficultyColor = (difficulty: string) => { 
    switch (difficulty) {
      case "beginner":
        return "bg-green-100 text-green-800"
      case "intermediate":
        return "bg-yellow-100 text-yellow-800"
      case "advanced":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }
  const getStatusColor = (status: string) => {
    switch (status) {
      case "assigned":
        return "bg-blue-100 text-blue-800"
      case "in_progress":
        return "bg-yellow-100 text-yellow-800"
      case "completed":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  // Conteo para las estadísticas
  const totalAssigned = assignedWorkouts.length;
  const totalCompleted = completedWorkouts.length;
  const activeWorkoutsCount = assignedWorkouts.filter(w => w.status === 'in_progress').length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Mis Rutinas</h2> 
        <p className="text-muted-foreground">Gestiona tus entrenamientos asignados y progreso (User ID: {userId})</p>
      </div>

      {/* --- RELOJ VISIBLE CUANDO ESTÁ ACTIVO --- (Panel de Control) */}
      {isTimerActive && activeTimerId !== null && (
          <Card className="border-2 border-primary bg-primary/10">
              <CardContent className="p-4 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                      <Clock className="h-6 w-6 text-primary" />
                      <span className="text-xl font-mono font-bold text-primary">
                          {formatTime(elapsedTime)}
                      </span>
                      <span className="text-muted-foreground text-sm">
                          {assignedWorkouts.find(w => w.id === activeTimerId)?.name || 'Rutina en curso'}
                      </span>
                  </div>
                  <Button 
                    variant="destructive"
                    onClick={() => handleFinishWorkout(activeTimerId)}
                  >
                    <StopCircle className="h-4 w-4 mr-2" />
                    Finalizar Rutina
                  </Button>
              </CardContent>
          </Card>
      )}

      {/* Workout Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rutinas Activas</CardTitle>
            <Dumbbell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalAssigned}</div>
            <p className="text-xs text-muted-foreground">{activeWorkoutsCount} en progreso</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completadas</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCompleted}</div>
            <p className="text-xs text-muted-foreground">En el historial</p>
          </CardContent>
        </Card>
        
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tiempo Total</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3.2h</div>
            <p className="text-xs text-muted-foreground">Esta semana</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Progreso Promedio</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">75%</div>
            <p className="text-xs text-muted-foreground">En rutinas activas</p>
          </CardContent>
        </Card>
      </div>

      <Tabs 
        value={activeTab} 
        onValueChange={setActiveTab} 
        className="space-y-4"
      >
        <TabsList>
          <TabsTrigger value="active">Rutinas Activas</TabsTrigger>
          <TabsTrigger value="completed">Completadas</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-4">
          {assignedWorkouts.map((workout) => {
            const isCurrentlyActive = activeTimerId === workout.id;
            const buttonText = workout.status === 'assigned' ? 'Comenzar' : 'Continuar';

            return (
              <Card key={workout.id} className={isCurrentlyActive ? "border-2 border-yellow-400" : ""}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-xl">{workout.name}</CardTitle>
                      <CardDescription>{workout.description}</CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Badge className={getDifficultyColor(workout.difficulty)}>
                        {workout.difficulty}
                      </Badge>
                      <Badge className={getStatusColor(workout.status)}>
                        {workout.status === "assigned" ? "Asignada" : "En Progreso"}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{workout.duration} minutos (Est.)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Target className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{workout.targetMuscles.join(", ")}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">Meta: {new Date(workout.targetDate).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {workout.progress > 0 && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Progreso</span>
                        <span>{workout.progress}%</span>
                      </div>
                      <Progress value={workout.progress} className="h-2" />
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button
                      onClick={() => setSelectedWorkout(selectedWorkout === workout.id ? null : workout.id)}
                      variant="outline"
                    >
                      {selectedWorkout === workout.id ? "Ocultar Detalles" : "Ver Detalles"}
                    </Button>
                    
                    {isCurrentlyActive ? (
                        <Button 
                            onClick={() => handleFinishWorkout(workout.id)}
                            variant="destructive"
                        >
                            <StopCircle className="h-4 w-4 mr-2" />
                            Finalizar (Activo)
                        </Button>
                    ) : (
                        <Button 
                            onClick={() => handleStartWorkout(workout.id)}
                            disabled={isTimerActive} // Deshabilita si otro timer está activo
                        >
                            <Play className="h-4 w-4 mr-2" />
                            {buttonText}
                        </Button>
                    )}
                  </div>
                  {selectedWorkout === workout.id && (
                    <div className="mt-4 p-4 bg-muted rounded-lg">
                      <h4 className="font-medium mb-3">Ejercicios:</h4>
                      <div className="space-y-3">
                        {workout.exercises.map((exercise, index) => (
                          <div key={index} className="flex items-center justify-between">
                            <div>
                              <p className="font-medium">{exercise.name}</p>
                              <p className="text-sm text-muted-foreground">
                                {exercise.sets} series × {exercise.reps} reps
                              </p>
                            </div>
                            <div className="text-sm text-muted-foreground">{exercise.weight}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </TabsContent>

        <TabsContent value="completed" className="space-y-4">
          {completedWorkouts.map((workout) => (
            <Card key={workout.id}>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium">{workout.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      Completada el {new Date(workout.completedDate).toLocaleDateString()} • **{workout.duration} min**
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex">
                      {[...Array(5)].map((_, i) => (
                        <span key={i} className={`text-sm ${i < workout.rating ? "text-yellow-400" : "text-gray-300"}`}>
                          ★
                        </span>
                      ))}
                    </div>
                    <Badge className="bg-green-100 text-green-800">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Completada
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}