import { gql, type TypedDocumentNode } from '@apollo/client';
import type {
  FollowDomainData, FollowDomainVariables, FollowedDomainsData, MarkNotificationReadData,
  MarkNotificationReadVariables, NotificationsData, PageVariables, UnfollowDomainData,
  UnfollowDomainVariables,
} from './tracking-types';

export const FOLLOWED_DOMAINS: TypedDocumentNode<FollowedDomainsData, PageVariables> = gql`
  query FollowedDomains($page: PageInput) {
    followedDomains(page: $page) { nodes { id domain createdAt } pageInfo { endCursor hasNextPage } }
  }
`;
export const NOTIFICATIONS: TypedDocumentNode<NotificationsData, PageVariables> = gql`
  query Notifications($page: PageInput) {
    notifications(page: $page) {
      nodes { id domain message createdAt readAt }
      pageInfo { endCursor hasNextPage }
    }
  }
`;
export const FOLLOW_DOMAIN: TypedDocumentNode<FollowDomainData, FollowDomainVariables> = gql`
  mutation FollowDomain($input: FollowDomainInput!) { followDomain(input: $input) { id domain createdAt } }
`;
export const UNFOLLOW_DOMAIN: TypedDocumentNode<UnfollowDomainData, UnfollowDomainVariables> = gql`
  mutation UnfollowDomain($input: FollowDomainInput!) { unfollowDomain(input: $input) { domain removed } }
`;
export const MARK_NOTIFICATION_READ: TypedDocumentNode<MarkNotificationReadData, MarkNotificationReadVariables> = gql`
  mutation MarkNotificationRead($id: ID!) {
    markNotificationRead(id: $id) { id domain message createdAt readAt }
  }
`;
