import apiClient from './axiosClient';

interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: Record<string, string[]>;
}

interface User {
  id: string;
  email: string;
  name: string;
  isVerified: boolean;
  avatar?: string;
  role?: string;
}

interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

interface SignupData {
  name: string;
  email: string;
  password: string;
}

interface ForgotPasswordData {
  email: string;
}

interface ResetPasswordData {
  token: string;
  password: string;
}

interface VerifyEmailData {
  token: string;
}

interface ResendVerificationData {
  email: string;
}

// ----------------- AUTH METHODS -----------------

export const login = async (
  credentials: LoginCredentials
): Promise<ApiResponse<{ user: User; token: string }>> => {
  try {
    const response = await apiClient.post('/auth/login', credentials);
    return { success: true, data: response.data };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Login failed. Please check your credentials.',
      errors: error.response?.data?.errors,
    };
  }
};

export const signup = async (
  userData: SignupData
): Promise<ApiResponse<{ user: User; token: string }>> => {
  try {
    const response = await apiClient.post('/auth/signup', userData);
    return { success: true, data: response.data };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.error || 'Registration failed. Please try again.',
      errors: error.response?.data?.errors,
    };
  }
};

export const verifyEmail = async (verifyData: VerifyEmailData): Promise<ApiResponse> => {
  try {
    const response = await apiClient.post('/auth/verify-email', verifyData);
    return { success: true, message: response.data?.message || 'Email verified successfully.' };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Email verification failed.',
      errors: error.response?.data?.errors,
    };
  }
};

export const forgotPassword = async (forgotData: ForgotPasswordData): Promise<ApiResponse> => {
  try {
    const response = await apiClient.post('/auth/forgot-password', forgotData);
    return {
      success: true,
      message: response.data?.message || 'Password reset instructions sent to your email.',
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to process your request.',
      errors: error.response?.data?.errors,
    };
  }
};

export const resetPassword = async (resetData: ResetPasswordData): Promise<ApiResponse> => {
  try {
    const response = await apiClient.post('/auth/reset-password', resetData);
    return { success: true, message: response.data?.message || 'Password reset successfully.' };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Password reset failed.',
      errors: error.response?.data?.errors,
    };
  }
};

export const resendVerification = async (resendData: ResendVerificationData): Promise<ApiResponse> => {
  try {
    const response = await apiClient.post('/auth/resend-verification', resendData);
    return { success: true, message: response.data?.message || 'Verification email sent successfully.' };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to resend verification email.',
      errors: error.response?.data?.errors,
    };
  }
};

export const getProfile = async (): Promise<ApiResponse<{ user: User }>> => {
  try {
    const response = await apiClient.get('/auth/profile');
    return { success: true, data: response.data };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to fetch user profile.',
      errors: error.response?.data?.errors,
    };
  }
};

export const updateProfile = async (
  userData: Partial<User>
): Promise<ApiResponse<{ user: User }>> => {
  try {
    const response = await apiClient.put('/auth/profile', userData);
    return {
      success: true,
      data: response.data,
      message: response.data?.message || 'Profile updated successfully.',
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to update profile.',
      errors: error.response?.data?.errors,
    };
  }
};

export const changePassword = async (
  currentPassword: string,
  newPassword: string
): Promise<ApiResponse> => {
  try {
    const response = await apiClient.put('/auth/change-password', { currentPassword, newPassword });
    return { success: true, message: response.data?.message || 'Password changed successfully.' };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to change password.',
      errors: error.response?.data?.errors,
    };
  }
};

export const logout = async (): Promise<ApiResponse> => {
  try {
    const response = await apiClient.post('/auth/logout');
    return { success: true, message: response.data?.message || 'Logged out successfully.' };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Logout failed.',
      errors: error.response?.data?.errors,
    };
  }
};
