"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { profileSchema, ProfileType } from "@/lib/schemas/profile.schema";
import { useForm, Controller, type Control } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth/auth-client";
import { useEffect, useState } from "react";
import {
  FiEdit2,
  FiX,
  FiCamera,
  FiUser,
  FiMail,
  FiLock,
} from "react-icons/fi";
import { toast } from "react-toastify";
import { CldUploadWidget } from "next-cloudinary";
import { useRouter } from "next/navigation";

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
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 lg:p-8 w-full">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Account Settings</h1>
        <p className="text-muted-foreground mt-1">
          Manage your profile information and account security.
        </p>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        {/* AVATAR SECTION */}
        <section className="bg-card border rounded-2xl p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <Controller
              control={form.control}
              name="image"
              render={({ field }) => (
                <div className="relative group">
                  <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-background ring-1 ring-border shadow-inner bg-muted flex items-center justify-center">
                    {field.value ? (
                      <img
                        src={field.value}
                        alt="Profile"
                        className="w-full h-full object-contain transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <FiUser className="w-10 h-10 text-muted-foreground" />
                    )}
                  </div>

                  <CldUploadWidget
                    signatureEndpoint="/api/upload-image"
                    options={{
                      maxFileSize: 2000000,
                      clientAllowedFormats: ["jpg", "jpeg", "png", "gif", "webp"],
                    }}
                    onSuccess={(result) => {
                      const info =
                        typeof result?.info === "object" && result.info !== null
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
                        className="absolute bottom-0 right-0 p-2.5 bg-primary text-primary-foreground rounded-full shadow-lg hover:bg-primary/90 transition-all hover:scale-105 active:scale-95"
                      >
                        <FiCamera className="w-4 h-4" />
                      </button>
                    )}
                  </CldUploadWidget>
                </div>
              )}
            />
            <div className="text-center sm:text-left">
              <h3 className="font-semibold text-lg">Profile Photo</h3>
              <p className="text-sm text-muted-foreground">
                JPG, GIF or PNG. Max size of 2MB.
              </p>
            </div>
          </div>
        </section>

        {/* PROFILE FIELDS SECTION */}
        <section className="bg-card border rounded-2xl p-6 shadow-sm space-y-6">
          <h3 className="font-semibold text-lg border-b pb-2">
            Personal Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <ProfileField
              name="firstName"
              label="First Name"
              control={form.control}
              isEditing={editingField === "firstName"}
              setEditing={setEditingField}
              icon={<FiUser className="w-4 h-4" />}
            />
            <ProfileField
              name="lastName"
              label="Last Name"
              control={form.control}
              isEditing={editingField === "lastName"}
              setEditing={setEditingField}
              icon={<FiUser className="w-4 h-4" />}
            />
          </div>

          <div className="pt-2">
            <label className="text-sm font-medium mb-1.5 block">
              Email Address
            </label>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 border text-muted-foreground cursor-not-allowed min-w-0">
              <FiMail className="w-4 h-4 shrink-0" />
              <span className="text-sm min-w-0 truncate">
                {form.getValues("email")}
              </span>
            </div>
          </div>
        </section>

        {/* PASSWORD SECTION */}
        <section className="bg-card border rounded-2xl p-6 shadow-sm space-y-6">
          <div className="flex items-center gap-2 border-b pb-2">
            <FiLock className="text-primary" />
            <h3 className="font-semibold text-lg">Security</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Current Password</label>
              <Input
                type="password"
                placeholder="••••••••"
                {...form.register("currentPassword")}
                className="h-10 shadow-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">New Password</label>
              <Input
                type="password"
                placeholder="••••••••"
                {...form.register("newPassword")}
                className="h-10 shadow-sm"
              />
            </div>
          </div>
          <p className="text-xs text-muted-foreground italic">
            Leave password fields blank if you don&apos;t want to change it.
          </p>
        </section>

        {/* ACTION BAR */}
        <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-4 py-4 border-t">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Button
              type="button"
              variant="outline"
              className="flex-1 sm:flex-none"
              onClick={() => {
                form.reset();
                setEditingField(null);
              }}
            >
              Reset
            </Button>
            <Button
              type="submit"
              className="flex-1 sm:flex-none min-w-[120px]"
              disabled={isUpdating || !form.formState.isDirty}
            >
              {isUpdating ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </div>
      </form>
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
          <label className="text-sm font-medium">{label}</label>
          {isEditing ? (
            <div className="flex gap-2 animate-in fade-in zoom-in-95 duration-200">
              <Input {...field} autoFocus className="h-10 shadow-sm" />
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="shrink-0 border"
                onClick={() => setEditing(null)}
              >
                <FiX className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div
              onClick={() => setEditing(name)}
              className="flex items-center justify-between px-3 h-10 rounded-lg border bg-background hover:border-primary/50 hover:bg-accent/50 transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-muted-foreground group-hover:text-primary shrink-0">
                  {icon}
                </span>
                <span className="text-sm font-medium truncate">
                  {field.value || "Not set"}
                </span>
              </div>
              <FiEdit2 className="w-3.5 h-3.5 text-muted-foreground opacity-60 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shrink-0" />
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
