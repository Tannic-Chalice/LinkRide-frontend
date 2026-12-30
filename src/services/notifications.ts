import {parseDate} from '../utils/date';
import {request} from './api';

export type AppNotification = {
  id: string;
  title: string;
  body: string;
  date: Date;
  unread: boolean;
  category: NotificationCategory;
  type: string;
  // The booking, ride or car it is about.
  entityType: string | null;
  entityId: string | null;
};

export type NotificationCategory =
  | 'BOOKING'
  | 'RIDE'
  | 'BOARDING'
  | 'SYSTEM'
  | 'COMMUNITY'
  | 'SOCIAL';

type Page = {
  content: {
    notificationId: string;
    title: string;
    body: string;
    status: 'UNREAD' | 'READ' | 'ARCHIVED';
    createdAt: string;
    category: NotificationCategory;
    type: string;
    relatedEntityType: string | null;
    relatedEntityId: string | null;
  }[];
};

// The latest notifications, unread ones first.
export const getNotifications = async (): Promise<AppNotification[]> => {
  const {content} = await request<Page>('/notifications?size=50');
  return content
    .filter(({status}) => status !== 'ARCHIVED')
    .map(item => ({
      id: item.notificationId,
      title: item.title,
      body: item.body,
      date: parseDate(item.createdAt),
      unread: item.status === 'UNREAD',
      category: item.category,
      type: item.type,
      entityType: item.relatedEntityType,
      entityId: item.relatedEntityId,
    }));
};

export const markRead = async (id: string): Promise<void> => {
  await request(`/notifications/${id}/read`, {method: 'PATCH'});
};

export const markAllRead = () =>
  request<void>('/notifications/read-all', {method: 'POST'});

export const getUnreadCount = async () =>
  (await request<{count: number}>('/notifications/unread-count')).count;

export const archiveNotification = (id: string) =>
  request<void>(`/notifications/${id}`, {method: 'DELETE'});

export type Preference = {
  category: NotificationCategory;
  pushEnabled: boolean;
};

export const getPreferences = () =>
  request<Preference[]>('/notifications/preferences');

export const savePreferences = (preferences: Preference[]) =>
  request<Preference[]>('/notifications/preferences', {
    method: 'PUT',
    body: preferences,
  });
