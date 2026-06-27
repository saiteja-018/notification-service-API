import { NotificationService } from '../../src/services/NotificationService';
import { NotificationRepository } from '../../src/repositories/NotificationRepository';
import { NotificationType, INotificationPayload, INotification } from '../../src/models/types';

jest.mock('../../src/repositories/NotificationRepository');

describe('NotificationService', () => {
  let service: NotificationService;
  let mockRepository: jest.Mocked<NotificationRepository>;

  beforeEach(() => {
    mockRepository = new NotificationRepository() as jest.Mocked<NotificationRepository>;
    service = new NotificationService(mockRepository);
    jest.clearAllMocks();
  });

  it('should process email notification and return saved document', async () => {
    const payload: INotificationPayload = {
      recipient: 'test@example.com',
      type: NotificationType.EMAIL,
      subject: 'Hello',
      body: 'World'
    };

    const savedDoc: INotification = {
      ...payload,
      id: '123',
      status: 'sent',
      createdAt: new Date()
    };

    mockRepository.create.mockResolvedValue(savedDoc);

    const result = await service.processNotification(payload);

    expect(mockRepository.create).toHaveBeenCalledTimes(1);
    expect(mockRepository.create).toHaveBeenCalledWith({
      ...payload,
      status: 'sent'
    });
    expect(result).toEqual(savedDoc);
  });

  it('should process sms notification and return saved document', async () => {
    const payload: INotificationPayload = {
      recipient: '+1234567890',
      type: NotificationType.SMS,
      body: 'Test SMS'
    };

    const savedDoc: INotification = {
      ...payload,
      id: '124',
      status: 'sent',
      createdAt: new Date()
    };

    mockRepository.create.mockResolvedValue(savedDoc);

    const result = await service.processNotification(payload);

    expect(mockRepository.create).toHaveBeenCalledTimes(1);
    expect(result).toEqual(savedDoc);
  });

  it('should get paginated notifications', async () => {
    const mockData = {
      data: [],
      total: 0
    };
    mockRepository.findPaginated.mockResolvedValue(mockData);

    const result = await service.getNotifications(1, 10);
    expect(mockRepository.findPaginated).toHaveBeenCalledWith(1, 10);
    expect(result).toEqual(mockData);
  });
});
