import { AuthLayout } from "@/components/shared/auth/auth-layout";
import { LoginForm } from "@/components/shared/auth/login-form";
import React from "react";

const LoginPage = () => {
    return (
        <AuthLayout
            title="Welcome Back"
            description="Sign In To Your WorkSpace To Continue"
        >
            <LoginForm />
        </AuthLayout>
    );
};

export default LoginPage;
