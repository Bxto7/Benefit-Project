// File: app/api/products/route.ts

import { type NextRequest, NextResponse } from "next/server";
import { executeQuery } from "@/lib/mysql";

export async function GET() {
  try {
    const products = await executeQuery(
      `SELECT p.*, c.name as category_name 
       FROM store_products p 
       LEFT JOIN store_categories c ON p.category_id = c.id`, 
      []
    );
    
    // --> Chivato 1: Esto aparecerá en la terminal de tu servidor (VS Code).
    console.log("API /api/products: Datos extraídos de la BD:", products);

    return NextResponse.json(products);
  } catch (error: any) {
    // --> Chivato 2: Si hay un error de base de datos, lo veremos aquí.
    console.error("ERROR en API /api/products:", error);
    return NextResponse.json({ message: `Error en la base de datos: ${error.message}` }, { status: 500 });
  }
}

// ... El resto del archivo (la función POST) no necesita cambios ...
export async function POST(request: NextRequest) {
  try {
    const { name, description, price, stock_quantity, category_id } = await request.json();
    //... (código de validación)
    const result = await executeQuery(
      `INSERT INTO store_products (name, description, price, stock_quantity, category_id, status) VALUES (?, ?, ?, ?, ?, 'active')`,
      [name, description, price, stock_quantity, category_id]
    );
    return NextResponse.json({ message: "Producto creado" }, { status: 201 });
  } catch (error) {
    console.error("Error al crear producto:", error);
    return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
  }
}