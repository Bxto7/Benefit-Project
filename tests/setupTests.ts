import '@testing-library/jest-dom';

// =============================================================================
// FIX CRÍTICO: Definir Web Primitives para Next.js API Routes en JSDOM
// Esto resuelve el error "TypeError: Response.json is not a function".
// =============================================================================

// Mock de Request
global.Request = class MockRequest {
    json: jest.Mock<any, any, any>;
    text: jest.Mock<any, any, any>;
    headers: any;
    method: any;
    url: any;
    constructor(input: any, init?: any) {
        this.json = jest.fn().mockResolvedValue(init?.body || input);
        this.text = jest.fn().mockResolvedValue(JSON.stringify(init?.body || input));
        
        this.headers = init?.headers || new Headers();
        this.method = init?.method || 'POST';
        this.url = input?.url || 'http://localhost/';
    }
} as any;

// Mock de Response (INCLUYENDO EL MÉTODO ESTÁTICO .json())
global.Response = class MockResponse {
    body: any;
    status: any;
    headers: any;
    json: jest.Mock<any, any, any>;
    constructor(body: any, init?: any) {
        this.body = body;
        this.status = init?.status || 200;
        this.headers = init?.headers || new Map();
        this.json = jest.fn().mockResolvedValue(body);
    }
    // FIX CLAVE: Añadir el método estático .json() que NextResponse.json() llama
    static json(data: any, init?: any) {
        return new MockResponse(data, init);
    }
} as any;

// Mock de Headers
global.Headers = class MockHeaders extends Map {
    append(key: string, value: string) { this.set(key, value); }
} as any;

// --- CÓDIGO PRE-EXISTENTE DE MOCKEO DE NEXT.JS ---
jest.mock('next/navigation', () => {
    const actual = jest.requireActual('next/navigation');
    return {
        ...actual,
        useRouter: () => ({
        push: jest.fn(), replace: jest.fn(), refresh: jest.fn(),
        back: jest.fn(), forward: jest.fn(), prefetch: jest.fn(),
        }),
        useSearchParams: () => ({ 
            get: jest.fn(() => null),
        }),
        usePathname: jest.fn(() => '/mock-path'), 
    };
});

// (opcional) si tu UI usa matchMedia:
Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
        matches: false, media: query, onchange: null,
        addListener: jest.fn(), removeListener: jest.fn(),
        addEventListener: jest.fn(), removeEventListener: jest.fn(),
        dispatchEvent: jest.fn(),
    }),
});