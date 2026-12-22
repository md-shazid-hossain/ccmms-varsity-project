"use client";

import { QueryNotice } from "@/components/query-notice";

import {
  useGetPublicSettingsQuery,
  useCreateComplaintMutation,
} from "@/lib/redux/api";
import { useCanQuery } from "@/lib/redux/hooks";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function NewComplaintPage() {
  const router = useRouter();
  const canQuery = useCanQuery("USER");
  const query = useGetPublicSettingsQuery(undefined, { skip: !canQuery });
  const refData = query.data ?? { categories: [], locations: [] };
  const [createComplaint, { isLoading: submitting }] =
    useCreateComplaintMutation();
  // Stable per-form submissionToken prevents duplicate complaints on retries/double-clicks (FR-09)
  const [submissionToken] = useState(() => crypto.randomUUID());
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [locationId, setLocationId] = useState("");
  const [files, setFiles] = useState<FileList | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append("title", title);
      fd.append("originalDescription", description);
      fd.append("categoryId", categoryId);
      fd.append("locationId", locationId);
      fd.append("submissionToken", submissionToken);
      if (files) {
        Array.from(files)
          .slice(0, 3)
          .forEach((f) => fd.append("files", f));
      }

      const created = await createComplaint(fd).unwrap();
      toast.success(`Complaint submitted: ${created.reference}`);
      router.push(`/user/complaints/${created.id}`);
    } catch (err: any) {
      toast.error(err.message);
    }
  }

  return (
    <AppShell allowedRoles={["USER"]}>
      <QueryNotice query={query} />
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Report a Maintenance Issue</CardTitle>
          <CardDescription>
            Attach up to 3 JPEG, PNG, or PDF files (max 5 MB each). For
            emergencies, call local emergency services immediately.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Category</Label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs outline-none focus:border-ring focus:ring-2 focus:ring-ring/50"
                >
                  <option value="">Select category</option>
                  {refData.categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label>Location</Label>
                <select
                  value={locationId}
                  onChange={(e) => setLocationId(e.target.value)}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs outline-none focus:border-ring focus:ring-2 focus:ring-ring/50"
                >
                  <option value="">Select location</option>
                  {refData.locations.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                required
                minLength={5}
                maxLength={120}
                placeholder="e.g., Streetlight not working near Block B entrance"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="desc">Description</Label>
              <Textarea
                id="desc"
                required
                minLength={10}
                maxLength={2000}
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="files">
                Evidence Photos / PDF (optional, max 3)
              </Label>
              <Input
                id="files"
                type="file"
                multiple
                accept="image/jpeg,image/png,application/pdf"
                onChange={(e) => setFiles(e.target.files)}
              />
            </div>

            <Button
              type="submit"
              disabled={submitting || !categoryId || !locationId}
            >
              {submitting ? "Submitting..." : "Submit Complaint"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </AppShell>
  );
}
