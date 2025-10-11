// File: app/api/auth/google-register/route.ts (AJUSTADO PARA CAMPOS NULL)

import { type NextRequest, NextResponse } from "next/server";
import { OAuth2Client } from 'google-auth-library'; 
import { executeQuery } from "@/lib/mysql"; 
import bcrypt from "bcryptjs"; 
import jwt from "jsonwebtoken"; 

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
const JWT_SECRET = process.env.JWT_SECRET; 

const client = new OAuth2Client(GOOGLE_CLIENT_ID);

/**
 * Función auxiliar para verificar el token y obtener los datos del usuario de Google
 * Nota: Google proporciona 'given_name', 'family_name' y a veces solo 'name'.
 */
async function verifyGoogleToken(token: string) {
    if (!GOOGLE_CLIENT_ID) throw new Error("GOOGLE_CLIENT_ID no está configurado.");
    
    try {
        const ticket = await client.verifyIdToken({
            idToken: token,
            audience: GOOGLE_CLIENT_ID,
        });
        const payload = ticket.getPayload();
        
        if (!payload || !payload.email) throw new Error("Token inválido o incompleto.");

        // Intentamos obtener nombres separados. Si no están, usamos el campo 'name' y lo dividimos.
        let firstName = payload.given_name;
        let lastName = payload.family_name;

        if (!firstName || !lastName) {
            const nameParts = (payload.name || payload.email.split('@')[0]).split(' ');
            firstName = nameParts[0];
            lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';
        }

        return {
            email: payload.email,
            firstName: firstName || payload.email.split('@')[0],
            lastName: lastName || '',
            profileImage: payload.picture
        };
    } catch (error) {
        console.error("Verificación de token de Google fallida:", error);
        return null;
    }
}

/**
 * MANEJADOR POST: Inicia sesión o registra al usuario usando el token de Google.
 */
export async function POST(request: NextRequest) {
    try {
        const { token } = await request.json();
        const googleUser = await verifyGoogleToken(token);

        if (!googleUser) {
            return NextResponse.json({ message: "Token de Google inválido o expirado" }, { status: 401 });
        }

        // <-- [NUEVO] 1. Inicializar la bandera de nuevo usuario
        let isNewUser = false;

        // 2. Buscar al usuario en tu base de datos por email
        const users = (await executeQuery('SELECT id, first_name, last_name, email, role, status, profile_image FROM users WHERE email = ?', [googleUser.email])) as any[];
        let user: any = users[0];

        if (!user) {
            // 3. REGISTRO NUEVO: Si no existe, créalo como 'client'
            
            // Creamos un hash de contraseña placeholder para satisfacer el campo NOT NULL
            const temporaryHashedPassword = await bcrypt.hash(Math.random().toString(36), 10);
            
            const result = await executeQuery(
                `INSERT INTO users (first_name, last_name, email, password_hash, role, status, profile_image) 
                 VALUES (?, ?, ?, ?, 'client', 'active', ?)`,
                [googleUser.firstName, googleUser.lastName, googleUser.email, temporaryHashedPassword, googleUser.profileImage]
            );
            
            // Simula el objeto de usuario recién creado
            const insertId = (result as any).insertId;
            user = { 
                id: insertId, 
                first_name: googleUser.firstName, 
                last_name: googleUser.lastName,
                email: googleUser.email, 
                role: 'client',
                status: 'active',
                profile_image: googleUser.profileImage
            };
            
            // <-- [CLAVE] La cuenta fue creada
            isNewUser = true;
            
        } // ... (Si el usuario ya existe, isNewUser permanece en 'false' por defecto)

        // 4. Crear tu propio token JWT de sesión
        if (!JWT_SECRET) {
             return NextResponse.json({ message: "JWT_SECRET no configurado." }, { status: 500 });
        }

        const appToken = jwt.sign(
            { userId: user.id, email: user.email, role: user.role },
            JWT_SECRET,
            { expiresIn: "24h" }
        );

        // 5. Devolver respuesta
        const { password_hash, ...userWithoutPassword } = user;

        return NextResponse.json({
            message: "Login/Registro con Google exitoso",
            user: userWithoutPassword,
            token: appToken,
            isNewUser: isNewUser, // <-- [CLAVE] Enviamos el estado al frontend
        });

    } catch (error) {
        console.error("Error en el backend de Google Auth:", error);
        return NextResponse.json({ message: "Error interno del servidor durante la autenticación." }, { status: 500 });
    }
}