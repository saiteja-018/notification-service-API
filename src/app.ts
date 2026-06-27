import express, { Express } from 'express';
import { NotificationController } from './controllers/NotificationController';
import { validateNotification } from './middlewares/validateRequest';
import { errorHandler } from './middlewares/errorHandler';

const app: Express = express();
app.use(express.json());

const controller = new NotificationController();

// Routes
app.post('/api/notifications', validateNotification, controller.createNotification);
app.get('/api/notifications', controller.getNotifications);
app.get('/health', (req, res) => { res.status(200).send('OK'); });

// 404 handler
app.use((req, res, next) => {
  res.status(404).json({ error: 'Not Found' });
});

// Error handler
app.use(errorHandler);

export default app;
