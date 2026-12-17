"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { profileSchema, ProfileType } from "@/lib/schemas/profile.schema";
import { useForm, Controller, type Control } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth/auth-client";
import { useEffect, useState } from "react";
import { FiEdit2, FiX, FiCamera, FiUser, FiMail, FiLock } from "react-icons/fi";
import { toast } from "react-toastify";
import { CldUploadWidget } from "next-cloudinary";
import { useRouter } from "next/navigation";
import { ProfilePageSkeleton } from "@/components/skeletons/PageSkeletons";

export default function UpdateProfile() {
  const { data: session, isPending, refetch } = authClient.useSession();
  const [editingField, setEditingField] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const router = useRouter();

  const form = useForm<ProfileType>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      image: "",
      currentPassword: "",
      newPassword: "",
    },
  });

  useEffect(() => {
    if (session?.user) {
      const [fName, ...lNames] = (session.user.name || "").split(" ");
      form.reset({
        firstName: fName || "",
        lastName: lNames.join(" ") || "",
        email: session.user.email || "",
        image: session.user.image || "",
        currentPassword: "",
        newPassword: "",
      });
    }
  }, [session, form]);

  async function onSubmit(values: ProfileType) {
    try {
      setIsUpdating(true);

      const { error: profileError } = await authClient.updateUser({
        name: `${values.firstName} ${values.lastName}`,
        image: values.image,
      });

      if (profileError) throw new Error(profileError.message);

      let passwordChanged = false;
      if (values.currentPassword && values.newPassword) {
        const { error: passError } = await authClient.changePassword({
          newPassword: values.newPassword,
          currentPassword: values.currentPassword,
          revokeOtherSessions: true,
        });

        if (passError) throw new Error(passError.message);
        passwordChanged = true;
      }

      await refetch();

      form.setValue("currentPassword", "");
      form.setValue("newPassword", "");
      setEditingField(null);

      toast.success(
        passwordChanged
          ? "Profile and password updated successfully!"
          : "Profile updated successfully!",
      );

      router.push("/dashboard");
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Something went wrong";
      toast.error(message);
    } finally {
      setIsUpdating(false);
    }
  }

  if (isPending) {
    return <ProfilePageSkeleton />;
  }

  return (
    <div className="min-h-screen w-full bg-slate-200/85">
      <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 md:py-10">
        <div className="mb-8 border-b border-slate-300 pb-6">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
            Account Settings
          </h1>
          <p className="mt-1.5 text-sm font-medium text-slate-700 sm:text-base">
            Manage your profile information and account security.
          </p>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* AVATAR SECTION */}
          <section className="rounded-2xl border border-slate-300 bg-white p-6 shadow-sm">
            <div className="flex flex-col items-center gap-6 sm:flex-row">
              <Controller
                control={form.control}
                name="image"
                render={({ field }) => (
                  <div className="relative group">
                    <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-slate-100 shadow-inner ring-1 ring-slate-300">
                      {field.value ? (
                        <img
                          src={field.value}
                          alt="Profile"
                          className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <FiUser className="h-10 w-10 text-slate-400" />
                      )}
                    </div>

                    <CldUploadWidget
                      signatureEndpoint="/api/upload-image"
                      options={{
                        maxFileSize: 2000000,
                        clientAllowedFormats: [
                          "jpg",
                          "jpeg",
                          "png",
                          "gif",
                          "webp",
                        ],
                      }}
                      onSuccess={(result) => {
                        const info =
                          typeof result?.info === "object" &&
                          result.info !== null
                            ? (result.info as { secure_url?: string })
                            : null;
                        if (info?.secure_url)
                          form.setValue("image", info.secure_url, {
                            shouldDirty: true,
                          });
                      }}
                    >
                      {({ open }) => (
                        <button
                          type="button"
                          onClick={() => open()}
                          aria-label="Upload profile photo"
                          className="absolute right-0 bottom-0 cursor-pointer rounded-full bg-blue-700 p-2.5 text-white shadow-md transition-all hover:scale-105 hover:bg-blue-800 active:scale-95"
                        >
                          <FiCamera className="h-4 w-4" />
                        </button>
                      )}
                    </CldUploadWidget>
                  </div>
                )}
              />
              <div className="text-center sm:text-left">
                <h3 className="text-lg font-bold text-slate-950">
                  Profile Photo
                </h3>
                <p className="text-sm font-medium text-slate-600">
                  JPG, GIF or PNG. Max size of 2MB.
                </p>
              </div>
            </div>
          </section>

          {/* PROFILE FIELDS SECTION */}
          <section className="space-y-6 rounded-2xl border border-slate-300 bg-white p-6 shadow-sm">
            <h3 className="border-b border-slate-200 pb-3 text-lg font-bold text-slate-950">
              Personal Information
            </h3>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <ProfileField
                name="firstName"
                label="First Name"
                control={form.control}
                isEditing={editingField === "firstName"}
                setEditing={setEditingField}
                icon={<FiUser className="h-4 w-4" />}
              />
              <ProfileField
                name="lastName"
                label="Last Name"
                control={form.control}
                isEditing={editingField === "lastName"}
                setEditing={setEditingField}
                icon={<FiUser className="h-4 w-4" />}
              />
            </div>

            <div className="pt-1">
              <label className="mb-1.5 block text-sm font-semibold text-slate-800">
                Email Address
              </label>
              <div className="flex min-w-0 cursor-not-allowed items-center gap-3 rounded-xl border border-slate-200 bg-slate-100 p-3 text-slate-600">
                <FiMail className="h-4 w-4 shrink-0 text-slate-500" />
                <span className="min-w-0 truncate text-sm font-medium">
                  {form.getValues("email")}
                </span>
              </div>
            </div>
          </section>

          {/* PASSWORD SECTION */}
          <section className="space-y-6 rounded-2xl border border-slate-300 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
              <FiLock className="text-blue-700" />
              <h3 className="text-lg font-bold text-slate-950">Security</h3>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-800">
                  Current Password
                </label>
                <Input
                  type="password"
                  placeholder="••••••••"
                  {...form.register("currentPassword")}
                  className="h-10 border-slate-300 shadow-2xs"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-800">
                  New Password
                </label>
                <Input
                  type="password"
                  placeholder="••••••••"
                  {...form.register("newPassword")}
                  className="h-10 border-slate-300 shadow-2xs"
                />
              </div>
            </div>
            <p className="text-xs font-medium italic text-slate-500">
              Leave password fields blank if you don&apos;t want to change it.
            </p>
          </section>

          {/* ACTION BAR */}
          <div className="flex flex-col-reverse items-center justify-between gap-4 border-t border-slate-300 pt-4 sm:flex-row">
            <div className="flex w-full items-center gap-3 sm:w-auto">
              <Button
                type="button"
                variant="outline"
                className="flex-1 cursor-pointer rounded-xl border-slate-300 bg-white font-semibold text-slate-900 hover:bg-slate-100 sm:flex-none"
                onClick={() => {
                  form.reset();
                  setEditingField(null);
                }}
              >
                Reset
              </Button>
              <Button
                type="submit"
                className="min-w-[140px] flex-1 cursor-pointer rounded-xl bg-blue-700 font-semibold text-white hover:bg-blue-800 sm:flex-none"
                disabled={isUpdating || !form.formState.isDirty}
              >
                {isUpdating ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

interface ProfileFieldProps {
  name: "firstName" | "lastName";
  label: string;
  control: Control<ProfileType>;
  isEditing: boolean;
  setEditing: (field: string | null) => void;
  icon: React.ReactNode;
}

function ProfileField({
  name,
  label,
  control,
  isEditing,
  setEditing,
  icon,
}: ProfileFieldProps) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <div className="space-y-1.5">
          <label className="text-sm font-semibold text-slate-800">{label}</label>
          {isEditing ? (
            <div className="flex gap-2 animate-in fade-in zoom-in-95 duration-200">
              <Input
                {...field}
                autoFocus
                className="h-10 border-slate-300 shadow-2xs"
              />
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="shrink-0 cursor-pointer border border-slate-300"
                onClick={() => setEditing(null)}
              >
                <FiX className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div
              onClick={() => setEditing(name)}
              className="group flex h-10 cursor-pointer items-center justify-between rounded-xl border border-slate-300 bg-white px-3 transition-all hover:border-blue-300 hover:bg-slate-50"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="shrink-0 text-slate-500 group-hover:text-blue-700">
                  {icon}
                </span>
                <span className="truncate text-sm font-semibold text-slate-900">
                  {field.value || "Not set"}
                </span>
              </div>
              <FiEdit2 className="h-3.5 w-3.5 shrink-0 text-slate-500 opacity-60 transition-opacity sm:opacity-0 sm:group-hover:opacity-100" />
            </div>
          )}
          {fieldState.invalid && (
            <p className="text-xs text-destructive mt-1">
              {fieldState.error?.message}
            </p>
          )}
        </div>
      )}
    />
  );
}
