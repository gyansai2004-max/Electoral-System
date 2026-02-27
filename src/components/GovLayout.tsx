import GovHeader from "@/components/GovHeader";
import GovFooter from "@/components/GovFooter";

interface GovLayoutProps {
  children: React.ReactNode;
  hideFooter?: boolean;
}

export default function GovLayout({ children, hideFooter }: GovLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col">
      <GovHeader />
      <main className="flex-1">{children}</main>
      {!hideFooter && <GovFooter />}
    </div>
  );
}
