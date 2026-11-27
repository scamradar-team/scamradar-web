export interface TrackingPageInfo { endCursor: string | null; hasNextPage: boolean }
export interface TrackingPageInput { first: number; after?: string }
export interface FollowedDomain { id: string; domain: string; createdAt: string }
export interface Notification {
  id: string; domain: string | null; message: string; createdAt: string; readAt: string | null;
}
export interface Connection<T> { nodes: T[]; pageInfo: TrackingPageInfo }
export interface FollowedDomainsData { followedDomains: Connection<FollowedDomain> }
export interface NotificationsData { notifications: Connection<Notification> }
export interface PageVariables { page: TrackingPageInput }
export interface FollowDomainData { followDomain: FollowedDomain }
export interface FollowDomainVariables { input: { domain: string } }
export interface UnfollowDomainData { unfollowDomain: { domain: string; removed: boolean } }
export interface UnfollowDomainVariables { input: { domain: string } }
export interface MarkNotificationReadData { markNotificationRead: Notification }
export interface MarkNotificationReadVariables { id: string }
