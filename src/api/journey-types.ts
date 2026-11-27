export interface PageInfo { endCursor: string | null; hasNextPage: boolean }
export interface PageInput { first: number; after?: string }
export interface Connection<T> { nodes: T[]; pageInfo: PageInfo }
