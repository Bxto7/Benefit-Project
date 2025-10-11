"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Search, Edit, Trash2, Package, AlertTriangle } from "lucide-react";

// ✨ FUNCIÓN PARA FORMATEAR MONEDA
const formatCurrency = (value: number) => {
  if (typeof value !== 'number') return "S/ 0.00";
  return new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
  }).format(value);
};

// Se definen los tipos para los datos
type Product = {
  id: number;
  name: string;
  description: string;
  price: number;
  stock_quantity: number;
  min_stock_level: number;
  status: 'active' | 'inactive' | 'out_of_stock';
  category_id: number;
  category_name?: string;
};

type Category = {
  id: number;
  name: string;
};

// Formulario reutilizable para Crear y Editar
const ProductForm = ({ onSave, onCancel, initialData, categories }: { onSave: (product: any) => void; onCancel: () => void; initialData?: Product | null; categories: Category[] }) => {
  
  const [formData, setFormData] = useState({
    id: initialData?.id,
    name: initialData?.name || "",
    description: initialData?.description || "",
    price: initialData?.price || "",
    stock_quantity: initialData?.stock_quantity || "",
    min_stock_level: initialData?.min_stock_level || "5",
    category_id: initialData?.category_id ? String(initialData.category_id) : "",
    status: initialData?.status || 'active',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.id]: e.target.value }));
  };

  const handleSelectChange = (field: 'category_id' | 'status', value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      price: parseFloat(String(formData.price)),
      stock_quantity: parseInt(String(formData.stock_quantity), 10),
      min_stock_level: parseInt(String(formData.min_stock_level), 10),
      category_id: parseInt(String(formData.category_id), 10),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pt-4">
      <div>
        <Label htmlFor="name">Nombre del Producto</Label>
        <Input id="name" value={formData.name} onChange={handleChange} required />
      </div>
      <div>
        <Label htmlFor="category_id">Categoría</Label>
        <Select value={formData.category_id} onValueChange={(value) => handleSelectChange('category_id', value)}>
            <SelectTrigger><SelectValue placeholder="Seleccionar categoría" /></SelectTrigger>
            <SelectContent>
                {categories.map(cat => <SelectItem key={cat.id} value={String(cat.id)}>{cat.name}</SelectItem>)}
            </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Input id="price" type="number" value={formData.price} onChange={handleChange} placeholder="Precio (S/)" required />
        <Input id="stock_quantity" type="number" value={formData.stock_quantity} onChange={handleChange} placeholder="Stock Inicial" required />
      </div>
      <Textarea id="description" value={formData.description} onChange={handleChange} placeholder="Descripción del producto" />
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancelar</Button>
        <Button type="submit">{initialData ? 'Guardar Cambios' : 'Crear Producto'}</Button>
      </div>
    </form>
  );
};


export function StoreManagement() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Cargar productos y categorías desde la API
  useEffect(() => {
    const fetchAllData = async () => {
        setIsLoading(true);
        try {
            // Usaremos datos simulados para las categorías, ya que no tenemos su API
            const mockCategories: Category[] = [
                { id: 1, name: 'Suplementos' },
                { id: 2, name: 'Ropa Deportiva' },
                { id: 3, name: 'Equipos' },
                { id: 4, name: 'Accesorios' },
            ];
            setCategories(mockCategories);

            const response = await fetch('/api/products');
            if (!response.ok) {
                console.error("La API de productos falló. Código de estado:", response.status);
                setProducts([]); // Aseguramos que sea un array vacío si la API falla
                return;
            }
            const data = await response.json();
            setProducts(data);
        } catch (error) {
            console.error("Error de red al obtener productos:", error);
            setProducts([]); // Aseguramos que sea un array vacío en caso de error de red
        } finally {
            setIsLoading(false);
        }
    };
    fetchAllData();
  }, []);

  const handleOpenForm = (product: Product | null) => {
    setSelectedProduct(product);
    setIsFormOpen(true);
  };
  
  const handleCloseForm = () => {
    setIsFormOpen(false);
    setSelectedProduct(null);
  };

  const handleSaveProduct = async (productData: any) => {
    const isEditing = !!productData.id;
    const url = isEditing ? `/api/products/${productData.id}` : '/api/products';
    const method = isEditing ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(productData) });
      if (response.ok) {
        handleCloseForm();
        // Recargamos la lista para ver los cambios
        const productsRes = await fetch('/api/products');
        const data = await productsRes.json();
        setProducts(data);
      } else {
        const error = await response.json();
        alert(`Error: ${error.message}`);
      }
    } catch (error) { console.error("Error de red:", error); }
  };

  const handleDeleteProduct = async (productId: number) => {
    if (!confirm("¿Seguro que quieres eliminar este producto?")) return;
    try {
      const response = await fetch(`/api/products/${productId}`, { method: 'DELETE' });
      if (response.ok) {
        setProducts(prev => prev.filter(p => p.id !== productId));
      } else {
        alert("Error al eliminar el producto.");
      }
    } catch (error) { console.error("Error de red:", error); }
  };

  const getStockStatus = (product: Product) => {
    if (product.stock_quantity === 0) return { color: "bg-red-100 text-red-800", text: "Sin Stock" };
    if (product.stock_quantity <= product.min_stock_level) return { color: "bg-yellow-100 text-yellow-800", text: "Stock Bajo" };
    return { color: "bg-green-100 text-green-800", text: "En Stock" };
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Gestión de Tienda</h2>
        <p className="text-muted-foreground">Administra el inventario y productos de la tienda</p>
      </div>

      <div className="flex justify-end">
        <Button onClick={() => handleOpenForm(null)}><Plus className="h-4 w-4 mr-2" />Nuevo Producto</Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Inventario de Productos</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Producto</TableHead>
                <TableHead>Categoría</TableHead>
                <TableHead>Precio</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={6} className="text-center h-24">Cargando productos...</TableCell></TableRow>
              ) : products.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center h-24">No hay productos en la base de datos. Agrega uno nuevo para empezar.</TableCell></TableRow>
              ) : (
                products.map((product) => {
                  const stockStatus = getStockStatus(product);
                  const category = categories.find(c => c.id === product.category_id);
                  return (
                    <TableRow key={product.id}>
                      <TableCell className="font-medium">{product.name}</TableCell>
                      <TableCell>{product.category_name || category?.name || 'Sin Categoría'}</TableCell>
                      <TableCell>{formatCurrency(product.price)}</TableCell>
                      <TableCell>{product.stock_quantity}</TableCell>
                      <TableCell><Badge className={stockStatus.color}>{stockStatus.text}</Badge></TableCell>
                      <TableCell className="text-right">
                        <div className="flex gap-2 justify-end">
                          <Button variant="ghost" size="icon" onClick={() => handleOpenForm(product)}><Edit className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDeleteProduct(product.id)}><Trash2 className="h-4 w-4" /></Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedProduct ? 'Editar Producto' : 'Crear Producto'}</DialogTitle>
          </DialogHeader>
          <ProductForm onSave={handleSaveProduct} onCancel={handleCloseForm} initialData={selectedProduct} categories={categories} />
        </DialogContent>
      </Dialog>
    </div>
  );
}