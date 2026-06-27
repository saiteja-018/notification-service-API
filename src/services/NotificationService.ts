import { INotificationPayload, INotification } from '../models/types';
import { NotificationRepository } from '../repositories/NotificationRepository';

export class NotificationService {
  private repository: NotificationRepository;

  constructor(repository: NotificationRepository = new NotificationRepository()) {
    this.repository = repository;
  }

  async processNotification(payload: INotificationPayload): Promise<INotification> {
    // Simulate sending mechanism
    if (payload.type === 'email') {
      console.log(`[Simulation] Dispatching email via SES to: ${payload.recipient} - Subject: ${payload.subject}`);
    } else {
      console.log(`[Simulation] Dispatching SMS via Twilio to: ${payload.recipient}`);
    }

    // In a real scenario, this is where we'd await an external API call.
    // Assuming simulation success:
    const status = 'sent';

    // Persist to database
    return await this.repository.create({
      ...payload,
      status
    });
  }

  async getNotifications(page: number, limit: number) {
    return await this.repository.findPaginated(page, limit);
  }
}
