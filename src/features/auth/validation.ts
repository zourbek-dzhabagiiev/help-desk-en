const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;
const MIN_PASSWORD_LENGTH = 8;

export const AUTH_MESSAGES = {
  emailEmpty: 'Введите почту',
  emailInvalid: 'Проверьте почту — нужен адрес вида name@campus.ru',
  passwordEmpty: 'Введите пароль',
  passwordShort: 'Пароль короче 8 символов',
  nameEmpty: 'Как вас зовут?',
  consentMissing: 'Без согласия мы не можем создать аккаунт',
} as const;

export type FieldErrors<K extends string> = Partial<Record<K, string>>;

export const normalizeEmail = (raw: string): string => raw.trim().toLowerCase();

export interface LoginInput {
  email: string;
  password: string;
}

export type LoginField = keyof LoginInput;

export function validateLogin(input: LoginInput): FieldErrors<LoginField> {
  const email = normalizeEmail(input.email);
  const errors: FieldErrors<LoginField> = {};
  if (!email) errors.email = AUTH_MESSAGES.emailEmpty;
  else if (!EMAIL_PATTERN.test(email)) errors.email = AUTH_MESSAGES.emailInvalid;
  if (!input.password) errors.password = AUTH_MESSAGES.passwordEmpty;
  return errors;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  consent: boolean;
}

export type RegisterField = keyof RegisterInput;

/* Порядок ключей совпадает с порядком полей в форме: первое с ошибкой получает фокус */
export function validateRegister(input: RegisterInput): FieldErrors<RegisterField> {
  const errors: FieldErrors<RegisterField> = {};
  if (!input.name.trim()) errors.name = AUTH_MESSAGES.nameEmpty;
  if (!EMAIL_PATTERN.test(input.email.trim())) errors.email = AUTH_MESSAGES.emailInvalid;
  if (input.password.length < MIN_PASSWORD_LENGTH) errors.password = AUTH_MESSAGES.passwordShort;
  if (!input.consent) errors.consent = AUTH_MESSAGES.consentMissing;
  return errors;
}

export const hasErrors = (errors: object): boolean => Object.keys(errors).length > 0;

export const firstErrorField = <K extends string>(
  errors: FieldErrors<K>,
  order: readonly K[],
): K | undefined => order.find(k => errors[k]);
