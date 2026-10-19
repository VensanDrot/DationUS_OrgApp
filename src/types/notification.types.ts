import type { NotificationLocalization } from "../lib/notificationText";
export type NotificationType =
  | "STAFF_BOOKING_UPDATED"
  | "STAFF_ACCESS_CHANGED"
  | "INVITE_RECEIVED"
  | "INVITE_ACCEPTED"
  | "INVITE_DECLINED"
  | "MEMBER_JOINED"
  | "WORKER_JOINED"
  | "CUSTOMER_LINK_REQUEST"
  | "CUSTOMER_CONTACTS_SHARED";

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  localization?: NotificationLocalization;
  body: string | null;
  entity_type: string | null;
  entity_id: string | null;
  action_url: string | null;
  read_at: string | null;
  created_at: string;
  organization: { id: string; name: string } | null;
  actor: {
    id: string;
    first_name: string;
    last_name: string;
    avatar_url: string | null;
  } | null;
}

export interface NotificationList {
  items: AppNotification[];
  total: number;
  page: number;
  pageSize: number;
  has_more: boolean;
  unread_count: number;
}
