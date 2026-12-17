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
    <div className="p-6 space-y-6 w-full">
      <div>
        <h1 className="text-2xl font-bold">{formData.title} Submissions</h1>
        <p className="text-muted-foreground">
          View all entries submitted via Jotform.
        </p>
      </div>

      {fetchError ? (
        <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {fetchError}
        </div>
      ) : submissions.length === 0 ? (
        <div className="rounded-md border bg-white p-8 text-center text-sm text-muted-foreground">
          No submissions found for this form yet.
        </div>
      ) : (
        <div className="rounded-md border bg-white overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Submission ID</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {submissions.map((sub) => {
                const safeId = String(sub.id);
                const isNumericId = /^\d+$/.test(safeId);
                return (
                  <TableRow key={safeId}>
                    <TableCell className="font-medium">{safeId}</TableCell>
                    <TableCell>
                      {sub.created_at ? (
                        <FormattedDate value={sub.created_at} />
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell>
                      <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-700">
                        {sub.status || "Completed"}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      {isNumericId ? (
                        <a
                          href={`https://www.jotform.com/submission/${encodeURIComponent(safeId)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline text-sm"
                        >
                          View Details
                        </a>
                      ) : (
                        <span className="text-muted-foreground text-sm">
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
      )}
    </div>
  );
}
