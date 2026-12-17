import type { Metadata } from "next";
import fetchAdminsByEventCategory from "@/app/actions/public/GetAllAdminsForEventGategory";
import { EVENTS_CATEGORIES } from "@/lib/constants/event-categories";
import { slugToCategory } from "@/lib/slug";
import AdminListClient, { type PublicAdminItem } from "./AdminListClient";

interface PageProps {
  params: Promise<{ category: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { category } = await params;
  const decodedCategory = slugToCategory(category, EVENTS_CATEGORIES);

  if (!decodedCategory) {
    return {
      title: "Category Not Found | KS Global Services",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: `${decodedCategory} Specialists | KS Global Services`,
    description: `Schedule a consultation with our ${decodedCategory} specialists at KS Global Services.`,
  };
}

export default async function AdminListPage({ params }: PageProps) {
  const { category } = await params;
  const decodedCategory = slugToCategory(category, EVENTS_CATEGORIES);

  if (!decodedCategory) {
    return (
      <div className="px-4 text-center py-20 font-medium text-gray-500">
        Invalid category
      </div>
    );
  }

  const admins = (await fetchAdminsByEventCategory(
    decodedCategory,
  )) as PublicAdminItem[];

  return <AdminListClient category={decodedCategory} admins={admins} />;
}
