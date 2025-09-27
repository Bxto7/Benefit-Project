"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dumbbell, Clock, Target, CheckCircle, Play, Calendar, TrendingUp } from "lucide-react"

export function MyWorkouts() {
  const [selectedWorkout, setSelectedWorkout] = useState<number | null>(null)

  // Mock workout data
  const assignedWorkouts = [
    {
      id: 1,
      name: "Entrenamiento Full Body Principiante",
      description: "Rutina completa para principiantes",
      difficulty: "beginner",
      duration: 45,
      targetMuscles: ["Full Body"],
      status: "assigned",
      assignedDate: "2024-01-15",
      targetDate: "2024-01-20",
      progress: 0,
      exercises: [
        { name: "Sentadillas", sets: 3, reps: 12, weight: "Peso corporal" },
        { name: "Flexiones", sets: 3, reps: 10, weight: "Peso corporal" },
        { name: "Plancha", sets: 3, reps: "30 seg", weight: "Peso corporal" },
      ],
    },
    {
      id: 2,
      name: "Pecho y Tríceps Intermedio",
      description: "Entrenamiento enfocado en pecho y tríceps",
      difficulty: "intermediate",
      duration: 60,
      targetMuscles: ["Pecho", "Tríceps"],
      status: "in_progress",
      assignedDate: "2024-01-10",
      targetDate: "2024-01-18",
      progress: 60,
      exercises: [
        { name: "Press de Banca", sets: 4, reps: 8, weight: "60kg" },
        { name: "Press Inclinado", sets: 3, reps: 10, weight: "45kg" },
        { name: "Fondos", sets: 3, reps: 12, weight: "Peso corporal" },
        { name: "Extensiones de Tríceps", sets: 3, reps: 12, weight: "20kg" },
      ],
    },
  ]

  const completedWorkouts = [
    {
      id: 3,
      name: "Cardio HIIT",
      completedDate: "2024-01-12",
      duration: 30,
      rating: 4,
    },
    {
      id: 4,
      name: "Espalda y Bíceps",
      completedDate: "2024-01-08",
      duration: 55,
      rating: 5,
    },
  ]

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

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Mis Rutinas</h2>
        <p className="text-muted-foreground">Gestiona tus entrenamientos asignados y progreso</p>
      </div>

      {/* Workout Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rutinas Activas</CardTitle>
            <Dumbbell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{assignedWorkouts.length}</div>
            <p className="text-xs text-muted-foreground">Asignadas por tu entrenador</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completadas</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedWorkouts.length}</div>
            <p className="text-xs text-muted-foreground">Este mes</p>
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

      <Tabs defaultValue="active" className="space-y-4">
        <TabsList>
          <TabsTrigger value="active">Rutinas Activas</TabsTrigger>
          <TabsTrigger value="completed">Completadas</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-4">
          {assignedWorkouts.map((workout) => (
            <Card key={workout.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl">{workout.name}</CardTitle>
                    <CardDescription>{workout.description}</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Badge className={getDifficultyColor(workout.difficulty)}>
                      {workout.difficulty === "beginner"
                        ? "Principiante"
                        : workout.difficulty === "intermediate"
                          ? "Intermedio"
                          : "Avanzado"}
                    </Badge>
                    <Badge className={getStatusColor(workout.status)}>
                      {workout.status === "assigned"
                        ? "Asignada"
                        : workout.status === "in_progress"
                          ? "En Progreso"
                          : "Completada"}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{workout.duration} minutos</span>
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
                  <Button>
                    <Play className="h-4 w-4 mr-2" />
                    {workout.status === "assigned" ? "Comenzar" : "Continuar"}
                  </Button>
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
          ))}
        </TabsContent>

        <TabsContent value="completed" className="space-y-4">
          {completedWorkouts.map((workout) => (
            <Card key={workout.id}>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium">{workout.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      Completada el {new Date(workout.completedDate).toLocaleDateString()} • {workout.duration} min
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
  )
}
