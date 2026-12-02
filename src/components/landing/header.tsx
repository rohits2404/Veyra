import { PROJECT_NAME } from "@/constants";
import { ArrowRight } from "lucide-react";
import { navLinks } from "./constants";
import Link from "next/link";
import { Button } from "../ui/button";
import { ThemeToggle } from "@/components/theme-toggle";

export function Header() {
    return (
        <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-md">
            <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
                <a href="#" className="flex items-center gap-2.5">
                    <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                        <img src={"/logo.png"} alt="Logo" />
                    </span>
                    <span className="text-base font-semibold tracking-tight sm:text-lg">
                        {PROJECT_NAME}
                    </span>
                </a>

                <nav className="flex flex-wrap items-center gap-1 sm:gap-6">
                    {navLinks.map((link) => (
                        <a
                            key={link.href}
                            href={link.href}
                            className="rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        >
                            {link.label}
                        </a>
                    ))}
                </nav>

                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                    <ThemeToggle />

                    <Link href="/auth/login">
                        <Button
                            variant="ghost"
                            size="sm"
                            className="hidden cursor-pointer sm:inline-flex"
                        >
                            Sign In
                        </Button>
                    </Link>

                    <Link href="/auth/login">
                        <Button size="sm" className="cursor-pointer">
                            Get Started
                            <ArrowRight
                                className="size-4"
                                data-icon="inline-end"
                            />
                        </Button>
                    </Link>
                </div>
            </div>
        </header>
    );
}
