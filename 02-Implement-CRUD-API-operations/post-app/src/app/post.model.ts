export interface Post {
  id: number;
  title: string;
  body: string;
  userId: number;
  local?: boolean; // created in this browser, so the server does not have it
}

export type NewPost = Pick<Post, 'title' | 'body' | 'userId'>;

export interface PostResponse {
  posts: Post[];
  total: number;
  skip: number;
  limit: number;
}
