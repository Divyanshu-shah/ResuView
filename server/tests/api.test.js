const request = require('supertest');
const app = require('../src/index');

describe('Health Check', () => {
    it('GET /api/health should return 200', async () => {
        const res = await request(app).get('/api/health');
        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.message).toContain('running');
    });
});

describe('Auth Routes', () => {
    describe('POST /api/v1/auth/register', () => {
        it('should reject registration with missing fields', async () => {
            const res = await request(app)
                .post('/api/v1/auth/register')
                .send({ email: 'test@example.com' });
            expect(res.statusCode).toBe(400);
            expect(res.body.success).toBe(false);
        });

        it('should reject registration with invalid email', async () => {
            const res = await request(app)
                .post('/api/v1/auth/register')
                .send({
                    name: 'Test User',
                    email: 'invalid-email',
                    password: 'Test@1234',
                    confirmPassword: 'Test@1234',
                });
            expect(res.statusCode).toBe(400);
        });

        it('should reject registration with weak password', async () => {
            const res = await request(app)
                .post('/api/v1/auth/register')
                .send({
                    name: 'Test User',
                    email: 'test@example.com',
                    password: '12345678',
                    confirmPassword: '12345678',
                });
            expect(res.statusCode).toBe(400);
        });
    });

    describe('POST /api/v1/auth/login', () => {
        it('should reject login with missing credentials', async () => {
            const res = await request(app)
                .post('/api/v1/auth/login')
                .send({});
            expect(res.statusCode).toBe(400);
        });

        it('should reject login with invalid credentials', async () => {
            const res = await request(app)
                .post('/api/v1/auth/login')
                .send({
                    email: 'nonexistent@example.com',
                    password: 'WrongPass@123',
                });
            expect([400, 401]).toContain(res.statusCode);
        });
    });
});

describe('Protected Routes', () => {
    it('should reject unauthenticated access to /api/v1/interviews', async () => {
        const res = await request(app).get('/api/v1/interviews');
        expect(res.statusCode).toBe(401);
    });

    it('should reject unauthenticated access to /api/v1/resumes', async () => {
        const res = await request(app).get('/api/v1/resumes');
        expect(res.statusCode).toBe(401);
    });

    it('should reject unauthenticated access to /api/v1/analytics/dashboard', async () => {
        const res = await request(app).get('/api/v1/analytics/dashboard');
        expect(res.statusCode).toBe(401);
    });

    it('should reject unauthenticated access to /api/v1/users/profile', async () => {
        const res = await request(app).get('/api/v1/users/profile');
        expect(res.statusCode).toBe(401);
    });
});

describe('Contact Route', () => {
    it('POST /api/v1/contact should validate input', async () => {
        const res = await request(app)
            .post('/api/v1/contact')
            .send({ name: 'A' });
        expect(res.statusCode).toBe(400);
    });

    it('POST /api/v1/contact should accept valid input', async () => {
        const res = await request(app)
            .post('/api/v1/contact')
            .send({
                name: 'Test User',
                email: 'test@example.com',
                subject: 'Test inquiry',
                message: 'This is a test message from the automated test suite.',
            });
        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
    });
});

describe('404 Handler', () => {
    it('should return 404 for unknown routes', async () => {
        const res = await request(app).get('/api/v1/nonexistent-route');
        expect(res.statusCode).toBe(404);
    });
});
