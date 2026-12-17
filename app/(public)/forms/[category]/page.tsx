import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { FORMS_MAP } from "@/lib/form-category";

interface PageProps {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ form?: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const categorySlug = resolvedParams.category.toLowerCase();
  const formData = Object.hasOwn(FORMS_MAP, categorySlug)
    ? FORMS_MAP[categorySlug]
    : undefined;

  return {
    title: formData
      ? `${formData.title} | KS Global Services`
      : "Form | KS Global Services",
    robots: { index: false, follow: false },
  };
}

export default async function FormCategoryPage({
  params,
  searchParams,
}: PageProps) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;

  const categorySlug = resolvedParams.category.toLowerCase();
  const formData = Object.hasOwn(FORMS_MAP, categorySlug)
    ? FORMS_MAP[categorySlug]
    : undefined;

  if (!formData) {
    notFound();
  }

  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session?.user) {
    const formQuery = resolvedSearchParams.form
      ? `?form=${encodeURIComponent(resolvedSearchParams.form)}`
      : "";
    redirect(
      `/auth/sign-in?callbackUrl=${encodeURIComponent(`/forms/${categorySlug}${formQuery}`)}`,
    );
  }

  let activeJotformId: string | undefined;
  let activeTitle: string = formData.title;

  const hasSubForms =
    formData.subForms && Object.keys(formData.subForms).length > 0;

  if (hasSubForms) {
    const formKey = resolvedSearchParams.form;

    if (formKey && Object.hasOwn(formData.subForms!, formKey)) {
      activeJotformId = formData.subForms![formKey].jotformId;
      activeTitle = formData.subForms![formKey].title;
    } else {
      const firstKey = Object.keys(formData.subForms!);
      activeJotformId = formData.subForms![firstKey[0]].jotformId;
      activeTitle = formData.subForms![firstKey[0]].title;
    }
  } else {
    activeJotformId = formData.jotformId;
  }

  if (!activeJotformId) {
    notFound();
  }

  return (
    <div className="container max-w-5xl mx-auto py-10 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">{activeTitle}</h1>
        <p className="text-muted-foreground">
          Please complete the form below to proceed with your request.
        </p>
      </div>

      <div className="w-full overflow-hidden rounded-xl border shadow-lg bg-white">
        <iframe
          id={`jotform-iframe-${activeJotformId}`}
          title={activeTitle}
          src={`https://form.jotform.com/${activeJotformId}`}
          className="w-full"
          style={{
            minHeight: "800px",
            border: "none",
          }}
          allow="clipboard-read; clipboard-write"
          allowFullScreen
        />
      </div>
    </div>
  );
}
