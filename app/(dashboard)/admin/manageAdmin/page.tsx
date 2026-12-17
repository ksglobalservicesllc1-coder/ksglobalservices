"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { UserPlus, Users, Settings } from "lucide-react";
import CreateAdminForm from "../../components/manageAdmin/CreateAdminForm";
import DisplayAdmin from "../../components/manageAdmin/DisplayAdmin";
import { useState } from "react";

export default function ManageAdmin() {

  const [tab, setTab] = useState("view");

  return (
    <div className="min-h-screen w-full bg-slate-200/85">
      <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 md:py-10 lg:px-8">
        {/* Header Section */}
        <header className="flex flex-col gap-2 border-b border-slate-300 pb-6">
          <div className="flex items-center gap-2 text-blue-700">
            <Settings className="h-5 w-5" />
            <span className="text-xs font-bold uppercase tracking-widest">
              System Auth
            </span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
            Team Management
          </h1>
          <p className="text-sm font-medium text-slate-700 sm:text-base">
            Create, monitor, and remove administrative privileges across your
            team.
          </p>
        </header>

        <Tabs value={tab} onValueChange={setTab} className="w-full">
          <div className="mb-8 flex justify-center">
            <TabsList className="grid w-full max-w-md grid-cols-2 items-stretch rounded-xl border border-slate-300 bg-white p-1 shadow-2xs group-data-[orientation=horizontal]/tabs:h-11">
              <TabsTrigger
                value="view"
                className="flex h-full cursor-pointer items-center justify-center gap-2 rounded-lg py-0 font-semibold text-slate-700 data-[state=active]:bg-blue-700 data-[state=active]:text-white"
              >
                <Users className="h-4 w-4" /> View List
              </TabsTrigger>
              <TabsTrigger
                value="create"
                className="flex h-full cursor-pointer items-center justify-center gap-2 rounded-lg py-0 font-semibold text-slate-700 data-[state=active]:bg-blue-700 data-[state=active]:text-white"
              >
                <UserPlus className="h-4 w-4" /> Add Member
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="view" className="mt-0 outline-none">
            <Card className="gap-0 overflow-hidden rounded-2xl border border-slate-300 bg-white py-0 shadow-sm">
              <CardContent className="p-0">
                <DisplayAdmin />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="create" className="mt-0 outline-none">
            <Card className="mx-auto max-w-2xl gap-0 overflow-hidden rounded-2xl border border-slate-300 bg-white py-0 shadow-sm">
              <CardHeader className="space-y-1 border-b border-slate-300/80 bg-slate-200/55 py-5">
                <CardTitle className="text-xl font-bold text-slate-950">
                  Create Team Member
                </CardTitle>
                <CardDescription className="font-medium text-slate-700">
                  Setup a new profile. They will receive access immediately.
                </CardDescription>
              </CardHeader>
              <CardContent className="py-6">
                <CreateAdminForm onSuccess={() => setTab("view")} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
