import { AuthLayout } from "@/components/shared/auth/auth-layout";
import { SignupForm } from "@/components/shared/auth/signup-from";
import React from "react";

const SignupPage = () => {
    return (
        <AuthLayout
            title="Create Your Account"
            description="Start Organizing Your AI Work In Minutes"
        >
            <SignupForm />
        </AuthLayout>
    );
};

export default SignupPage;
