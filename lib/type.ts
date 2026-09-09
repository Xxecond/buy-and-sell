export type User = {
  id: number;
  email: string;
  name: string;
  role: string;
};

export type LoginRequest = {
  email: string;
  password: string;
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

export type CheckVerificationResponse = {
  verified: boolean;
  user?: User;
};

export type ResendEmailResponse = {
  message: string;
  data: { verificationCheckId: string };
};

export type ApiError = {
  error?: string;
  message?: string;
};

export type Layout = {
  children: React.ReactNode;
};

export type CartItem = {
  id: number;
  name: string;
  price: number;
  size: string;
  color: string;
  quantity: number;
  image: string;
};

export type Size = "sm" | "md" | "lg";
