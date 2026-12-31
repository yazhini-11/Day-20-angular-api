export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  gender: string;
  image: string;
}

/** Shape of the response from https://dummyjson.com/users (only the fields we use). */
export interface UserResponse {
  users: User[];
  total: number;
  skip: number;
  limit: number;
}
