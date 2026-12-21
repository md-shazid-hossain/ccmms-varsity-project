"use client";

import { QueryNotice } from "@/components/query-notice";

import { useGetComplaintQuery, useComplaintActionMutation } from "@/lib/redux/api";
import { useCanQuery } from "@/lib/redux/hooks";

import { useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/app-shell";
import { StatusBadge } from "@/components/status-badge";
import { downloadProtectedFile } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

export default function UserComplaintDetailPage() {
  const { id } = useParams<{ id: string }>();
  const canQuery = useCanQuery("USER");
  const query = useGetComplaintQuery(id, { skip: !canQuery || !id });
  const data = query.currentData;
  const [complaintAction] = useComplaintActionMutation();
  const [clarificationText, setClarificationText] = useState("");

  if (!data) {
    return (
      <AppShell allowedRoles={["USER"]}>
        <QueryNotice query={query} />
      </AppShell>
    );
  }

  const { complaint, clarifications, attachments, timeline } = data;

  async function submitClarification(e: React.FormEvent) {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append("responseText", clarificationText);
      await complaintAction({ id, action: "clarifications/respond", body: fd }).unwrap();
      toast.success("Clarification submitted");
      setClarificationText("");
    } catch (err: any) {
      toast.error(err.message);
    }
  }


  return (
    <AppShell allowedRoles={["USER"]}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-mono text-xs text-muted-foreground">
              {complaint.reference}
            </p>
            <h2 className="text-2xl font-bold">{complaint.title}</h2>
          </div>
          <StatusBadge
            status={complaint.status}
            overdue={complaint.isOverdue}
          />
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>{complaint.originalDescription}</p>
            <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
              <span>Category: {complaint.category?.name}</span>
              <span>Location: {complaint.location?.name}</span>
              {complaint.priority && (
                <span>Priority: {complaint.priority.name}</span>
              )}
              {complaint.dueAt && (
                <span>
                  Target: {new Date(complaint.dueAt).toLocaleString()}
                </span>
              )}
            </div>
            {complaint.rejectionReason && (
              <p className="rounded-md border border-destructive/40 bg-destructive/10 p-3">
                <strong>Rejection reason:</strong> {complaint.rejectionReason}
              </p>
            )}
            {attachments.length > 0 && (
              <div className="pt-2 space-y-1">
                <p className="font-medium">Attachments</p>
                <div className="flex flex-wrap gap-2">
                  {attachments.map((att: any) => (
                    <Button
                      key={att.id}
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        downloadProtectedFile(
                          `/attachments/${att.id}/download`,
                          att.fileName,
                        )
                      }
                    >
                      {att.fileName}
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {complaint.status === "NEEDS_INFORMATION" && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                Clarification Requested
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm">
                {clarifications[clarifications.length - 1]?.requestText}
              </p>
              <form onSubmit={submitClarification} className="space-y-3">
                <Textarea
                  required
                  minLength={5}
                  placeholder="Provide the requested details..."
                  value={clarificationText}
                  onChange={(e) => setClarificationText(e.target.value)}
                />
                <Button type="submit">Submit Clarification</Button>
              </form>
            </CardContent>
          </Card>
        )}


        <Card>
          <CardHeader>
            <CardTitle className="text-base">Timeline</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {timeline.map((ev: any) => (
              <div
                key={ev.id}
                className="flex justify-between gap-4 border-b border-border pb-2 last:border-0"
              >
                <span>
                  <strong>{ev.eventType.replace(/_/g, " ")}</strong>
                  {ev.reason ? ` — ${ev.reason}` : ""}
                </span>
                <span className="text-xs text-muted-foreground whitespace-nowrap">
                  {new Date(ev.occurredAt).toLocaleString()}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
