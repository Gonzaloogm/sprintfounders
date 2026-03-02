import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
    variable: "--font-inter",
    subsets: ["latin"],
    weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
    title: "SprintFounders — Agent Dashboard",
    description:
        "Real-time multi-agent dashboard for startup evaluation powered by AI.",
    keywords: ["startups", "AI agents", "dashboard", "SprintFounders"],
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html className="dark" lang="en">
            <head>
                {/* Material Symbols for agent icons */}
                <link
                    href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
                    rel="stylesheet"
                />
            </head>
            <body className={`${inter.variable} font-display antialiased`}>
                {children}
            </body>
        </html>
    );
}
