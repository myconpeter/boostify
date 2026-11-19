import { CookieBanner } from "@/components/landing/floating";

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-full bg-[#1c1c1c]">
      {children}
      <CookieBanner />
    </div>
  );
}
