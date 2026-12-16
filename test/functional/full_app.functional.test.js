const request = require('supertest');
const app = require('../../app');

describe('Accès aux routes Express', () => {
  it.each([
    ['get', '/api/ads'],
    ['post', '/api/ads'],
    ['delete', '/api/ads/1'],
    ['post', '/api/ads/1/register'],
    ['get', '/api/ads/1/registrations'],
    ['get', '/api/my-ads'],
    ['get', '/api/users/me'],
  ])('protège %s %s sans jeton', async (method, path) => {
    await request(app)[method](path).expect(401);
  });

  it('refuse un jeton invalide', async () => {
    await request(app).get('/api/ads').set('Authorization', 'Bearer invalide').expect(401);
  });

  it('garde la racine, la connexion et l’inscription accessibles', async () => {
    await request(app).get('/').expect(200);
    await request(app).post('/api/auth/login').send({}).expect(400);
    await request(app).post('/api/auth/register').send({}).expect(400);
  });
});
