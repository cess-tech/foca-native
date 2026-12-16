// A porta da frente da feature: só o que as telas e as rotas usam. De fora, importe
// @/features/auth.
export { AccountRequired } from './components/AccountRequired';
export { AuthFrame, type AuthFrameProps } from './components/AuthFrame';
export {
  usePasswordResetMutation,
  useSignInWithEmailMutation,
  useSignOutMutation,
  useSignUpMutation,
  useUpdatePasswordMutation,
} from './queries';
export { SessionProvider, type SessionState, useSession } from './session';
export {
  authErrorKey,
  type AuthErrorKey,
  isValidEmail,
  maskPhoneBR,
  onlyDigits,
  PRIVACY_POLICY_URL,
  type SignUpForm,
  validateNewPassword,
  validateSignUp,
  type ValidationKey,
} from './utils';
