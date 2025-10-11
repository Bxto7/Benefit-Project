// File: app/api/users/[id]/route.ts

import { type NextRequest, NextResponse } from "next/server";
import { executeQuery } from "@/lib/mysql";
import bcrypt from "bcryptjs"; 
import { toNullable } from "@/lib/utils"; // <<< AÑADIDO: Importar toNullable >>>

// 🚨 Se elimina la definición local de toNullable ya que se importa de "@/lib/utils"

/**
 * MANEJADOR GET: Obtener un usuario específico por su ID y su estado de membresía activa.
 */
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    
    // Consulta con los campos correctos (first_name, last_name, profile_image)
    const query = `
      SELECT 
        u.id, u.first_name, u.last_name, u.email, u.phone, u.role, u.status, 
        u.date_of_birth, u.address, u.emergency_contact_name, u.emergency_contact_phone,
        u.profile_image AS profile_image_url, u.gender
        ,CASE WHEN um.id IS NOT NULL THEN TRUE ELSE FALSE END AS is_membership_active
      FROM users u
      LEFT JOIN user_memberships um 
        ON u.id = um.user_id 
        AND um.status = 'active' 
        AND um.payment_status = 'paid'
      WHERE u.id = ?
      LIMIT 1
    `;

    const users = (await executeQuery(query, [id])) as any[];

    if (users.length === 0) {
      return NextResponse.json({ message: "Usuario no encontrado" }, { status: 404 });
    }
    
    const userData = users[0];
    userData.is_membership_active = userData.is_membership_active === 1;

    return NextResponse.json(userData);
  } catch (error: any) {
    console.error(`Error al obtener usuario ${params.id}:`, error);
    // Este mensaje de error interno puede ser el que ve en el log
    return NextResponse.json({ message: `Error interno del servidor: ${error.sqlMessage || error.message}` }, { status: 500 });
  }
}

/**
 * MANEJADOR PUT: Actualizar datos personales (SIN campos de fitness en SQL).
 */
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const body = await request.json();
    const { 
      first_name, last_name, email, phone, gender, date_of_birth, address, 
      emergency_contact_name, emergency_contact_phone, 
      profile_image_url
      // Se ignoran otros campos no mapeados a la DB
    } = body;
    
    // Validación de campos obligatorios
    if (!first_name || !last_name || !email) {
        return NextResponse.json({ message: "Nombre, apellido y email son obligatorios." }, { status: 400 });
    }

    const updateValues = [
        first_name,
        last_name,
        email,
        toNullable(phone), // Usando toNullable importado
        toNullable(gender),
        toNullable(date_of_birth),
        toNullable(address),
        toNullable(emergency_contact_name),
        toNullable(emergency_contact_phone),
        toNullable(profile_image_url),
        id
    ];

    // Consulta de actualización
    await executeQuery(
      `UPDATE users SET 
       first_name = ?, last_name = ?, email = ?, phone = ?, gender = ?, date_of_birth = ?, address = ?,
       emergency_contact_name = ?, emergency_contact_phone = ?, 
       profile_image = ?
       WHERE id = ?`,
      updateValues
    );

    return NextResponse.json({ message: "Perfil actualizado exitosamente" });
  } catch (error: any) {
    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ message: "El correo electrónico ya está en uso por otro usuario." }, { status: 409 });
    }
    console.error(`Error al actualizar perfil del usuario ${params.id}:`, error);
    return NextResponse.json({ message: `Error interno del servidor: ${error.sqlMessage || error.message}` }, { status: 500 });
  }
}

/**
 * MANEJADOR PATCH: Actualizar contraseña del usuario (se mantiene igual)
 */
export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const { oldPassword, newPassword } = await request.json();
    // ... (El resto de la lógica de PATCH es correcto) ...

    if (!oldPassword || !newPassword || newPassword.length < 8) {
      return NextResponse.json({ message: "La nueva contraseña debe tener al menos 8 caracteres y no estar vacía." }, { status: 400 });
    }

    // 1. Obtener hash de contraseña actual
    const users = (await executeQuery('SELECT password_hash FROM users WHERE id = ?', [id])) as any[];
    if (users.length === 0) {
      return NextResponse.json({ message: "Usuario no encontrado." }, { status: 404 });
    }
    const currentHash = users[0].password_hash;

    // 2. Validar contraseña antigua
    const isValidPassword = await bcrypt.compare(oldPassword, currentHash);
    if (!isValidPassword) {
      return NextResponse.json({ message: "La contraseña actual es incorrecta." }, { status: 401 }); // No autorizado
    }

    // 3. Generar nuevo hash
    const newHashedPassword = await bcrypt.hash(newPassword, 10);

    // 4. Actualizar contraseña
    await executeQuery("UPDATE users SET password_hash = ? WHERE id = ?", [newHashedPassword, id]);

    return NextResponse.json({ message: "Contraseña actualizada exitosamente." });

  } catch (error: any) {
    console.error(`Error al actualizar la contraseña del usuario ${params.id}:`, error);
    return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
  }
}