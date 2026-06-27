import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';

const notificationSchema = z.object({
  recipient: z.string().min(1, 'Recipient is required'),
  type: z.enum(['email', 'sms']),
  subject: z.string().optional(),
  body: z.string().min(1, 'Body is required'),
}).refine(data => {
  if (data.type === 'email' && !data.subject) {
    return false;
  }
  return true;
}, {
  message: "Subject is required when type is 'email'",
  path: ['subject']
});

export const validateNotification = (req: Request, res: Response, next: NextFunction): void => {
  try {
    req.body = notificationSchema.parse(req.body);
    next();
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        message: 'Validation failed',
        errors: error.issues
      });
      return;
    }
    next(error);
  }
};
