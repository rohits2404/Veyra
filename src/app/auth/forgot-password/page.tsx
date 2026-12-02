import { AuthLayout } from "@/components/shared/auth/auth-layout";
import { ForgotPasswordForm } from "@/components/shared/auth/forgot-password-form";
import React from "react";

const ForgotPasswordPage = () => {
    return (
        <AuthLayout
            title="Forgot Password"
            description="Enter Your Email And We Will Send You a Reset Link"
        >
            <ForgotPasswordForm />
        </AuthLayout>
    );
};

export default ForgotPasswordPage;
