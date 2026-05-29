const request = require('supertest');
const app = require('../src/app');

describe('GET /', () => {
  it('should return 200 with welcome message', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe('Welcome to the Node.js Demo App!');
    expect(res.body.endpoints).toBeDefined();
  });
});

describe('GET /health', () => {
  it('should return 200 with healthy status', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('healthy');
    expect(res.body.uptime).toBeGreaterThanOrEqual(0);
    expect(res.body.timestamp).toBeDefined();
  });
});

describe('GET /greet/:name', () => {
  it('should return a greeting for a valid name', async () => {
    const res = await request(app).get('/greet/Alice');
    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe('Hello, Alice! 👋');
  });
});

describe('POST /calculate', () => {
  it('should add two numbers', async () => {
    const res = await request(app)
      .post('/calculate')
      .send({ a: 10, b: 5, operation: 'add' });
    expect(res.statusCode).toBe(200);
    expect(res.body.result).toBe(15);
  });

  it('should subtract two numbers', async () => {
    const res = await request(app)
      .post('/calculate')
      .send({ a: 10, b: 5, operation: 'subtract' });
    expect(res.statusCode).toBe(200);
    expect(res.body.result).toBe(5);
  });

  it('should multiply two numbers', async () => {
    const res = await request(app)
      .post('/calculate')
      .send({ a: 4, b: 3, operation: 'multiply' });
    expect(res.statusCode).toBe(200);
    expect(res.body.result).toBe(12);
  });

  it('should divide two numbers', async () => {
    const res = await request(app)
      .post('/calculate')
      .send({ a: 10, b: 2, operation: 'divide' });
    expect(res.statusCode).toBe(200);
    expect(res.body.result).toBe(5);
  });

  it('should return 400 for division by zero', async () => {
    const res = await request(app)
      .post('/calculate')
      .send({ a: 10, b: 0, operation: 'divide' });
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe('Division by zero is not allowed');
  });

  it('should return 400 for invalid operation', async () => {
    const res = await request(app)
      .post('/calculate')
      .send({ a: 10, b: 5, operation: 'modulo' });
    expect(res.statusCode).toBe(400);
  });

  it('should return 400 for non-numeric inputs', async () => {
    const res = await request(app)
      .post('/calculate')
      .send({ a: 'foo', b: 5, operation: 'add' });
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe('Both a and b must be numbers');
  });
});

describe('Unknown routes', () => {
  it('should return 404 for unknown routes', async () => {
    const res = await request(app).get('/unknown-route');
    expect(res.statusCode).toBe(404);
    expect(res.body.error).toBe('Route not found');
  });
});
