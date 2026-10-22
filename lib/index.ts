// lib/index.ts
export * from './types';
export { default as api } from './api';

export {
  loginUser,
  signupUser,
  logoutUser,
} from '../features/auth/services/auth'