import { NextResponse, type NextRequest } from 'next/server';
import { verifyAuthToken } from '@lib/auth';

// Endpoint che richiedono autenticazione
const PROTECTED_PATHS = [
    '/api/update',
    '/api/delete',
    '/api/translate',
    '/api/admin',
    '/api/data/add', // prefisso: copre addSkill, addProject e le future add*
    '/api/files/upload',
    '/api/files/remove'
];

// Endpoint con rate limiting stringente
const RATE_LIMITED_PATHS = [
    '/api/translate',
    '/api/news',
    '/api/auth/login',
    '/api/delete',
    '/api/update',
    '/api/data',
    '/api/data/addSkill',
    '/api/files/upload',
    '/api/files/remove'
];

// Rate limiting più severo per operazioni sui file
const FILE_OPERATION_PATHS = [
    '/api/files/upload',
    '/api/files/remove',
    '/api/uploads'
];

// Rate limiting storage
const rateLimitStore = new Map<string, { count: number; reset: number }>();

function checkRateLimit(
    key: string,
    maxRequests: number = 10,
    windowMs: number = 60000
): boolean {
    const now = Date.now();
    const limit = rateLimitStore.get(key);

    if (!limit || now > limit.reset) {
        rateLimitStore.set(key, {
            count: 1,
            reset: now + windowMs,
        });
        return true;
    }

    if (limit.count >= maxRequests) {
        return false;
    }

    limit.count++;
    return true;
}

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Protezione autenticazione
    const isProtected = PROTECTED_PATHS.some((path) =>
        pathname.startsWith(path)
    );

    if (isProtected) {
        const token = request.cookies.get('auth_token')?.value;

        if (!token) {
            console.warn(`[AUTH] Tentativo accesso non autorizzato: ${pathname}`);
            return NextResponse.json(
                { error: 'Authentication required' },
                { status: 401 }
            );
        }

        const payload = await verifyAuthToken(token);

        if (!payload) {
            console.warn(`[AUTH] Token non valido per: ${pathname}`);
            return NextResponse.json(
                { error: 'Invalid or expired token' },
                { status: 401 }
            );
        }

        const requestHeaders = new Headers(request.headers);
        requestHeaders.set('x-user-id', payload.userId);
        requestHeaders.set('x-username', payload.username);

        const response = NextResponse.next({
            request: {
                headers: requestHeaders,
            },
        });

        return response;
    }

    // Rate limiting
    const isRateLimited = RATE_LIMITED_PATHS.some((path) =>
        pathname.startsWith(path)
    );

    if (isRateLimited) {
        const ip =
            request.headers.get('x-forwarded-for')?.split(',')[0] || 
            request.headers.get('x-real-ip') ||
            'unknown';
        
        const rateLimitKey = `${pathname}:${ip}`;

        let maxRequests = 30;
        const windowMs = 60000; // 1 minuto

        if (pathname.startsWith('/api/translate')) {
            maxRequests = 10;
        }

        const isFileOperation = FILE_OPERATION_PATHS.some((path) =>
            pathname.startsWith(path)
        );

        if (isFileOperation) {
            maxRequests = 20;
        }

        if (!checkRateLimit(rateLimitKey, maxRequests, windowMs)) {
            console.warn(`[RATE_LIMIT] Superato limite per IP ${ip} su ${pathname}`);
            return NextResponse.json(
                {
                    error: 'Rate limit exceeded',
                    message: `Maximum ${maxRequests} requests per minute`,
                },
                {
                    status: 429,
                    headers: {
                        'Retry-After': '60',
                        'X-RateLimit-Limit': maxRequests.toString(),
                        'X-RateLimit-Remaining': '0',
                    },
                }
            );
        }
    }

    // Validazione Content-Type per upload
    if (pathname === '/api/files/upload' && request.method === 'POST') {
        const contentType = request.headers.get('content-type') || '';
        if (!contentType.includes('multipart/form-data')) {
            console.warn(`[SECURITY] Content-Type non valido per upload: ${contentType}`);
            return NextResponse.json(
                { error: 'Invalid Content-Type for file upload' },
                { status: 400 }
            );
        }
    }

    // Validazione Content-Type per delete
    if (pathname === '/api/files/remove' && request.method === 'POST') {
        const contentType = request.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
            console.warn(`[SECURITY] Content-Type non valido per delete: ${contentType}`);
            return NextResponse.json(
                { error: 'Invalid Content-Type. Expected application/json' },
                { status: 400 }
            );
        }
    }

    const response = NextResponse.next();

    // Security headers
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('X-Frame-Options', 'DENY');
    response.headers.set('X-XSS-Protection', '1; mode=block');
    response.headers.set(
        'Referrer-Policy',
        'strict-origin-when-cross-origin'
    );
    response.headers.set(
        'Permissions-Policy', 
        'camera=(), microphone=(), geolocation=(), interest-cohort=()'
    );

    // Content Security Policy
    const cspHeader = [
        "default-src 'self'",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' data: https://fonts.gstatic.com",
        "img-src 'self' data: https://d2908q01vomqb2.cloudfront.net",
        process.env.NODE_ENV !== "production"
            ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
            : "script-src 'self' 'unsafe-inline'", 
        "object-src 'none'",
        "base-uri 'self'",   
        "form-action 'self'",    
        "frame-ancestors 'none'" 
    ].join('; ');

    response.headers.set('Content-Security-Policy', cspHeader);

    // HSTS in produzione
    if (process.env.NODE_ENV === 'production') {
        response.headers.set(
            'Strict-Transport-Security',
            'max-age=31536000; includeSubDomains; preload'
        );
    }

    return response;
}

export const config = {
    matcher: [
        '/api/:path*',
        '/((?!_next/static|_next/image|favicon.ico).*)',
    ],
};