"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Plus, Search, Edit, Trash2, Dumbbell, Clock, Target } from "lucide-react"

export function WorkoutManagement() {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterDifficulty, setFilterDifficulty] = useState("all")
  const [isAddWorkoutOpen, setIsAddWorkoutOpen] = useState(false)

  // Mock workout routines data
  const workouts = [
    {
      id: 1,
      name: "Entrenamiento Full Body Principiante",
      description: "Rutina completa para principiantes",
      difficulty: "beginner",
      duration: 45,
      targetMuscles: ["Full Body"],
      equipment: ["Mancuernas", "Banco"],
      status: "active",
      assignedUsers: 15,
      createdBy: "John Trainer",
    },
    {
      id: 2,
      name: "Pecho y Tríceps Avanzado",
      description: "Entrenamiento intensivo de pecho y tríceps",
      difficulty: "advanced",
      duration: 60,
      targetMuscles: ["Pecho", "Tríceps"],
      equipment: ["Barra", "Mancuernas", "Máquina de Cables"],
      status: "active",
      assignedUsers: 8,
      createdBy: "John Trainer",
    },
    {
      id: 3,
      name: "Cardio HIIT Intermedio",
      description: "Entrenamiento de alta intensidad",
      difficulty: "intermediate",
      duration: 30,
      targetMuscles: ["Cardiovascular"],
      equipment: ["Sin Equipo"],
      status: "active",
      assignedUsers: 22,
      createdBy: "Jane Trainer",
    },
  ]

  const filteredWorkouts = workouts.filter((workout) => {
    const matchesSearch =
      workout.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      workout.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesDifficulty = filterDifficulty === "all" || workout.difficulty === filterDifficulty
    return matchesSearch && matchesDifficulty
  })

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

  const totalWorkouts = workouts.length
  const totalAssignments = workouts.reduce((sum, w) => sum + w.assignedUsers, 0)
  const activeWorkouts = workouts.filter((w) => w.status === "active").length

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Gestión de Rutinas</h2>
        <p className="text-muted-foreground">Administra las rutinas de entrenamiento</p>
      </div>

      {/* Workout Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Rutinas</CardTitle>
            <Dumbbell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalWorkouts}</div>
            <p className="text-xs text-muted-foreground">{activeWorkouts} activas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Asignaciones Totales</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalAssignments}</div>
            <p className="text-xs text-muted-foreground">Rutinas asignadas a usuarios</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Promedio Duración</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Math.round(workouts.reduce((sum, w) => sum + w.duration, 0) / workouts.length)} min
            </div>
            <p className="text-xs text-muted-foreground">Tiempo promedio de rutina</p>
          </CardContent>
        </Card>
      </div>

      {/* Actions Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <div className="flex gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Buscar rutinas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-64"
            />
          </div>
          <Select value={filterDifficulty} onValueChange={setFilterDifficulty}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Dificultad" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas</SelectItem>
              <SelectItem value="beginner">Principiante</SelectItem>
              <SelectItem value="intermediate">Intermedio</SelectItem>
              <SelectItem value="advanced">Avanzado</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Dialog open={isAddWorkoutOpen} onOpenChange={setIsAddWorkoutOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nueva Rutina
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Crear Nueva Rutina</DialogTitle>
              <DialogDescription>Define los detalles de la nueva rutina de entrenamiento</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="workoutName">Nombre de la Rutina</Label>
                <Input id="workoutName" placeholder="Ej: Entrenamiento de Fuerza" />
              </div>
              <div>
                <Label htmlFor="workoutDescription">Descripción</Label>
                <Textarea id="workoutDescription" placeholder="Describe la rutina..." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="difficulty">Dificultad</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="beginner">Principiante</SelectItem>
                      <SelectItem value="intermediate">Intermedio</SelectItem>
                      <SelectItem value="advanced">Avanzado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="duration">Duración (min)</Label>
                  <Input id="duration" type="number" placeholder="45" />
                </div>
              </div>
              <div>
                <Label htmlFor="targetMuscles">Grupos Musculares (separados por coma)</Label>
                <Input id="targetMuscles" placeholder="Pecho, Tríceps, Hombros" />
              </div>
              <div>
                <Label htmlFor="equipment">Equipo Necesario (separado por coma)</Label>
                <Input id="equipment" placeholder="Mancuernas, Banco, Barra" />
              </div>
              <div>
                <Label htmlFor="instructions">Instrucciones</Label>
                <Textarea id="instructions" placeholder="Instrucciones detalladas de la rutina..." rows={3} />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsAddWorkoutOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={() => setIsAddWorkoutOpen(false)}>Crear Rutina</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Workouts Table */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Rutinas</CardTitle>
          <CardDescription>
            {filteredWorkouts.length} rutina{filteredWorkouts.length !== 1 ? "s" : ""} encontrada
            {filteredWorkouts.length !== 1 ? "s" : ""}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Rutina</TableHead>
                <TableHead>Dificultad</TableHead>
                <TableHead>Duración</TableHead>
                <TableHead>Grupos Musculares</TableHead>
                <TableHead>Equipo</TableHead>
                <TableHead>Asignaciones</TableHead>
                <TableHead>Creado por</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredWorkouts.map((workout) => (
                <TableRow key={workout.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{workout.name}</p>
                      <p className="text-sm text-muted-foreground">{workout.description}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getDifficultyColor(workout.difficulty)}>
                      {workout.difficulty === "beginner"
                        ? "Principiante"
                        : workout.difficulty === "intermediate"
                          ? "Intermedio"
                          : "Avanzado"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      {workout.duration} min
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="max-w-xs">
                      {workout.targetMuscles.slice(0, 2).map((muscle, index) => (
                        <Badge key={index} variant="outline" className="mr-1 mb-1 text-xs">
                          {muscle}
                        </Badge>
                      ))}
                      {workout.targetMuscles.length > 2 && (
                        <span className="text-xs text-muted-foreground">+{workout.targetMuscles.length - 2}</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="max-w-xs">
                      {workout.equipment.slice(0, 2).map((item, index) => (
                        <p key={index} className="text-sm text-muted-foreground">
                          • {item}
                        </p>
                      ))}
                      {workout.equipment.length > 2 && (
                        <p className="text-sm text-muted-foreground">+{workout.equipment.length - 2} más...</p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Target className="h-4 w-4 text-muted-foreground" />
                      {workout.assignedUsers}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">{workout.createdBy}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
