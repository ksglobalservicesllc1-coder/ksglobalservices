import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import AiAssistant from "@/components/AiAssistant";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 w-full">{children}</main>
      <Footer />
      <AiAssistant />
    </div>
  );
}
