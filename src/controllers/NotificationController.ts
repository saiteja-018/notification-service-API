import { Request, Response, NextFunction } from 'express';
import { NotificationService } from '../services/NotificationService';
import { INotificationPayload } from '../models/types';

export class NotificationController {
  private service: NotificationService;

  constructor(service: NotificationService = new NotificationService()) {
    this.service = service;
  }

  createNotification = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const payload = req.body as INotificationPayload;
      const notification = await this.service.processNotification(payload);
      res.status(201).json(notification);
    } catch (error) {
      next(error);
    }
  };

  getNotifications = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const result = await this.service.getNotifications(page, limit);
      res.status(200).json({
        data: result.data,
        totalItems: result.total,
        totalPages: Math.ceil(result.total / limit),
        currentPage: page
      });
    } catch (error) {
      next(error);
    }
  };
}
