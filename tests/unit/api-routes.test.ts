/// <reference types="jest" />

// =============================================================================
// MOCKS DE LIBRERÍAS (Permiten la carga del archivo de prueba)
// =============================================================================

// 1. Mockear Módulo de Base de Datos (@/lib/mysql)
import { executeQuery, getConnection } from '@/lib/mysql'; 
jest.mock('@/lib/mysql', () => ({
    executeQuery: jest.fn(),
    getConnection: jest.fn(),
}));


// 2. Mockear Librería de Encriptación (bcryptjs) - FIX para TypeError
const mockBcrypt = {
    // Definimos las funciones mockeables aquí.
    hash: jest.fn((password) => Promise.resolve(`hashed_${password}`)),
    compare: jest.fn((plain, hashed) => Promise.resolve(plain === 'correct_password')),
};

jest.mock('bcryptjs', () => ({
    __esModule: true, // Crucial para la compatibilidad con ES Modules
    default: mockBcrypt, // Mocks la exportación por defecto (usada en las rutas de API)
    ...mockBcrypt,       // Mocks las exportaciones nombradas (por si acaso)
}));


// 3. Mockear Google Auth Library
import { OAuth2Client } from 'google-auth-library';
import { NextResponse } from 'next/server';
jest.mock('google-auth-library', () => {
    const mockVerifyIdToken = jest.fn(() => ({
        getPayload: () => ({
            email: 'google@test.com',
            given_name: 'Google',
            family_name: 'User',
            name: 'Google User',
            picture: 'http://test.com/img.jpg'
        }),
    }));
    const mockOAuth2Client = jest.fn(() => ({
        verifyIdToken: mockVerifyIdToken,
    }));
    return {
        OAuth2Client: mockOAuth2Client,
    };
});


// --- UTILIDAD PARA CREAR OBJETOS DE SOLICITUD SIMULADOS ---
function mockRequest(method: string, body?: any) {
    return {
        method,
        json: jest.fn().mockResolvedValue(body),
        url: 'http://localhost/', 
        text: jest.fn().mockResolvedValue(JSON.stringify(body))
    } as any;
}


// =============================================================================
// PRUEBAS PRINCIPALES (Usando Carga Dinámica)
// =============================================================================

describe('API Routes - White Box Tests', () => {
    // Declaración de handlers para carga dinámica
    let RegisterPOST: any;
    let BookingPOST: any;
    let UserPatch: any;
    let SubscribePOST: any;
    
    beforeAll(() => {
        // Carga dinámica (runtime) de los módulos de ruta después de los mocks globales.
        const Register = require('@/app/api/users/route');
        const Bookings = require('@/app/api/bookings/route');
        const User = require('@/app/api/users/[id]/route');
        const Subscribe = require('@/app/api/client/subscribe/route');
        
        RegisterPOST = Register.POST;
        BookingPOST = Bookings.POST;
        UserPatch = User.PATCH;
        SubscribePOST = Subscribe.POST;
    });

    // Limpiamos los mocks antes de cada prueba.
    beforeEach(() => {
        jest.clearAllMocks();
        (executeQuery as jest.Mock).mockClear();
        
        mockBcrypt.hash.mockClear();
        mockBcrypt.compare.mockClear();
    });

    
    // ======================================================================================
    // PRUEBA 1: Validación de Registro (/api/users - POST)
    // ======================================================================================
    describe('1. API /api/users (POST) - Register Validation', () => {
        const validUser = { firstName: 'Test', lastName: 'User', email: 'test@valid.com', password: 'securepassword123', role: 'client' };

        it('1.1. Debería retornar 400 si faltan campos obligatorios', async () => {
            const invalidBody = { firstName: 'Test', lastName: 'User', email: 'test@valid.com', password: 'securepassword123' }; 
            const req = mockRequest('POST', invalidBody);
            const response = await RegisterPOST(req);

            expect(response.status).toBe(400);
            expect(executeQuery).not.toHaveBeenCalled();
        });

        it('1.2. Debería retornar 400 si la contraseña es demasiado corta (< 8)', async () => {
            const invalidBody = { ...validUser, password: 'short' }; 
            const req = mockRequest('POST', invalidBody);
            const response = await RegisterPOST(req);

            expect(response.status).toBe(400);
        });
        
        it('1.3. Debería registrar un usuario exitosamente (Ruta de Éxito)', async () => {
            (executeQuery as jest.Mock).mockResolvedValueOnce({ insertId: 1 });
            
            const req = mockRequest('POST', validUser);
            const response = await RegisterPOST(req);

            expect(response.status).toBe(201);
            expect(executeQuery).toHaveBeenCalledTimes(1);
        });
    });

    // ======================================================================================
    // PRUEBA 2: Lógica de Costo de Reservas (/api/bookings - POST)
    // ======================================================================================
    describe('2. API /api/bookings (POST) - Cost Calculation Logic', () => {
        const validBooking = { user_id: 1, facility_id: 1, booking_date: '2025-12-01', start_time: '10:00', end_time: '12:00', notes: 'Entrenamiento' };
        const mockFacilityRate = 40.00; 

        it('2.1. Debería calcular el costo total correctamente (2 horas * 40 = 80.00)', async () => {
            (executeQuery as jest.Mock)
                .mockResolvedValueOnce([{ hourly_rate: mockFacilityRate, id: 1 }])
                .mockResolvedValueOnce({ insertId: 10 });
            
            const req = mockRequest('POST', validBooking);
            const response = await BookingPOST(req);
            
            expect(response.status).toBe(201);
            expect(executeQuery).toHaveBeenCalledWith(
                expect.stringContaining("INSERT INTO bookings"),
                expect.arrayContaining([expect.anything(), expect.anything(), expect.anything(), expect.anything(), expect.anything(), 80.00, validBooking.notes])
            );
        });

        it('2.2. Debería retornar 400 si la hora de fin es anterior a la de inicio (Ruta de Fallo)', async () => {
            const invalidTimeBooking = { ...validBooking, start_time: '12:00', end_time: '10:00' };
            
            (executeQuery as jest.Mock).mockResolvedValueOnce([{ hourly_rate: mockFacilityRate }]);
            
            const req = mockRequest('POST', invalidTimeBooking);
            const response = await BookingPOST(req);

            expect(response.status).toBe(400);
            const body = await response.json();
            expect(body.message).toContain("La hora de fin debe ser posterior a la hora de inicio");
        });
    });

    // ======================================================================================
    // PRUEBA 3: Lógica de Cambio de Contraseña (/api/users/[id] - PATCH)
    // ======================================================================================
    describe('3. API /api/users/[id] (PATCH) - Password Change', () => {
        const userId = '1';
        const validBody = { oldPassword: 'correct_password', newPassword: 'newsecurepassword' };
        
        it('3.1. Debería retornar 401 si la contraseña actual es incorrecta (Ruta de Fallo)', async () => {
            (executeQuery as jest.Mock).mockResolvedValueOnce([{ password_hash: 'old_hash' }]);
            mockBcrypt.compare.mockResolvedValueOnce(false); 
            
            const req = mockRequest('PATCH', validBody);
            const response = await UserPatch(req, { params: { id: userId } });

            expect(response.status).toBe(401);
            const body = await response.json();
            expect(body.message).toContain("La contraseña actual es incorrecta.");
        });
        
        it('3.2. Debería actualizar la contraseña exitosamente (Ruta de Éxito)', async () => {
            (executeQuery as jest.Mock).mockResolvedValueOnce([{ password_hash: 'old_hash' }]);
            mockBcrypt.compare.mockResolvedValueOnce(true); 
            (executeQuery as jest.Mock).mockResolvedValueOnce({}); 

            const req = mockRequest('PATCH', validBody);
            const response = await UserPatch(req, { params: { id: userId } });

            expect(response.status).toBe(200);
            expect(executeQuery).toHaveBeenCalledWith(
                expect.stringContaining("UPDATE users SET password_hash = ? WHERE id = ?"),
                [expect.stringContaining('hashed_newsecurepassword'), userId]
            );
        });
    });

    // ======================================================================================
    // PRUEBA 4: Lógica de Suscripción (/api/client/subscribe)
    // ======================================================================================
    describe('4. API /api/client/subscribe (POST) - Conditional Subscription Logic', () => {
        const userId = 1;
        const planId = 3;
        const newSubscription = { userId, planId };
        
        it('4.1. Debería crear una suscripción INMEDIATA si no hay membresía activa', async () => {
            // Simular que NO hay membresía activa 
            (executeQuery as jest.Mock).mockResolvedValueOnce([[]]); 
            // Simular el INSERT
            (executeQuery as jest.Mock).mockResolvedValueOnce({}); 

            const req = mockRequest('POST', newSubscription);
            const response = await SubscribePOST(req);
            
            // Verificamos el status
            expect(response.status).toBe(200);
            
            // Verificar el INSERT: debe usar CURDATE() y 'paid'
            const insertCall = (executeQuery as jest.Mock).mock.calls[2];
            
            // CORRECCIÓN FINAL: Verifica que la consulta contenga "CURDATE()"
            expect(insertCall[0]).toContain("CURDATE()"); 
            
            expect(insertCall[1][3]).toBe('paid'); 
        });

        it('4.2. Debería PROGRAMAR una renovación si ya existe una membresía activa', async () => {
            const endDate = new Date('2025-01-31T05:00:00.000Z');
            
            // 1. Simular que SÍ hay membresía activa 
            (executeQuery as jest.Mock).mockResolvedValueOnce([[{ end_date: endDate }]]);
            // 2. Simular el INSERT
            (executeQuery as jest.Mock).mockResolvedValueOnce({}); 

            const req = mockRequest('POST', newSubscription);
            const response = await SubscribePOST(req);
            
            expect(response.status).toBe(200);
            
            // Verificar el INSERT: debe usar DATE_ADD y 'pending'
            const insertCall = (executeQuery as jest.Mock).mock.calls[2];
            expect(insertCall[0]).toContain("DATE_ADD(");
            expect(insertCall[1][3]).toBe('pending');
        });
    });
});