export type User = {
  id: number;
  email: string;
  name: string;
  role: string;
  status?: string;
  createdAt: string;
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
