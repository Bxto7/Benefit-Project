"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { UserPlus, Search, Edit, Trash2, Eye } from "lucide-react";

// Definimos un tipo más completo para el usuario
type User = {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  role: 'client' | 'trainer' | 'admin';
  status: 'active' | 'inactive' | 'suspended';
  // Campos adicionales para la vista de detalles
  date_of_birth?: string;
  address?: string;
};

// --- NUEVO: Formulario reutilizable para Crear y Editar ---
// Le pasamos los datos iniciales si estamos editando
const UserForm = ({ onSave, onCancel, initialData }: { onSave: (user: any) => void, onCancel: () => void, initialData?: User | null }) => {
  // El estado del formulario se inicializa con los datos del usuario a editar, o vacío si es para crear
  const [formData, setFormData] = useState({
    id: initialData?.id || undefined,
    first_name: initialData?.first_name || "",
    last_name: initialData?.last_name || "",
    email: initialData?.email || "",
    phone: initialData?.phone || "",
    role: initialData?.role || "client",
    status: initialData?.status || "active",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleSelectChange = (field: 'role' | 'status', value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="first_name">Nombre</Label>
          <Input id="first_name" value={formData.first_name} onChange={handleChange} required />
        </div>
        <div>
          <Label htmlFor="last_name">Apellido</Label>
          <Input id="last_name" value={formData.last_name} onChange={handleChange} required />
        </div>
      </div>
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" value={formData.email} onChange={handleChange} required />
      </div>
      <div>
        <Label htmlFor="phone">Teléfono</Label>
        <Input id="phone" value={formData.phone} onChange={handleChange} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="role">Rol</Label>
          <Select value={formData.role} onValueChange={(value) => handleSelectChange('role', value)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="client">Cliente</SelectItem>
              <SelectItem value="trainer">Entrenador</SelectItem>
              <SelectItem value="admin">Administrador</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="status">Estado</Label>
          <Select value={formData.status} onValueChange={(value) => handleSelectChange('status', value)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Activo</SelectItem>
              <SelectItem value="inactive">Inactivo</SelectItem>
              <SelectItem value="suspended">Suspendido</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>Cancelar</Button>
        <Button type="submit">Guardar Cambios</Button>
      </div>
    </form>
  );
};


export function UserManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  
  // --- NUEVOS ESTADOS para manejar los modales de Ver y Editar ---
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/users');
      const data = await response.json();
      setUsers(data);
    } catch (error) { console.error("Error al obtener usuarios:", error); }
    finally { setIsLoading(false); }
  };
  
  // --- NUEVA FUNCIÓN: Se ejecuta al hacer clic en el botón de Ver (<Eye />) ---
  const handleViewClick = async (userId: number) => {
    try {
        const response = await fetch(`/api/users/${userId}`);
        if(response.ok) {
            const userData = await response.json();
            setSelectedUser(userData);
            setIsViewOpen(true);
        }
    } catch (error) {
        console.error("Error al obtener detalles del usuario:", error);
    }
  };

  // --- NUEVA FUNCIÓN: Se ejecuta al hacer clic en el botón de Editar (<Edit />) ---
  const handleEditClick = async (userId: number) => {
    try {
        const response = await fetch(`/api/users/${userId}`);
        if(response.ok) {
            const userData = await response.json();
            setSelectedUser(userData);
            setIsEditOpen(true);
        }
    } catch (error) {
        console.error("Error al obtener detalles del usuario para editar:", error);
    }
  };

  // --- NUEVA FUNCIÓN: Se ejecuta al guardar el formulario de edición ---
  const handleUpdateUser = async (userData: User) => {
    if (!userData.id) return;
    try {
        const response = await fetch(`/api/users/${userData.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });
        if(response.ok) {
            setIsEditOpen(false);
            setSelectedUser(null);
            fetchUsers(); // Recargamos la lista para ver los cambios
        } else {
            const error = await response.json();
            alert(`Error al actualizar: ${error.message}`);
        }
    } catch (error) {
        console.error("Error de red al actualizar usuario:", error);
    }
  };

  // La función de eliminar sigue igual
  const handleDeleteUser = async (userId: number) => {
    if (!confirm("¿Estás seguro de que deseas eliminar este usuario?")) return;
    try {
      const response = await fetch(`/api/users/${userId}`, { method: 'DELETE' });
      if (response.ok) {
        setUsers(currentUsers => currentUsers.filter(user => user.id !== userId));
      } else {
        alert("Error al eliminar el usuario.");
      }
    } catch (error) {
      console.error("Error de red al eliminar:", error);
    }
  };
  
  // Lógica de filtrado (no cambia)
  const filteredUsers = users.filter((user) => {
    const fullName = `${user.first_name} ${user.last_name}`.toLowerCase();
    const matchesSearch = fullName.includes(searchTerm.toLowerCase()) || user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === "all" || user.role === filterRole;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Gestión de Usuarios</h2>
        <p className="text-muted-foreground">Administra todos los usuarios del sistema</p>
      </div>
      
      {/* ... (La barra de búsqueda y filtros no cambia) ... */}

      <Card>
        <CardHeader>
          <CardTitle>Lista de Usuarios</CardTitle>
          <CardDescription>{isLoading ? "Cargando..." : `${filteredUsers.length} usuario(s) encontrado(s)`}</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Usuario</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Rol</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={5} className="text-center h-24">Cargando usuarios...</TableCell></TableRow>
              ) : (
                filteredUsers.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">{user.first_name} {user.last_name}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell><Badge variant="outline">{user.role}</Badge></TableCell>
                    <TableCell><Badge variant={user.status === 'active' ? 'default' : 'secondary'}>{user.status}</Badge></TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-2 justify-end">
                        {/* 👇 Conectamos los botones a las nuevas funciones 👇 */}
                        <Button variant="ghost" size="icon" onClick={() => handleViewClick(user.id)}><Eye className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleEditClick(user.id)}><Edit className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteUser(user.id)}><Trash2 className="h-4 w-4" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* --- NUEVO: Modal para Ver Detalles del Usuario --- */}
      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Detalles de Usuario</DialogTitle>
            </DialogHeader>
            {selectedUser && (
                <div className="space-y-2">
                    <p><strong>ID:</strong> {selectedUser.id}</p>
                    <p><strong>Nombre:</strong> {selectedUser.first_name} {selectedUser.last_name}</p>
                    <p><strong>Email:</strong> {selectedUser.email}</p>
                    <p><strong>Teléfono:</strong> {selectedUser.phone || 'No especificado'}</p>
                    <p><strong>Rol:</strong> <Badge variant="outline">{selectedUser.role}</Badge></p>
                    <p><strong>Estado:</strong> <Badge variant={selectedUser.status === 'active' ? 'default' : 'secondary'}>{selectedUser.status}</Badge></p>
                </div>
            )}
        </DialogContent>
      </Dialog>
      
      {/* --- NUEVO: Modal para Editar Usuario --- */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Editar Usuario</DialogTitle>
                <DialogDescription>Modifica los datos del usuario y guarda los cambios.</DialogDescription>
            </DialogHeader>
            <UserForm 
                onSave={handleUpdateUser} 
                onCancel={() => setIsEditOpen(false)} 
                initialData={selectedUser} 
            />
        </DialogContent>
      </Dialog>
    </div>
  );
}