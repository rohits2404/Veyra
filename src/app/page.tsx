import { CTASection } from "@/components/landing/cta-section";
import { FeaturesSection } from "@/components/landing/features-section";
import { Footer } from "@/components/landing/footer";
import { Header } from "@/components/landing/header";
import { HeroSection } from "@/components/landing/hero-section";
import { LandingBackground } from "@/components/landing/landing-background";
import { MVPSection } from "@/components/landing/mvp-section";
import { RoadmapSection } from "@/components/landing/roadmap-section";
import React from "react";

const Home = () => {
    return (
        <div className="relative min-h-screen overflow-hidden">
            <LandingBackground />
            <Header />

            <main>
                <HeroSection />
                <FeaturesSection />
                <RoadmapSection />
                <MVPSection />
                <CTASection />
            </main>

            <Footer />
        </div>
    );
};

export default Home;
