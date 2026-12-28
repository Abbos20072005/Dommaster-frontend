interface User {
  email: string;
  full_name: string;
  id: number;
  phone_number: string;
  /** `prorab` = PRO customer (given by the staff only), `user` = an ordinary customer */
  role?: 'prorab' | 'user';
  /** the trade of the customer (BLD-787) */
  profession?: Profession | null;
  /** the server asks to show «Siz kimsiz?» */
  ask_profession?: boolean;
  marketing_consent?: boolean;
}

interface Profession {
  code: string;
  icon: string | null;
  name: string;
}

type UserResponse = ApiResponse<User>;

interface UserPatchRequest {
  marketing_consent?: boolean;
  email?: string;
  full_name?: string;
  password?: string;
  phone_number?: string;
}
