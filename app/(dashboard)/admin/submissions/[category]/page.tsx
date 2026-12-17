export const dynamic = "force-dynamic";

import { FORMS_MAP } from "@/lib/form-category";
import { getFormSubmissions } from "@/lib/submissions-jotform";
import { verifySuperAdmin } from "@/lib/auth/check-auth";
import { notFound } from "next/navigation";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { FormattedDate } from "@/components/FormattedBookingDateTime";

interface JotformSubmission {
  id: string | number;
  created_at?: string;
  status?: string;
}

interface PageProps {
  params: Promise<{ category: string }>;
}

export default async function AdminFormPage({ params }: PageProps) {
  await verifySuperAdmin();

  const { category } = await params;
  const key = category.toLowerCase();
  const formData = Object.hasOwn(FORMS_MAP, key) ? FORMS_MAP[key] : undefined;

  if (!formData || !formData.jotformId) notFound();

  let submissions: JotformSubmission[] = [];
  let fetchError: string | null = null;

  try {
    submissions = await getFormSubmissions(formData.jotformId);
  } catch (err) {
    console.error("Failed to fetch Jotform submissions:", err);
    fetchError = "Unable to load form submissions right now. Please try again.";
  }

  return (
    <div className="min-h-screen w-full bg-slate-200/85">
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 md:py-10 lg:px-8">
        <div className="border-b border-slate-300 pb-6">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
            {formData.title} Submissions
          </h1>
          <p className="mt-1.5 text-sm font-medium text-slate-700 sm:text-base">
            View all entries submitted via Jotform.
          </p>
        </div>

        {fetchError ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
            {fetchError}
          </div>
        ) : submissions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm font-medium text-slate-600">
            No submissions found for this form yet.
          </div>
        ) : (
          <>
            {/* Mobile Stacked Cards */}
            <div className="divide-y divide-slate-200 rounded-2xl border border-slate-300 bg-white shadow-sm md:hidden">
              {submissions.map((sub) => {
                const safeId = String(sub.id);
                const isNumericId = /^\d+$/.test(safeId);
                return (
                  <div key={safeId} className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          Submission ID
                        </p>
                        <p className="break-all text-sm font-bold text-slate-900">
                          {safeId}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                        {sub.status || "Completed"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-2.5 text-sm">
                      <span className="font-medium text-slate-700">
                        {sub.created_at ? (
                          <FormattedDate value={sub.created_at} />
                        ) : (
                          "—"
                        )}
                      </span>
                      {isNumericId ? (
                        <a
                          href={`https://www.jotform.com/submission/${encodeURIComponent(safeId)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-blue-700 hover:underline"
                        >
                          View Details
                        </a>
                      ) : (
                        <span className="font-medium text-slate-500">
                          Unavailable
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table */}
            <div className="hidden overflow-x-auto rounded-2xl border border-slate-300 bg-white shadow-sm md:block">
              <Table>
                <TableHeader className="border-b border-slate-300/80 bg-slate-200/55">
                  <TableRow>
                    <TableHead className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      Submission ID
                    </TableHead>
                    <TableHead className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      Date
                    </TableHead>
                    <TableHead className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      Status
                    </TableHead>
                    <TableHead className="text-right text-xs font-bold uppercase tracking-wider text-slate-700">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-slate-200">
                  {submissions.map((sub) => {
                    const safeId = String(sub.id);
                    const isNumericId = /^\d+$/.test(safeId);
                    return (
                      <TableRow key={safeId} className="hover:bg-slate-50">
                        <TableCell className="font-bold text-slate-900">
                          {safeId}
                        </TableCell>
                        <TableCell className="font-medium text-slate-700">
                          {sub.created_at ? (
                            <FormattedDate value={sub.created_at} />
                          ) : (
                            "—"
                          )}
                        </TableCell>
                        <TableCell>
                          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                            {sub.status || "Completed"}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          {isNumericId ? (
                            <a
                              href={`https://www.jotform.com/submission/${encodeURIComponent(safeId)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sm font-semibold text-blue-700 hover:underline"
                            >
                              View Details
                            </a>
                          ) : (
                            <span className="text-sm font-medium text-slate-500">
                              Unavailable
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
