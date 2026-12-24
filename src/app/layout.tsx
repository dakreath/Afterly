import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { AppShell } from "@/components/app-shell";
import { DemoProvider } from "@/components/demo-provider";
import "./globals.css";
import { cn } from "@/lib/utils";

const inter = Inter({ subsets: ["latin"], variable: "--font-body" });
const plusJakartaSans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-display" });

export const metadata: Metadata = {
	title: "Openhour · Peer course help",
	description: "Ask course questions and help students work through them.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
	return (
		<html lang="en" className={cn(inter.variable, plusJakartaSans.variable, "font-sans")}>
			<body>
				<DemoProvider>
					<AppShell>{children}</AppShell>
				</DemoProvider>
			</body>
		</html>
	);
}
