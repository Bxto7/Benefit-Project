"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { User, Mail, Phone, Calendar, MapPin, Target, Save, Camera } from "lucide-react"

export function ProfileSettings() {
  const [isEditing, setIsEditing] = useState(false)

  // Mock user profile data
  const [profile, setProfile] = useState({
    firstName: "Alex",
    lastName: "Cueva Ricse",
    email: "client@benefit.com",
    phone: "+1234567890",
    dateOfBirth: "1990-05-15",
    gender: "female",
    address: "123 Main St, Ciudad, País",
    emergencyContactName: "John Client",
    emergencyContactPhone: "+1234567891",
    fitnessGoals: "Perder peso y ganar músculo",
    medicalConditions: "Ninguna",
    profileImage: "/alex.png",
  })

  const handleSave = () => {
    setIsEditing(false)
    // Here you would typically save to the backend
    console.log("Profile saved:", profile)
  }

  const handleInputChange = (field: string, value: string) => {
    setProfile((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Mi Perfil</h2>
        <p className="text-muted-foreground">Gestiona tu información personal y preferencias</p>
      </div>

      {/* Profile Header */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-6">
            <div className="relative">
              <img
                src={profile.profileImage || "/placeholder.svg"}
                alt="Foto de perfil"
                className="w-24 h-24 rounded-full object-cover border-4 border-background shadow-lg"
              />
              {isEditing && (
                <Button size="sm" className="absolute -bottom-2 -right-2 rounded-full w-8 h-8 p-0">
                  <Camera className="h-4 w-4" />
                </Button>
              )}
            </div>
            <div className="flex-1">
              <h3 className="text-2xl font-bold">
                {profile.firstName} {profile.lastName}
              </h3>
              <p className="text-muted-foreground">{profile.email}</p>
              <div className="flex gap-2 mt-2">
                <Badge className="bg-green-100 text-green-800">Miembro Premium</Badge>
                <Badge variant="outline">Activo desde Enero 2024</Badge>
              </div>
            </div>
            <div>
              {!isEditing ? (
                <Button onClick={() => setIsEditing(true)}>
                  <User className="h-4 w-4 mr-2" />
                  Editar Perfil
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setIsEditing(false)}>
                    Cancelar
                  </Button>
                  <Button onClick={handleSave}>
                    <Save className="h-4 w-4 mr-2" />
                    Guardar
                  </Button>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Personal Information */}
      <Card>
        <CardHeader>
          <CardTitle>Información Personal</CardTitle>
          <CardDescription>Tu información básica y datos de contacto</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="firstName">Nombre</Label>
              <Input
                id="firstName"
                value={profile.firstName}
                onChange={(e) => handleInputChange("firstName", e.target.value)}
                disabled={!isEditing}
              />
            </div>
            <div>
              <Label htmlFor="lastName">Apellido</Label>
              <Input
                id="lastName"
                value={profile.lastName}
                onChange={(e) => handleInputChange("lastName", e.target.value)}
                disabled={!isEditing}
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  id="email"
                  type="email"
                  value={profile.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  disabled={!isEditing}
                  className="pl-10"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="phone">Teléfono</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  id="phone"
                  value={profile.phone}
                  onChange={(e) => handleInputChange("phone", e.target.value)}
                  disabled={!isEditing}
                  className="pl-10"
                />
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="dateOfBirth">Fecha de Nacimiento</Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  id="dateOfBirth"
                  type="date"
                  value={profile.dateOfBirth}
                  onChange={(e) => handleInputChange("dateOfBirth", e.target.value)}
                  disabled={!isEditing}
                  className="pl-10"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="gender">Género</Label>
              <Select
                value={profile.gender}
                onValueChange={(value) => handleInputChange("gender", value)}
                disabled={!isEditing}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar género" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Masculino</SelectItem>
                  <SelectItem value="female">Femenino</SelectItem>
                  <SelectItem value="other">Otro</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="address">Dirección</Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3 text-muted-foreground h-4 w-4" />
              <Textarea
                id="address"
                value={profile.address}
                onChange={(e) => handleInputChange("address", e.target.value)}
                disabled={!isEditing}
                className="pl-10"
                rows={2}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Emergency Contact */}
      <Card>
        <CardHeader>
          <CardTitle>Contacto de Emergencia</CardTitle>
          <CardDescription>Información de contacto en caso de emergencia</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="emergencyContactName">Nombre del Contacto</Label>
              <Input
                id="emergencyContactName"
                value={profile.emergencyContactName}
                onChange={(e) => handleInputChange("emergencyContactName", e.target.value)}
                disabled={!isEditing}
              />
            </div>
            <div>
              <Label htmlFor="emergencyContactPhone">Teléfono del Contacto</Label>
              <Input
                id="emergencyContactPhone"
                value={profile.emergencyContactPhone}
                onChange={(e) => handleInputChange("emergencyContactPhone", e.target.value)}
                disabled={!isEditing}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Fitness Information */}
      <Card>
        <CardHeader>
          <CardTitle>Información de Fitness</CardTitle>
          <CardDescription>Tus objetivos y condiciones médicas relevantes</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="fitnessGoals">Objetivos de Fitness</Label>
            <div className="relative">
              <Target className="absolute left-3 top-3 text-muted-foreground h-4 w-4" />
              <Textarea
                id="fitnessGoals"
                value={profile.fitnessGoals}
                onChange={(e) => handleInputChange("fitnessGoals", e.target.value)}
                disabled={!isEditing}
                className="pl-10"
                rows={3}
                placeholder="Describe tus objetivos de fitness..."
              />
            </div>
          </div>

          <div>
            <Label htmlFor="medicalConditions">Condiciones Médicas</Label>
            <Textarea
              id="medicalConditions"
              value={profile.medicalConditions}
              onChange={(e) => handleInputChange("medicalConditions", e.target.value)}
              disabled={!isEditing}
              rows={3}
              placeholder="Menciona cualquier condición médica relevante..."
            />
          </div>
        </CardContent>
      </Card>

      {/* Account Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Configuración de Cuenta</CardTitle>
          <CardDescription>Configuraciones de seguridad y privacidad</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium">Cambiar Contraseña</h4>
              <p className="text-sm text-muted-foreground">Actualiza tu contraseña regularmente</p>
            </div>
            <Button variant="outline">Cambiar Contraseña</Button>
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium">Notificaciones por Email</h4>
              <p className="text-sm text-muted-foreground">Recibe actualizaciones sobre tu membresía</p>
            </div>
            <Button variant="outline">Configurar</Button>
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium">Privacidad de Datos</h4>
              <p className="text-sm text-muted-foreground">Gestiona cómo se usan tus datos</p>
            </div>
            <Button variant="outline">Ver Configuración</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
