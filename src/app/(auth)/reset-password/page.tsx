"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Formik, Form, Field, ErrorMessage, FormikHelpers } from "formik";
import * as Yup from "yup";
import { FiLock, FiCheckCircle, FiEye, FiEyeOff, FiArrowLeft } from "react-icons/fi";
import { resetPassword } from "@/utils/auth";

interface ResetPasswordValues {
    password: string;
    confirmPassword: string;
}

const ResetPasswordSchema = Yup.object().shape({
    password: Yup.string()
        .min(8, "Password must be at least 8 characters long")
        .max(128, "Password cannot exceed 128 characters")
        .matches(
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
            "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character"
        )
        .required("Password is required"),
    confirmPassword: Yup.string()
        .oneOf([Yup.ref('password')], "Passwords must match")
        .required("Please confirm your password"),
});

export default function ResetPasswordPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get('token');
    const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
    const [message, setMessage] = useState<string>('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    if (!token) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 px-4 py-6">
                <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 text-center">
                    <div className="text-center mb-6">
                        <h1 className="text-2xl font-bold text-gray-900 mb-4">Invalid Reset Link</h1>
                        <p className="text-gray-600 mb-6">
                            The password reset link is invalid or has expired. Please request a new reset link.
                        </p>
                    </div>
                    <Link
                        href="/forgot-password"
                        className="text-blue-600 hover:text-blue-800 font-medium"
                    >
                        Request New Reset Link
                    </Link>
                </div>
            </div>
        );
    }

    const handleSubmit = async (
        values: ResetPasswordValues,
        { setSubmitting }: FormikHelpers<ResetPasswordValues>
    ) => {
        setStatus('submitting');
        setMessage('');

        try {
            const data = {
                token,
                password: values.password
            }
            const response = await resetPassword(data)

            if (response.success) {
                setStatus('success');
                setMessage(response.message || "Password reset successfully! You can now login with your new password.");

                setTimeout(() => {
                    router.push('/login');
                }, 3000);
            } else {
                setStatus('error');
                setMessage(response.message || "Failed to reset password. The link may be invalid or expired.");
            }
        } catch (error) {
            setStatus('error');
            setMessage("Failed to reset password. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    const toggleConfirmPasswordVisibility = () => {
        setShowConfirmPassword(!showConfirmPassword);
    };

    if (status === 'success') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 px-4 py-6">
                <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 text-center">
                    <div className="flex justify-center mb-6">
                        <FiCheckCircle className="h-16 w-16 text-green-500" />
                    </div>

                    <h1 className="text-2xl font-bold text-gray-900 mb-4">Password Reset!</h1>

                    <p className="text-gray-600 mb-6">
                        {message}
                    </p>

                    <div className="bg-blue-50 p-4 rounded-lg mb-6">
                        <p className="text-blue-800 text-sm">
                            You will be redirected to the login page shortly...
                        </p>
                    </div>

                    <Link
                        href="/login"
                        className="text-blue-600 hover:text-blue-800 font-medium"
                    >
                        Go to Login Now
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 px-4 py-6">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Set New Password</h1>
                    <p className="text-gray-600 mt-2">
                        Enter your new password below
                    </p>
                </div>

                <Formik
                    initialValues={{ password: "", confirmPassword: "" }}
                    validationSchema={ResetPasswordSchema}
                    onSubmit={handleSubmit}
                >
                    {({ isSubmitting }) => (
                        <Form className="space-y-6">
                            {status === 'error' && (
                                <div className="p-3 text-sm text-red-600 bg-red-100 rounded-lg">
                                    {message}
                                </div>
                            )}

                            {/* Password */}
                            <div>
                                <label
                                    htmlFor="password"
                                    className="block text-sm font-medium text-gray-700 mb-1"
                                >
                                    New Password
                                </label>
                                <div className="relative">
                                    <FiLock className="absolute left-3 top-3 text-gray-400" />
                                    <Field
                                        id="password"
                                        name="password"
                                        type={showPassword ? "text" : "password"}
                                        placeholder="••••••••"
                                        className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-700 focus:border-gray-700"
                                    />
                                    <button
                                        type="button"
                                        className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                                        onClick={togglePasswordVisibility}
                                    >
                                        {showPassword ? <FiEyeOff /> : <FiEye />}
                                    </button>
                                </div>
                                <ErrorMessage
                                    name="password"
                                    component="div"
                                    className="text-sm text-red-600 mt-1"
                                />
                            </div>

                            {/* Confirm Password */}
                            <div>
                                <label
                                    htmlFor="confirmPassword"
                                    className="block text-sm font-medium text-gray-700 mb-1"
                                >
                                    Confirm Password
                                </label>
                                <div className="relative">
                                    <FiLock className="absolute left-3 top-3 text-gray-400" />
                                    <Field
                                        id="confirmPassword"
                                        name="confirmPassword"
                                        type={showConfirmPassword ? "text" : "password"}
                                        placeholder="••••••••"
                                        className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-700 focus:border-gray-700"
                                    />
                                    <button
                                        type="button"
                                        className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                                        onClick={toggleConfirmPasswordVisibility}
                                    >
                                        {showConfirmPassword ? <FiEyeOff /> : <FiEye />}
                                    </button>
                                </div>
                                <ErrorMessage
                                    name="confirmPassword"
                                    component="div"
                                    className="text-sm text-red-600 mt-1"
                                />
                            </div>

                            {/* Password Requirements */}
                            <div className="bg-gray-50 p-4 rounded-lg text-sm text-gray-600">
                                <p className="font-medium mb-2">Password must contain:</p>
                                <ul className="list-disc pl-5 space-y-1">
                                    <li>At least 8 characters</li>
                                    <li>One uppercase letter</li>
                                    <li>One lowercase letter</li>
                                    <li>One number</li>
                                    <li>One special character (@$!%*?&)</li>
                                </ul>
                            </div>

                            {/* Submit */}
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full bg-gray-800 text-white py-3 px-4 rounded-lg font-semibold hover:bg-gray-900 transition-all duration-300 disabled:opacity-50"
                            >
                                {isSubmitting ? "Resetting..." : "Reset Password"}
                            </button>
                        </Form>
                    )}
                </Formik>

                <div className="mt-6 text-center">
                    <Link
                        href="/login"
                        className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium"
                    >
                        <FiArrowLeft className="h-4 w-4" />
                        Back to Login
                    </Link>
                </div>
            </div>
        </div>
    );
}