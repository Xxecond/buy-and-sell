export type User = {
  id: number;
  email: string;
  name: string;
  role: string;
  avatar?:string | null;
};

export type LoginResponse = {
  message: string;
  data: { user: User };
};

export type SignupResponse = {
  message: string;
  data: {
    verificationCheckId: string;
  };
};

export type ResendEmailResponse = {
  message: string;
  data: { verificationCheckId: string };
};


export type AuthContextType = {
  user: User | null;
  loading: boolean;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  refreshUser: () => Promise<User | null>;

  login: (email: string, password: string) => Promise<void>;

  signup: (
    name: string,
    email: string,
    password: string,
  ) => Promise<SignupResponse>;

  resendEmail: (email: string) => Promise<ResendEmailResponse>;

  logout: () => Promise<void>;
};