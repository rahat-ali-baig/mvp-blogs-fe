"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { FiMail, FiCheckCircle, FiAlertCircle, FiArrowLeft } from "react-icons/fi";
import { verifyEmail as verifyEmailApi } from "@/utils/auth";

export default function VerifyEmailPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const email = searchParams.get('email');
  const [status, setStatus] = useState<'verifying' | 'success' | 'already_verified' | 'expired' | 'error' | 'idle'>('idle');
  const [message, setMessage] = useState<string>('');
  const [isResending, setIsResending] = useState(false);

  const handleVerifyEmail = async (verificationToken: string) => {
    setStatus('verifying');
    setMessage('Verifying your email address...');

    try {
      const response = await verifyEmailApi({ token: verificationToken });

      if (response.success) {
        if (response.message?.includes('already verified')) {
          setStatus('already_verified');
          setMessage(response.message || 'Email is already verified. You can now login to your account.');
        } else {
          setStatus('success');
          setMessage(response.message || 'Email verified successfully! You can now login to your account.');
        }

        setTimeout(() => {
          router.push('/login');
        }, 3000);
      } else {
        if (response.message?.includes('expired')) {
          setStatus('expired');
          setMessage(response.message || 'Verification token has expired. Please request a new verification email.');
        } else {
          setStatus('error');
          setMessage(response.message || 'Email verification failed. The link may be invalid.');
        }
      }
    } catch (error: any) {
      setStatus('error');
      setMessage(error.message || 'Email verification failed. Please try again.');
    }
  };

  const resendVerification = async () => {
    if (!email) {
      setMessage('Email address is required to resend verification. Please try signing up again.');
      return;
    }

    setIsResending(true);
    setMessage('');

    try {
      const response = await fetch('/api/auth/resend-verification', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const result = await response.json();

      if (response.ok) {
        setStatus('success');
        setMessage(result.message || 'Verification email sent successfully! Please check your inbox.');
      } else {
        setStatus('error');
        setMessage(result.error || 'Failed to resend verification email. Please try again.');
      }
    } catch (error) {
      setStatus('error');
      setMessage('Failed to resend verification email. Please try again.');
    } finally {
      setIsResending(false);
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'verifying':
        return <div className="h-16 w-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>;
      case 'success':
        return <FiCheckCircle className="h-16 w-16 text-green-500" />;
      case 'already_verified':
        return <FiCheckCircle className="h-16 w-16 text-blue-500" />;
      case 'expired':
      case 'error':
        return <FiAlertCircle className="h-16 w-16 text-red-500" />;
      default:
        return <FiMail className="h-16 w-16 text-blue-500" />;
    }
  };

  const getStatusTitle = () => {
    switch (status) {
      case 'verifying':
        return 'Verifying Email...';
      case 'success':
        return 'Email Verified!';
      case 'already_verified':
        return 'Already Verified';
      case 'expired':
        return 'Token Expired';
      case 'error':
        return 'Verification Failed';
      default:
        return 'Verify Your Email';
    }
  };

  useEffect(() => {
    if (token) {
      handleVerifyEmail(token);
    }
  }, [token]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 px-4 py-6">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-6">
          <div className="flex justify-center mb-4">
            {getStatusIcon()}
          </div>

          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            {getStatusTitle()}
          </h1>
        </div>

        {message && (
          <div className={`p-4 rounded-lg mb-6 ${status === 'success' || status === 'already_verified'
              ? 'bg-green-50 text-green-800' :
              status === 'expired' || status === 'error'
                ? 'bg-red-50 text-red-800' :
                'bg-blue-50 text-blue-800'
            }`}>
            <p>{message}</p>
          </div>
        )}

        {(status === 'success' || status === 'already_verified') && (
          <div className="bg-gray-50 p-4 rounded-lg mb-6">
            <p className="text-gray-600 text-sm">
              You will be redirected to the login page shortly...
            </p>
          </div>
        )}

        {(status === 'error' || status === 'expired') && (
          <div className="mb-6">
            <button
              onClick={resendVerification}
              disabled={isResending || !email}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isResending ? (
                <>
                  <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Sending...
                </>
              ) : (
                <>
                  <FiMail className="h-4 w-4" />
                  Resend Verification Email
                </>
              )}
            </button>

            {!email && (
              <p className="text-red-500 text-sm mt-2">
                Cannot resend verification without email address. Please try signing up again.
              </p>
            )}
          </div>
        )}

        {!token && status === 'idle' && (
          <div className="text-center">
            <p className="text-gray-600 mb-4">
              Please check your email for a verification link. If you didn't receive it, you can request a new one.
            </p>

            <div className="mb-4">
              <input
                type="email"
                placeholder="Enter your email"
                value={email || ''}
                onChange={(e) => router.replace(`/verify-email?email=${encodeURIComponent(e.target.value)}`)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <button
              onClick={resendVerification}
              disabled={isResending || !email}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2 mb-4"
            >
              {isResending ? (
                <>
                  <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Sending...
                </>
              ) : (
                <>
                  <FiMail className="h-4 w-4" />
                  Resend Verification Email
                </>
              )}
            </button>
          </div>
        )}

        <div className="text-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium"
          >
            <FiArrowLeft className="h-4 w-4" />
            Back to Login
          </Link>
        </div>

        <div className="mt-6 pt-6 border-t border-gray-200">
          <p className="text-gray-500 text-sm text-center">
            Didn't receive the email? Check your spam folder or contact support if the problem persists.
          </p>
        </div>
      </div>
    </div>
  );
}