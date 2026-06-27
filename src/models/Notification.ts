import { Schema, model, Document } from 'mongoose';
import { INotification, NotificationType } from './types';

export interface NotificationDocument extends Omit<INotification, 'id'>, Document {}

const NotificationSchema = new Schema<NotificationDocument>({
  recipient: { type: String, required: true },
  type: { type: String, enum: Object.values(NotificationType), required: true },
  subject: { type: String },
  body: { type: String, required: true },
  status: { type: String, enum: ['pending', 'sent', 'failed'], default: 'pending' },
}, { timestamps: true });

// Transform _id to id in JSON output
NotificationSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: function (doc, ret: Record<string, any>) {
    ret.id = ret._id;
    delete ret._id;
  }
});

export const NotificationModel = model<NotificationDocument>('Notification', NotificationSchema);
