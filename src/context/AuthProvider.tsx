'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import secureLocalStorage from 'react-secure-storage';
import {
    login as loginApi,
    signup as signupApi,
    getProfile,
    updateProfile as updateProfileApi,
    logout as logoutApi,
} from '@/utils/auth';

// ---------- Types ----------
interface User {
    id: string;
    email: string;
    name: string;
    role?: string;
    avatar?: string;
}

interface LoginCredentials {
    email: string;
    password: string;
    rememberMe?: boolean;
}

interface RegisterData {
    name: string;
    email: string;
    password: string;
}

interface AuthContextType {
    user: User | null;
    token: string | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    login: (credentials: LoginCredentials) => Promise<{ success: boolean; message?: string }>;
    register: (data: RegisterData) => Promise<{ success: boolean; message: string }>;
    logout: () => Promise<void>;
    updateUser: (userData: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ---------- Provider ----------
interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        initializeAuth();
    }, []);

    const initializeAuth = async () => {
        try {
            const storedToken = secureLocalStorage.getItem('authToken') as string;
            const storedUser = secureLocalStorage.getItem('userData') as User;

            if (storedToken && storedUser) {
                setToken(storedToken);
                setUser(storedUser);

                // optional: refresh profile from API
                // const res = await getProfile();
                // if (res.success && res.data?.user) {
                //     setUser(res.data.user);
                //     secureLocalStorage.setItem('userData', res.data.user);
                // }
            }
        } catch (error) {
            console.error('Failed to initialize auth:', error);
            secureLocalStorage.removeItem('authToken');
            secureLocalStorage.removeItem('userData');
        } finally {
            setIsLoading(false);
        }
    };

    const login = async (credentials: LoginCredentials) => {
        try {
            setIsLoading(true);
            const res = await loginApi(credentials);
            if (res.success && res.data) {
                secureLocalStorage.setItem('authToken', res.data.token);
                secureLocalStorage.setItem('userData', res.data.user);
                setToken(res.data.token);
                setUser(res.data.user);
                return { success: true };
            }
            return { success: false, message: res.message };
        } catch (error: any) {
            return { success: false, message: error.message };
        } finally {
            setIsLoading(false);
        }
    };

    const register = async (data: RegisterData) => {
    try {
        setIsLoading(true);
        const res = await signupApi(data);
        
        if (res.success) {
            return { 
                success: true, 
                message: res.message,
            };
        }
        return { success: false, message: res.message };
    } catch (error: any) {
        return { success: false, message: error.message };
    } finally {
        setIsLoading(false);
    }
};

    const logout = async () => {
        try {
            await logoutApi();
        } finally {
            secureLocalStorage.removeItem('authToken');
            secureLocalStorage.removeItem('userData');
            setToken(null);
            setUser(null);
        }
    };

    const updateUser = async (userData: Partial<User>) => {
        if (!user) return;
        try {
            const res = await updateProfileApi(userData);
            if (res.success && res.data?.user) {
                setUser(res.data.user);
                secureLocalStorage.setItem('userData', res.data.user);
            }
        } catch (error) {
            console.error('Failed to update user:', error);
        }
    };

    const value: AuthContextType = {
        user,
        token,
        isLoading,
        isAuthenticated: !!token,
        login,
        register,
        logout,
        updateUser,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export default AuthProvider;
