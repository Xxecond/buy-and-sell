type UserRole = "USER" | "SELLER" | "ADMIN";

export type User = {
  id: number;
  email: string;
  name: string;
  role: UserRole;
  status?: string;
  createdAt?: string;

  // Profile information
  phone?: string | null;
  avatar?: string | null;
  isVerified?: boolean;
};

export type UserAddress = {
  id: number;
  userId: number;
  label: string;
  recipientName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string | null;
  city: string;
  region: string;
  postalCode?: string | null;
  country: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
};

export type ProfileUpdatePayload = {
  name?: string;
  phone?: string | null;
};

export type AddressPayload = {
  label?: string;
  recipientName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string | null;
  city: string;
  region: string;
  postalCode?: string | null;
  country?: string;
  isDefault?: boolean;
};

export type AddressUpdatePayload = Omit<Partial<AddressPayload>, "isDefault">;

export type CheckVerificationResponse = {
  verified: boolean;
  user?: User;
};

export type ResendEmailResponse = {
  message: string;
  data: { verificationCheckId: string };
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


export type PasswordResetTokenResponse = {
  success: boolean;
  valid: boolean;
  message: string;
};

export type ForgotPasswordResponse = {
  message: string;
};

export type ResetPasswordResponse = {
  message: string;
};