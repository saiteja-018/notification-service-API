import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../../src/app';
import { NotificationModel } from '../../src/models/Notification';
import { NotificationType } from '../../src/models/types';

describe('Notification API Integration Tests', () => {
  let mongoServer: MongoMemoryServer;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  afterEach(async () => {
    await NotificationModel.deleteMany({});
  });

  describe('POST /api/notifications', () => {
    it('should create an email notification successfully', async () => {
      const payload = {
        recipient: 'user@example.com',
        type: 'email',
        subject: 'Welcome',
        body: 'Thanks for signing up!'
      };

      const response = await request(app)
        .post('/api/notifications')
        .send(payload)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.status).toBe('sent');
      expect(response.body.recipient).toBe(payload.recipient);

      // Verify db
      const doc = await NotificationModel.findById(response.body.id);
      expect(doc).not.toBeNull();
      expect(doc?.status).toBe('sent');
    });

    it('should return 400 if validation fails (missing body)', async () => {
      const payload = {
        recipient: 'user@example.com',
        type: 'email',
        subject: 'Welcome'
      };

      const response = await request(app)
        .post('/api/notifications')
        .send(payload)
        .expect(400);

      expect(response.body).toHaveProperty('errors');
      expect(response.body.message).toBe('Validation failed');
      
      const count = await NotificationModel.countDocuments();
      expect(count).toBe(0);
    });

    it('should return 400 if type is email but subject is missing', async () => {
      const payload = {
        recipient: 'user@example.com',
        type: 'email',
        body: 'Hello'
      };

      const response = await request(app)
        .post('/api/notifications')
        .send(payload)
        .expect(400);

      expect(response.body.errors[0].message).toBe("Subject is required when type is 'email'");
    });
  });

  describe('GET /api/notifications', () => {
    it('should return paginated notifications', async () => {
      // Seed db
      await NotificationModel.create({
        recipient: '1', type: NotificationType.SMS, body: '1'
      });
      await NotificationModel.create({
        recipient: '2', type: NotificationType.SMS, body: '2'
      });
      await NotificationModel.create({
        recipient: '3', type: NotificationType.SMS, body: '3'
      });

      const response = await request(app)
        .get('/api/notifications?page=1&limit=2')
        .expect(200);

      expect(response.body.data.length).toBe(2);
      expect(response.body.totalItems).toBe(3);
      expect(response.body.totalPages).toBe(2);
    });
  });

  describe('Error Handling', () => {
    it('should return 404 for unknown routes', async () => {
      await request(app).get('/api/unknown').expect(404);
    });

    it('should handle internal errors in POST gracefully', async () => {
      jest.spyOn(NotificationModel.prototype, 'save').mockImplementationOnce(() => {
        throw new Error('Database connection failed');
      });
      
      const response = await request(app)
        .post('/api/notifications')
        .send({ recipient: '1', type: 'sms', body: '1' })
        .expect(500);

      expect(response.body.message).toBe('An unexpected error occurred');
    });

    it('should handle internal errors in GET gracefully', async () => {
      jest.spyOn(NotificationModel, 'countDocuments').mockImplementationOnce(() => {
        throw new Error('Database connection failed');
      });
      
      const response = await request(app)
        .get('/api/notifications')
        .expect(500);

      expect(response.body.message).toBe('An unexpected error occurred');
    });
  });
});
