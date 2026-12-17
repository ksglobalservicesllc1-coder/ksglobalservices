import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import AiAssistant from "@/components/AiAssistant";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh flex flex-col overflow-x-clip">
      <Navbar />
      <main className="flex-1 w-full">{children}</main>
      <Footer />
      <AiAssistant />
    </div>
  );
}
