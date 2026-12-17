"use client";

import { useEffect, useState } from "react";
import { getAdmins } from "@/app/actions/public/adminAction";
import { deleteAdmin } from "@/app/actions/manageAdminsAction";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Loader2, Trash2, Users } from "lucide-react";
import { AdminTableSkeleton } from "@/components/skeletons/PageSkeletons";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface Admin {
  _id: string;
  name: string;
  image?: string;
  email?: string;
}

export default function DisplayAdmin() {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchAdmins = async () => {
    try {
      const result = await getAdmins();
      if (result.success && result.data) {
        setAdmins(result.data as unknown as Admin[]);
      } else {
        setError(result.error || "Failed to load admins.");
      }
    } catch {
      setError("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmins();
  }, []);

  const handleDelete = async (userId: string) => {
    setDeletingId(userId);
    try {
      const result = await deleteAdmin(userId);
      if (result.success) {
        setAdmins((prev) => prev.filter((admin) => admin._id !== userId));
        toast.success("Administrator removed.");
      } else {
        toast.error(result.error || "Failed to remove administrator.");
      }
    } catch {
      toast.error("Failed to remove administrator.");
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return <AdminTableSkeleton />;
  }

  return (
    <div className="w-full">
      <div className="flex items-center justify-between border-b border-slate-300/80 bg-slate-200/55 px-4 py-4 sm:px-6">
        <h3 className="font-bold text-slate-950">Team</h3>
        <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">
          {admins.length} ACTIVE
        </span>
      </div>

      {error ? (
        <div className="p-8 text-center text-sm font-medium text-destructive">
          {error}
        </div>
      ) : (
        <>
          <div className="w-full overflow-x-auto">
            <Table>
              <TableHeader className="border-b border-slate-200 bg-slate-100/80">
                <TableRow>
                  <TableHead className="py-3.5 pl-4 text-xs font-bold uppercase tracking-wider text-slate-700 sm:pl-6">
                    Member
                  </TableHead>
                  <TableHead className="hidden text-xs font-bold uppercase tracking-wider text-slate-700 md:table-cell">
                    ID Reference
                  </TableHead>
                  <TableHead className="pr-4 text-right text-xs font-bold uppercase tracking-wider text-slate-700 sm:pr-6">
                    Manage
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-slate-200">
                {admins.map((admin) => (
                  <TableRow
                    key={admin._id}
                    className="group transition-colors hover:bg-slate-50"
                  >
                    <TableCell className="py-4 pl-4 sm:pl-6">
                      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                        <Avatar className="h-10 w-10 shrink-0 border border-slate-200 shadow-2xs transition-transform group-hover:scale-105">
                          <AvatarImage
                            className="object-cover object-top"
                            src={admin.image}
                            alt={admin.name}
                          />
                          <AvatarFallback className="bg-slate-200 font-bold text-slate-700">
                            {admin.name.substring(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex min-w-0 flex-col">
                          <span className="max-w-[160px] truncate font-bold text-slate-900 sm:max-w-none">
                            {admin.name}
                          </span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <code className="rounded-md border border-slate-200 bg-slate-100 px-2 py-1 text-[11px] font-semibold uppercase text-slate-700">
                        {admin._id.slice(-8)}
                      </code>
                    </TableCell>
                    <TableCell className="pr-4 text-right sm:pr-6">
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="cursor-pointer rounded-full text-slate-500 transition-all hover:bg-red-50 hover:text-red-600"
                            disabled={deletingId === admin._id}
                          >
                            {deletingId === admin._id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="rounded-2xl">
                          <AlertDialogHeader>
                            <AlertDialogTitle>Revoke Access?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This will permanently remove{" "}
                              <span className="font-bold text-slate-900">
                                {admin.name}
                              </span>
                              . They will immediately lose all administrative
                              capabilities.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter className="gap-2 sm:gap-0 md:gap-2">
                            <AlertDialogCancel className="cursor-pointer rounded-xl">
                              Keep Member
                            </AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDelete(admin._id)}
                              className="cursor-pointer rounded-xl bg-red-600 hover:bg-red-700"
                            >
                              Revoke Access
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {admins.length === 0 && (
            <div className="px-6 py-14 text-center sm:p-20">
              <div className="inline-flex p-4 bg-slate-100 rounded-full mb-4">
                <Users className="w-8 h-8 text-slate-300" />
              </div>
              <p className="text-slate-500 font-medium">
                No administrators found.
              </p>
              <p className="text-sm text-slate-400">
                Switch to the &apos;Add Member&apos; tab to get started.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
