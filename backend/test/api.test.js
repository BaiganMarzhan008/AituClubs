const request = require('supertest');
const { expect } = require('chai');
const app = require('../server');

describe('Aitu Clubs - Кешенді API Интеграциялық Тесттері', function() {
  this.timeout(20000); 

  let authToken = '';
  let testUserId = null;
  let testClubId = null;
  let testEventId = null;
  
  const uniqueId = Date.now();
  const testUser = {
    name: `Test User ${uniqueId}`,
    email: `test_${uniqueId}@aitu.edu.kz`,
    password: 'Password123!'
  };

  const testClub = {
    name: `Test Club ${uniqueId}`,
    description: 'Бұл автоматты тестілеу кезінде құрылған клуб',
    photoUrl: 'https://example.com/photo.jpg'
  };

  describe('1. Жүйелік маршруттар', function() {
    it('GET /api/unknown - Табылмаған маршрут үшін 404 қайтаруы тиіс', async function() {
      const res = await request(app).get('/api/this-route-does-not-exist');
      expect(res.status).to.equal(404);
    });
  });

  describe('2. Auth API (Авторизация)', function() {
    it('POST /api/auth/register - Жаңа пайдаланушыны тіркеу (201)', async function() {
      const res = await request(app)
        .post('/api/auth/register')
        .send(testUser);
      expect(res.status).to.be.oneOf([200, 201]);
    });

    it('POST /api/auth/register - Бар пайдаланушыны қайта тіркемеу (400)', async function() {
      const res = await request(app)
        .post('/api/auth/register')
        .send(testUser);
      expect(res.status).to.equal(400);
    });

    it('POST /api/auth/login - Дұрыс емес құпия сөзбен кіргізбеу (401)', async function() {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: testUser.email, password: 'WrongPassword!' });
      expect(res.status).to.equal(401);
    });

    it('POST /api/auth/login - Жүйеге сәтті кіру және Токен алу (200)', async function() {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: testUser.email, password: testUser.password });
      
      expect(res.status).to.equal(200);
      expect(res.body).to.have.property('token');
      expect(res.body).to.have.property('id');
      
      authToken = res.body.token;
      testUserId = res.body.id;
    });

    it('POST /api/auth/login - Бос деректер жібергенде сервер құламауы тиіс (500/400)', async function() {
      const res = await request(app).post('/api/auth/login').send({});
      expect(res.status).to.be.oneOf([400, 500, 404]);
    });
  });

  describe('3. Users API (Пайдаланушы профилі)', function() {
    it('GET /api/users/profile - Токенсіз кіруге рұқсат бермеу (401/403)', async function() {
      const res = await request(app).get('/api/users/profile');
      expect(res.status).to.be.oneOf([401, 403]);
    });

    it('GET /api/users/profile - Өз профилін сәтті алу (200)', async function() {
      const res = await request(app)
        .get('/api/users/profile')
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(res.status).to.equal(200);
      expect(res.body).to.have.property('email', testUser.email);
    });
  });

  describe('4. Clubs API (Клубтарды басқару)', function() {
    it('GET /api/clubs - Клубтар тізімін алу (200)', async function() {
      const res = await request(app).get('/api/clubs');
      expect(res.status).to.equal(200);
      expect(res.body).to.be.an('array');
    });

    it('POST /api/clubs - Жаңа клуб құру (201 немесе 403)', async function() {
      const res = await request(app)
        .post('/api/clubs')
        .set('Authorization', `Bearer ${authToken}`)
        .send(testClub);
      
      expect(res.status).to.be.oneOf([200, 201, 403]);
      
      if (res.status === 200 || res.status === 201) {
        testClubId = res.body.id || res.body.club?.id || res.body.data?.id;
      }
    });

    it('GET /api/clubs/:id - Белгілі бір клубты алу (200/404)', async function() {
      if (!testClubId) this.skip();
      const res = await request(app).get(`/api/clubs/${testClubId}`);
      expect(res.status).to.equal(200);
    });
  });

  describe('5. Applications API (Өтініштер)', function() {
    it('POST /api/applications - Клубқа қосылуға өтініш жіберу (200/201)', async function() {
      if (!testClubId) this.skip();
      const res = await request(app)
        .post('/api/applications')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ clubId: testClubId });
      
      expect(res.status).to.be.oneOf([200, 201]);
    });

    it('GET /api/applications/my-applications - Өз өтініштерін көру (200)', async function() {
      const res = await request(app)
        .get('/api/applications/my-applications')
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(res.status).to.equal(200);
      expect(res.body).to.be.an('array');
    });
  });

  describe('6. Events API (Хабарландырулар)', function() {
    it('POST /api/events - Жаңа хабарландыру жариялау (200/201)', async function() {
      if (!testClubId) this.skip();
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          clubId: testClubId,
          title: 'Тесттік Жиналыс',
          description: 'Бұл тестілеу кезінде құрылған хабарландыру',
          date: new Date().toISOString()
        });
      
      expect(res.status).to.be.oneOf([200, 201]);
      testEventId = res.body.id;
    });

    it('GET /api/events/club/:id - Клубтың хабарландыруларын оқу (200)', async function() {
      if (!testClubId) this.skip();
      const res = await request(app)
        .get(`/api/events/club/${testClubId}`)
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(res.status).to.equal(200);
      expect(res.body).to.be.an('array');
    });
  });

  describe('7. Messages API (Жалпы чат)', function() {
    it('POST /api/messages - Чатқа хабарлама жазу (200/201)', async function() {
      if (!testClubId) this.skip();
      const res = await request(app)
        .post('/api/messages')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          clubId: testClubId,
          content: 'Сәлем! Бұл автоматты тестілеу хабарламасы.'
        });
      
      expect(res.status).to.be.oneOf([200, 201]);
    });

    it('GET /api/messages/club/:id - Клубтың чатын оқу (200)', async function() {
      if (!testClubId) this.skip();
      const res = await request(app)
        .get(`/api/messages/club/${testClubId}`)
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(res.status).to.equal(200);
      expect(res.body).to.be.an('array');
    });
  });

  describe('8. Өшіру және Тазалау (Cleanup)', function() {
    it('DELETE /api/events/:id - Хабарландыруды өшіру (200)', async function() {
      if (!testEventId) this.skip();
      const res = await request(app)
        .delete(`/api/events/${testEventId}`)
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(res.status).to.be.oneOf([200, 204]);
    });

    it('DELETE /api/clubs/:id - Құрылған клубты өшіру (200)', async function() {
      if (!testClubId) this.skip();
      const res = await request(app)
        .delete(`/api/clubs/${testClubId}`)
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(res.status).to.be.oneOf([200, 204]);
    });
  });

});