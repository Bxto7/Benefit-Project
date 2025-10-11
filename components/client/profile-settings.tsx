// File: components/client/profile-settings.tsx

"use client"

import { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { User, Mail, Phone, Calendar, MapPin, Target, Save, Camera, Lock, Loader2 } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

// --- TIPOS DE DATOS DEL PERFIL ---
type ProfileData = {
    first_name: string;
    last_name: string;
    email: string;
    phone: string | null;
    date_of_birth: string | null;
    gender: 'male' | 'female' | 'other' | '' | null;
    address: string | null;
    emergency_contact_name: string | null;
    emergency_contact_phone: string | null;
    // 🚨 Los campos de fitness deben inicializarse aquí si no se reciben:
    fitness_goals: string | null; 
    medical_conditions: string | null;
    profile_image_url: string | null;
    status: 'active' | 'inactive';
};

// --- DATOS INICIALES POR DEFECTO ---
const defaultProfileData: ProfileData = {
    first_name: "",
    last_name: "",
    email: "",
    phone: null,
    date_of_birth: null,
    gender: null,
    address: null,
    emergency_contact_name: null,
    emergency_contact_phone: null,
    fitness_goals: null,
    medical_conditions: null,
    profile_image_url: null,
    status: 'inactive',
};

const DEFAULT_AVATAR_PATH = "/placeholder-user.jpg"; 

// --- FUNCIÓN DE SUBIDA DE IMAGEN SIMULADA ---
const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, setProfile: React.Dispatch<React.SetStateAction<ProfileData>>) => {
    const file = e.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
            setProfile((prev) => ({ 
                ...prev, 
                profile_image_url: reader.result as string 
            }));
            alert("Foto de perfil subida exitosamente (Simulado).");
        };
        reader.readAsDataURL(file);
    }
};

// --- COMPONENTE PRINCIPAL ---
export function ProfileSettings({ userId }: { userId: number }) {
  const [isEditing, setIsEditing] = useState(false)
  const [profile, setProfile] = useState<ProfileData>(defaultProfileData)
  const [isLoading, setIsLoading] = useState(true);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

  // Función para cargar los datos del usuario desde la API
  const fetchProfileData = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/users/${userId}`);
      if (!response.ok) {
        throw new Error("Error al cargar los datos del perfil");
      }
      const data: any = await response.json(); 
      
      setProfile({
          // 🚨 CORRECCIÓN: Usar data.first_name y data.last_name del objeto de la API
          first_name: data.first_name || '',
          last_name: data.last_name || '',
          email: data.email || '',
          phone: data.phone || null,
          date_of_birth: data.date_of_birth ? data.date_of_birth.split('T')[0] : null, 
          gender: data.gender || null,
          address: data.address || null,
          emergency_contact_name: data.emergency_contact_name || null,
          emergency_contact_phone: data.emergency_contact_phone || null,
          // ... (el resto de los campos siguen) ...
          fitness_goals: null, 
          medical_conditions: null,
          profile_image_url: data.profile_image || null, // Usamos u.profile_image del SQL/route.ts]
          status: data.is_membership_active ? 'active' : 'inactive', 
      });
      
    } catch (error) {
      console.error("Error fetching profile data:", error);
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchProfileData();
  }, [fetchProfileData]);

  const handleSave = async () => {
    setIsEditing(false);
    
    try {
        // Enviar SOLO los campos que el backend espera
        const profileToSave = {
            first_name: profile.first_name,
            last_name: profile.last_name,
            email: profile.email,
            phone: profile.phone,
            gender: profile.gender,
            date_of_birth: profile.date_of_birth,
            address: profile.address,
            emergency_contact_name: profile.emergency_contact_name,
            emergency_contact_phone: profile.emergency_contact_phone,
            profile_image_url: profile.profile_image_url
            // No enviamos fitness_goals/medical_conditions ya que el PUT de la API ya no los espera.
        };

        const response = await fetch(`/api/users/${userId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(profileToSave), 
        });
        
        const data = await response.json();

        if (response.ok) {
            alert(data.message || "Perfil guardado con éxito.");
            fetchProfileData();
        } else {
            alert(`Error al guardar perfil: ${data.message || 'Error desconocido'}`);
            setIsEditing(true); 
        }
    } catch (error) {
        alert("Error de conexión al guardar el perfil.");
    }
  }

  // Usamos e.target.id para mapear dinámicamente
  const handleInputChange = (field: keyof ProfileData, value: string) => {
    setProfile((prev) => ({
      ...prev,
      [field]: value,
    }))
  }
  
  // --- Formulario de Cambio de Contraseña (Real) ---
  const ChangePasswordForm = () => {
      const [oldPassword, setOldPassword] = useState("");
      const [newPassword, setNewPassword] = useState("");
      const [isSubmitting, setIsSubmitting] = useState(false);

      const handleSubmit = async (e: React.FormEvent) => {
          e.preventDefault();
          setIsSubmitting(true);
          
          try {
              const response = await fetch(`/api/users/${userId}`, {
                  method: 'PATCH', 
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ oldPassword, newPassword }),
              });

              const data = await response.json();

              if (response.ok) {
                  alert("Contraseña cambiada con éxito.");
                  setIsPasswordModalOpen(false);
                  setOldPassword('');
                  setNewPassword('');
              } else {
                  alert(`Error al cambiar contraseña: ${data.message}`);
              }
          } catch (error) {
              alert("Error de conexión al cambiar la contraseña.");
          } finally {
              setIsSubmitting(false);
          }
      };

      return (
          <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                  <Label htmlFor="oldPassword">Contraseña Actual</Label>
                  <Input id="oldPassword" type="password" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} required disabled={isSubmitting} />
              </div>
              <div>
                  <Label htmlFor="newPassword">Nueva Contraseña</Label>
                  <Input id="newPassword" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={8} disabled={isSubmitting} />
              </div>
              <div className="flex justify-end pt-2">
                  <Button type="submit" disabled={isSubmitting}>
                      {isSubmitting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Lock className="h-4 w-4 mr-2" />} 
                      {isSubmitting ? "Cambiando..." : "Cambiar Contraseña"}
                  </Button>
              </div>
          </form>
      );
  };

  if (isLoading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin text-primary" /> <span className="ml-2">Cargando perfil...</span></div>
  }

  // Determinar la fuente de la imagen y el texto de la insignia
  const profileImageSrc = profile.profile_image_url || DEFAULT_AVATAR_PATH;
  const badgeText = profile.status === 'active' ? 'Miembro Activo' : 'Membresía Inactiva';
  const badgeVariant = profile.status === 'active' ? 'default' : 'secondary';
  
  const firstNameDisplay = profile.first_name || 'Usuario';
  const lastNameDisplay = profile.last_name || 'Invitado';
  const fullName = `${firstNameDisplay} ${lastNameDisplay}`;


  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Mi Perfil</h2>
        <p className="text-muted-foreground">Gestiona tu información personal y preferencias (User ID: {userId})</p>
      </div>

      {/* Profile Header and Edit Button */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-6">
            
            {/* --- SECCIÓN DE FOTO DE PERFIL --- */}
            <div className="relative group/avatar">
              <Avatar className="w-24 h-24 border-4 border-background shadow-lg">
                <AvatarImage src={profileImageSrc} alt={`@${profile.first_name}`} className="object-cover" />
                <AvatarFallback>{profile.first_name[0]}{profile.last_name[0]}</AvatarFallback>
              </Avatar>
              
              {isEditing && (
                <>
                  <Input
                    id="file-upload"
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, setProfile)}
                    className="absolute inset-0 size-full cursor-pointer opacity-0"
                  />
                  <Label htmlFor="file-upload" className="absolute inset-0 size-full flex items-center justify-center bg-black/50 rounded-full cursor-pointer opacity-0 transition-opacity group-hover/avatar:opacity-100">
                    <Camera className="h-5 w-5 text-white" />
                  </Label>
                </>
              )}
            </div>
            
            <div className="flex-1">
              <h3 className="text-2xl font-bold">{fullName}</h3>
              <p className="text-muted-foreground">{profile.email}</p>
              <Badge variant={badgeVariant} className="mt-2">{badgeText}</Badge>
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

      {/* --- INFORMACIÓN PERSONAL --- */}
      <Card>
        <CardHeader>
          <CardTitle>Información Personal</CardTitle>
          <CardDescription>Edita tu información básica de contacto y demográfica.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Nombre y Apellido */}
            <div><Label htmlFor="first_name">Nombre</Label><Input id="first_name" value={profile.first_name} onChange={(e) => handleInputChange(e.target.id as keyof ProfileData, e.target.value)} disabled={!isEditing} required /></div>
            <div><Label htmlFor="last_name">Apellido</Label><Input id="last_name" value={profile.last_name} onChange={(e) => handleInputChange(e.target.id as keyof ProfileData, e.target.value)} disabled={!isEditing} required /></div>
            
            {/* Email y Teléfono */}
            <div><Label htmlFor="email">Email</Label><div className="relative"><Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" /><Input id="email" type="email" value={profile.email} onChange={(e) => handleInputChange(e.target.id as keyof ProfileData, e.target.value)} disabled={!isEditing} className="pl-10" required /></div></div>
            <div><Label htmlFor="phone">Teléfono</Label><div className="relative"><Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" /><Input id="phone" value={profile.phone || ''} onChange={(e) => handleInputChange(e.target.id as keyof ProfileData, e.target.value)} disabled={!isEditing} className="pl-10" /></div></div>
            
            {/* Fecha de Nacimiento y Género */}
            <div><Label htmlFor="date_of_birth">Fecha de Nacimiento</Label><div className="relative"><Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" /><Input id="date_of_birth" type="date" value={profile.date_of_birth || ''} onChange={(e) => handleInputChange(e.target.id as keyof ProfileData, e.target.value)} disabled={!isEditing} className="pl-10" /></div></div>
            <div><Label htmlFor="gender">Género</Label><Select value={profile.gender || ''} onValueChange={(value) => handleInputChange("gender", value)} disabled={!isEditing}><SelectTrigger><SelectValue placeholder="Seleccionar género" /></SelectTrigger><SelectContent><SelectItem value="male">Masculino</SelectItem><SelectItem value="female">Femenino</SelectItem><SelectItem value="other">Otro</SelectItem></SelectContent></Select></div>
          </div>
          <div><Label htmlFor="address">Dirección</Label><div className="relative"><MapPin className="absolute left-3 top-3 text-muted-foreground h-4 w-4" /><Textarea id="address" value={profile.address || ''} onChange={(e) => handleInputChange(e.target.id as keyof ProfileData, e.target.value)} disabled={!isEditing} className="pl-10" rows={2} /></div></div>
        </CardContent>
      </Card>

      {/* --- CONTACTO DE EMERGENCIA --- */}
      <Card>
        <CardHeader><CardTitle>Contacto de Emergencia</CardTitle><CardDescription>Información de contacto en caso de emergencia</CardDescription></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div><Label htmlFor="emergency_contact_name">Nombre del Contacto</Label><Input id="emergency_contact_name" value={profile.emergency_contact_name || ''} onChange={(e) => handleInputChange(e.target.id as keyof ProfileData, e.target.value)} disabled={!isEditing} /></div>
            <div><Label htmlFor="emergency_contact_phone">Teléfono del Contacto</Label><Input id="emergency_contact_phone" value={profile.emergency_contact_phone || ''} onChange={(e) => handleInputChange(e.target.id as keyof ProfileData, e.target.value)} disabled={!isEditing} /></div>
          </div>
        </CardContent>
      </Card>

      {/* --- INFORMACIÓN DE FITNESS (temporalmente deshabilitada) --- */}
      <Card>
        <CardHeader><CardTitle>Información de Fitness</CardTitle><CardDescription>Tus objetivos y condiciones médicas relevantes</CardDescription></CardHeader>
        <CardContent className="space-y-4">
          <div><Label htmlFor="fitness_goals">Objetivos de Fitness</Label><div className="relative"><Target className="absolute left-3 top-3 text-muted-foreground h-4 w-4" /><Textarea id="fitness_goals" value={profile.fitness_goals || ''} onChange={(e) => handleInputChange(e.target.id as keyof ProfileData, e.target.value)} disabled={true} className="pl-10" rows={3} placeholder="Describe tus objetivos de fitness..." /></div></div>
          <div><Label htmlFor="medical_conditions">Condiciones Médicas</Label><Textarea id="medical_conditions" value={profile.medical_conditions || ''} onChange={(e) => handleInputChange(e.target.id as keyof ProfileData, e.target.value)} disabled={true} rows={3} placeholder="Menciona cualquier condición médica relevante..." /></div>
        </CardContent>
      </Card>

      {/* --- CONFIGURACIÓN DE CUENTA (Contraseña) --- */}
      <Card>
        <CardHeader><CardTitle>Configuración de Cuenta</CardTitle><CardDescription>Gestiona tu seguridad.</CardDescription></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium">Cambiar Contraseña</h4>
              <p className="text-sm text-muted-foreground">Actualiza tu contraseña para mantener la seguridad.</p>
            </div>
            <Dialog open={isPasswordModalOpen} onOpenChange={setIsPasswordModalOpen}>
                <DialogTrigger asChild>
                    <Button variant="outline"><Lock className="h-4 w-4 mr-2" /> Cambiar Contraseña</Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Cambiar Contraseña</DialogTitle>
                        <DialogDescription>Ingresa tu contraseña actual y la nueva contraseña.</DialogDescription>
                    </DialogHeader>
                    <ChangePasswordForm />
                </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}