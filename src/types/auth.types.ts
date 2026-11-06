export interface PhoneEntry {
  id: string;
  phone: string;
  is_primary: boolean;
  created_at: string;
}

export interface LegalStatus {
  acceptance_required: boolean;
  current: { terms_version: string; privacy_version: string };
  terms_accepted_at: string | null;
  privacy_accepted_at: string | null;
}

export interface UserProfile {
  legal?: LegalStatus;
  id: string;
  first_name: string;
  last_name: string;
  email: string | null;
  avatar_url: string | null;
  verified_at: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

/* ── Register ── */
export interface RegisterRequest {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  accepted_terms_version: string;
  accepted_privacy_version: string;
}

export interface RegisterResponse {
  registration_token: string;
  message: string;
}

/* ── Login ── */
export interface LoginRequest {
  trust_device?: boolean;
  login_challenge?: string;
  login_code?: string;
  email: string;
  password: string;
  remember_me?: boolean;
}

export interface LoginResponse {
  trusted_device?: boolean;
  trusted_device_token?: string;
  token: string;
  user: UserProfile;
}

/* ── Verify OTP ── */
export interface VerifyOtpRequest {
  registration_token: string;
  user_id?: string;
  code: string;
}

export interface VerifyOtpResponse {
  token: string;
  user: UserProfile;
}

/* ── Resend OTP ── */
export interface ResendOtpRequest {
  registration_token: string;
  email: string;
}

export interface ResendOtpResponse {
  message: string;
}
