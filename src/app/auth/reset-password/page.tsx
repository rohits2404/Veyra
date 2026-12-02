import { AuthLayout } from "@/components/shared/auth/auth-layout";
import { ResetPasswordForm } from "@/components/shared/auth/reset-password-form";
import React from "react";

const ResetPasswordPage = () => {
    return (
        <AuthLayout
            title="Reset Your Password"
            description="Choose a New Password For Your Account"
        >
            <ResetPasswordForm />
        </AuthLayout>
    );
};

export default ResetPasswordPage;
