"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Minus, Edit, Trash2 } from "lucide-react";

// --- FUNCIÓN PARA FORMATEAR MONEDA ---
const formatCurrency = (value: number) => {
  if (typeof value !== 'number') return "S/ 0.00";
  return new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN" }).format(value);
};

// --- TIPOS DE DATOS ---
type Product = {
  id: number; name: string; description: string; price: number; stock_quantity: number; min_stock_level: number; category_name: string; image: string;
};

// --- DATOS SIMULADOS (NUESTRA "BASE DE DATOS" TEMPORAL) ---
const initialMockProducts: Product[] = [
    { id: 1, name: "Proteína Whey Premium", description: "Proteína de alta calidad", price: 189.99, stock_quantity: 25, min_stock_level: 10, category_name: "Suplementos", image: "/protein-powder.jpg" },
    { id: 2, name: "Creatina Monohidrato", description: "Creatina pura para fuerza", price: 79.99, stock_quantity: 5, min_stock_level: 10, category_name: "Suplementos", image: "/creatine-supplement.jpg" },
    { id: 3, name: "Camiseta Deportiva BENEFIT", description: "Cómoda para entrenar", price: 45.00, stock_quantity: 50, min_stock_level: 20, category_name: "Ropa", image: "/gym-t-shirt.jpg" },
    { id: 4, name: "Botella de Agua Premium", description: "Libre de BPA", price: 35.50, stock_quantity: 30, min_stock_level: 15, category_name: "Accesorios", image: "/reusable-water-bottle.png" },
];

// --- FORMULARIO REUTILIZABLE ---
const ProductForm = ({ onSave, onCancel, initialData }: { onSave: (product: any) => void; onCancel: () => void; initialData?: Product | null; }) => {
  const [formData, setFormData] = useState({
    name: initialData?.name || "",
    description: initialData?.description || "",
    price: initialData?.price || "",
    stock_quantity: initialData?.stock_quantity || "",
    category_name: initialData?.category_name || "Suplementos",
  });
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setFormData(prev => ({ ...prev, [e.target.id]: e.target.value }));
  const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); onSave({ ...initialData, ...formData, price: parseFloat(String(formData.price)), stock_quantity: parseInt(String(formData.stock_quantity), 10) }); };
  return (
    <form onSubmit={handleSubmit} className="space-y-4 pt-4">
        <div><Label htmlFor="name">Nombre</Label><Input id="name" value={formData.name} onChange={handleChange} required /></div>
        <div className="grid grid-cols-2 gap-4">
            <div><Label htmlFor="price">Precio (S/)</Label><Input id="price" type="number" step="0.01" value={formData.price} onChange={handleChange} required /></div>
            <div><Label htmlFor="stock_quantity">Stock</Label><Input id="stock_quantity" type="number" value={formData.stock_quantity} onChange={handleChange} required /></div>
        </div>
        <div><Label htmlFor="description">Descripción</Label><Textarea id="description" value={formData.description} onChange={handleChange} /></div>
        <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={onCancel}>Cancelar</Button><Button type="submit">Guardar</Button></div>
    </form>
  );
};

// --- COMPONENTE PRINCIPAL ---
export function StoreManagement() {
  const [products, setProducts] = useState<Product[]>(initialMockProducts);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // --- FUNCIONES INTERACTIVAS ---
  const handleStockChange = (productId: number, amount: number) => {
    setProducts(currentProducts => currentProducts.map(p => p.id === productId ? { ...p, stock_quantity: Math.max(0, p.stock_quantity + amount) } : p));
  };

  const handleSaveProduct = (productData: Product) => {
    if (selectedProduct) { // Editar
      setProducts(currentProducts => currentProducts.map(p => p.id === selectedProduct.id ? productData : p));
    } else { // Crear
      const newProduct = { ...productData, id: Date.now(), image: "/placeholder.jpg" };
      setProducts(currentProducts => [newProduct, ...currentProducts]);
    }
    handleCloseForm();
  };

  const handleDeleteProduct = (productId: number) => {
    if (confirm("¿Estás seguro de que quieres eliminar este producto?")) {
      setProducts(currentProducts => currentProducts.filter(p => p.id !== productId));
    }
  };

  const handleOpenForm = (product: Product | null) => { setSelectedProduct(product); setIsFormOpen(true); };
  const handleCloseForm = () => { setIsFormOpen(false); setSelectedProduct(null); };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Gestión de Tienda</h2>
        <p className="text-muted-foreground">Administra el inventario de productos (versión simulada).</p>
      </div>
      <div className="flex justify-end"><Button onClick={() => handleOpenForm(null)}><Plus className="h-4 w-4 mr-2" />Nuevo Producto</Button></div>
      <Card>
        <CardHeader><CardTitle>Inventario de Productos</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow><TableHead>Producto</TableHead><TableHead>Categoría</TableHead><TableHead>Precio</TableHead><TableHead className="w-[150px]">Stock</TableHead><TableHead className="text-right">Acciones</TableHead></TableRow></TableHeader>
            <TableBody>
              {products.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center h-24">No hay productos para mostrar.</TableCell></TableRow>
              ) : (
                products.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell className="font-medium flex items-center gap-4">
                      <img src={product.image} alt={product.name} className="h-10 w-10 object-cover rounded-md" />
                      {product.name}
                    </TableCell>
                    <TableCell><Badge variant="outline">{product.category_name}</Badge></TableCell>
                    <TableCell>{formatCurrency(product.price)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="icon" className="h-6 w-6" onClick={() => handleStockChange(product.id, -1)}><Minus className="h-3 w-3" /></Button>
                        <span className="font-mono text-sm w-8 text-center">{product.stock_quantity}</span>
                        <Button variant="outline" size="icon" className="h-6 w-6" onClick={() => handleStockChange(product.id, 1)}><Plus className="h-3 w-3" /></Button>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-2 justify-end">
                        <Button variant="ghost" size="icon" onClick={() => handleOpenForm(product)}><Edit className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteProduct(product.id)}><Trash2 className="h-4 w-4" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{selectedProduct ? 'Editar Producto' : 'Crear Producto'}</DialogTitle></DialogHeader>
          <ProductForm onSave={handleSaveProduct} onCancel={handleCloseForm} initialData={selectedProduct} />
        </DialogContent>
      </Dialog>
    </div>
  );
}