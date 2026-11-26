export type AuditAction = 'USER_CREATED' | 'USER_UPDATED' | 'USER_DELETED' | 'USER_REACTIVATED';

export interface AuditEvent {
  date: string;
  action: AuditAction | string;
  userId: number;
}
