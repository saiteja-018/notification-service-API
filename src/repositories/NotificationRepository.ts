import { NotificationModel } from '../models/Notification';
import { INotification } from '../models/types';

export class NotificationRepository {
  async create(payload: Partial<INotification>): Promise<INotification> {
    const doc = new NotificationModel(payload);
    await doc.save();
    return doc.toJSON() as unknown as INotification;
  }

  async findPaginated(page: number, limit: number): Promise<{ data: INotification[], total: number }> {
    const skip = (page - 1) * limit;
    
    const [data, total] = await Promise.all([
      NotificationModel.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      NotificationModel.countDocuments()
    ]);

    return {
      data: data.map(doc => doc.toJSON() as unknown as INotification),
      total
    };
  }
}
