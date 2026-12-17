"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "../ui/button";
import { CalendarDays } from "lucide-react";
import { getAdmins } from "@/app/actions/public/adminAction";

export type HeroAdmin = {
  _id: string;
  name: string;
  image?: string;
};

const IMAGE_HOST_ALLOWLIST = new Set([
  "res.cloudinary.com",
  "images.unsplash.com",
]);

function isOptimizedImageSrc(src: string): boolean {
  if (src.startsWith("/")) return true;
  try {
    const parsed = new URL(src);
    return (
      parsed.protocol === "https:" && IMAGE_HOST_ALLOWLIST.has(parsed.hostname)
    );
  } catch {
    return false;
  }
}

export default function HeroSection({
  initialAdmins,
}: {
  initialAdmins?: HeroAdmin[];
}) {
  const [fetchedAdmins, setFetchedAdmins] = useState<HeroAdmin[]>([]);
  const [hasFetched, setHasFetched] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (initialAdmins !== undefined) {
      return;
    }

    let isMounted = true;
    async function fetchAdmins() {
      const res = await getAdmins();
      if (isMounted && res.success) {
        setFetchedAdmins(res.data as HeroAdmin[]);
        setHasFetched(true);
      }
    }
    fetchAdmins();
    return () => {
      isMounted = false;
    };
  }, [initialAdmins]);

  const admins = initialAdmins ?? fetchedAdmins;
  const isReady = initialAdmins !== undefined || hasFetched;

  const handleSchedule = (id: string) => router.push(`/events/admin/${id}`);

  if (!isReady || admins.length === 0) return null;

  return (
    <section
      id="hero"
      className="w-full py-20 md:py-32 lg:py-40 px-6 bg-gray-100 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto">
        <header className="mb-24 text-center space-y-6">
          <span className="text-blue-600 font-semibold tracking-widest uppercase text-sm">
            Our Professionals
          </span>
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight">
            <span className="text-blue-700">Meet</span>{" "}
            <span className="text-gray-500">the team.</span>
          </h1>
          <p className="text-slate-800 max-w-2xl mx-auto text-lg md:text-xl leading-relaxed">
            Connect with our experts to schedule a consultation or fill out a
            form for free from the menu.
          </p>
        </header>

        {/* Infinite Slide Container */}
        <div className="relative w-full overflow-hidden">
          <div className="flex w-fit gap-6 md:gap-4 animate-infinite-scroll">
            {/* Render the list twice to create the infinite illusion */}
            {[...admins, ...admins].map((admin, index) => {
              const imageSrc = admin.image || "/logo.png";
              return (
                <div
                  key={`${admin._id}-${index}`}
                  className="group flex flex-col items-center min-w-[300px] md:min-w-[400px] transition-all duration-300"
                >
                  <div className="relative mb-8">
                    <div className="relative w-48 h-48 md:w-64 md:h-64 rounded-full overflow-hidden border-4 border-white shadow-md transition-transform duration-300 group-hover:-translate-y-2 bg-white">
                      <Image
                        src={imageSrc}
                        alt={admin.name}
                        fill
                        sizes="(max-width: 768px) 192px, 256px"
                        unoptimized={!isOptimizedImageSrc(imageSrc)}
                        className="object-cover object-top"
                      />
                    </div>
                  </div>

                  <h3 className="text-2xl uppercase md:text-3xl text-center font-bold text-slate-800 mb-8 group-hover:text-blue-700 transition-colors">
                    {admin.name}
                  </h3>

                  <Button
                    type="button"
                    onClick={() => handleSchedule(admin._id)}
                    className="w-64 bg-blue-700 hover:bg-blue-800 cursor-pointer text-white uppercase text-xs rounded-full py-7 font-semibold transition-all hover:shadow-md active:scale-95 flex items-center justify-center gap-3"
                  >
                    <CalendarDays className="h-5 w-5" />
                    Schedule Consultation
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
