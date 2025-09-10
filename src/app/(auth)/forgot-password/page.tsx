"use client";

import Link from "next/link";
import { useState } from "react";
import { Formik, Form, Field, ErrorMessage, FormikHelpers } from "formik";
import * as Yup from "yup";
import { FiMail, FiCheckCircle, FiArrowLeft } from "react-icons/fi";
import { forgotPassword } from "@/utils/auth";

interface ForgotPasswordValues {
    email: string;
}

const ForgotPasswordSchema = Yup.object().shape({
    email: Yup.string()
        .email("Invalid email address")
        .required("Email is required"),
});

export default function ForgotPasswordPage() {
    const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
    const [message, setMessage] = useState<string>('');

    const handleSubmit = async (
        values: ForgotPasswordValues,
        { setSubmitting }: FormikHelpers<ForgotPasswordValues>
    ) => {
        setStatus('submitting');
        setMessage('');

        try {
            const response = await forgotPassword(values)
            if (response.success) {
                setStatus('success');
                setMessage(response.message || "If an account with this email exists, a password reset link has been sent.");
            } else {
                setStatus('error');
                setMessage(response.message || "Failed to send password reset email. Please try again.");
            }
        } catch (error) {
            setStatus('error');
            setMessage("Failed to send password reset email. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    if (status === 'success') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 px-4 py-6">
                <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 text-center">
                    <div className="flex justify-center mb-6">
                        <FiCheckCircle className="h-16 w-16 text-green-500" />
                    </div>

                    <h1 className="text-2xl font-bold text-gray-900 mb-4">Check Your Email</h1>

                    <p className="text-gray-600 mb-6">
                        {message}
                    </p>

                    <div className="bg-blue-50 p-4 rounded-lg mb-6">
                        <p className="text-blue-800 text-sm">
                            If you don't see the email, check your spam folder or try again.
                        </p>
                    </div>

                    <div className="space-y-4">
                        <button
                            onClick={() => setStatus('idle')}
                            className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700"
                        >
                            Try Another Email
                        </button>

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

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 px-4 py-6">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Reset Password</h1>
                    <p className="text-gray-600 mt-2">
                        Enter your email to receive a password reset link
                    </p>
                </div>

                <Formik
                    initialValues={{ email: "" }}
                    validationSchema={ForgotPasswordSchema}
                    onSubmit={handleSubmit}
                >
                    {({ isSubmitting }) => (
                        <Form className="space-y-6">
                            {status === 'error' && (
                                <div className="p-3 text-sm text-red-600 bg-red-100 rounded-lg">
                                    {message}
                                </div>
                            )}

                            {/* Email */}
                            <div>
                                <label
                                    htmlFor="email"
                                    className="block text-sm font-medium text-gray-700 mb-1"
                                >
                                    Email
                                </label>
                                <div className="relative">
                                    <FiMail className="absolute left-3 top-3 text-gray-400" />
                                    <Field
                                        id="email"
                                        name="email"
                                        type="email"
                                        placeholder="you@example.com"
                                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-700 focus:border-gray-700"
                                    />
                                </div>
                                <ErrorMessage
                                    name="email"
                                    component="div"
                                    className="text-sm text-red-600 mt-1"
                                />
                            </div>

                            {/* Submit */}
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full bg-gray-800 text-white py-3 px-4 rounded-lg font-semibold hover:bg-gray-900 transition-all duration-300 disabled:opacity-50"
                            >
                                {isSubmitting ? "Sending..." : "Send Reset Link"}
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