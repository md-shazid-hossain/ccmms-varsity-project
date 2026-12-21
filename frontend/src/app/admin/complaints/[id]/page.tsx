"use client";

import { QueryNotice } from "@/components/query-notice";

import {
  useGetComplaintQuery,
  useGetPublicSettingsQuery,
  useComplaintActionMutation,
  type ComplaintAction,
} from "@/lib/redux/api";
import { useCanQuery } from "@/lib/redux/hooks";

import { useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/app-shell";
import { StatusBadge } from "@/components/status-badge";
import { downloadProtectedFile } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function AdminComplaintDetailPage() {
  const { id } = useParams<{ id: string }>();
  const canQuery = useCanQuery("ADMIN");
  const query = useGetComplaintQuery(id, { skip: !canQuery || !id });
  const data = query.currentData;
  const settings = useGetPublicSettingsQuery(undefined, { skip: !canQuery });
  const priorities = settings.data?.priorities ?? [];
  const [complaintAction] = useComplaintActionMutation();

  const [priorityId, setPriorityId] = useState("");
  const [reason, setReason] = useState("");
  if (!data) {
    return (
      <AppShell allowedRoles={["ADMIN"]}>
        <QueryNotice query={query} />
      </AppShell>
    );
  }

  const { complaint, attachments, timeline } = data;

  async function runAction(
    action: ComplaintAction,
    method: "POST" | "PATCH",
    body: Record<string, unknown>,
    okMsg: string,
  ) {
    try {
      await complaintAction({ id, action, method, body }).unwrap();
      toast.success(okMsg);
      setReason("");
    } catch (err: any) {
      toast.error(err.message);
    }
  }

  return (
    <AppShell allowedRoles={["ADMIN"]}>
      <div className="space-y-6">
        <QueryNotice query={settings} />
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
            <CardTitle className="text-base">Complaint Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>{complaint.originalDescription}</p>
            <p className="text-xs text-muted-foreground">
              Resident: {complaint.user?.name} · Category:{" "}
              {complaint.category?.name} · Location: {complaint.location?.name}{" "}
              · Target:{" "}
              {complaint.dueAt
                ? new Date(complaint.dueAt).toLocaleString()
                : "Not set"}
            </p>
            {attachments.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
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
            )}
          </CardContent>
        </Card>

        {["SUBMITTED", "UNDER_REVIEW"].includes(complaint.status) && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Review & Set Priority</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap items-end gap-3">
              <div className="space-y-1">
                <Label>Priority</Label>
                <select
                  value={priorityId}
                  onChange={(e) => setPriorityId(e.target.value)}
                  className="h-9 w-48 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs outline-none focus:border-ring focus:ring-2 focus:ring-ring/50"
                >
                  <option value="">Select priority</option>
                  {priorities.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.targetHours}h)
                    </option>
                  ))}
                </select>
              </div>
              <Button
                onClick={() =>
                  runAction(
                    "review",
                    "PATCH",
                    {
                      version: complaint.version,
                      priorityId: priorityId || undefined,
                    },
                    "Complaint reviewed",
                  )
                }
              >
                Save Review
              </Button>
            </CardContent>
          </Card>
        )}

        {complaint.status === "UNDER_REVIEW" && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                Clarification or Rejection
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Textarea
                placeholder="Reason or requested details (min 5 chars)..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  onClick={() =>
                    runAction(
                      "clarifications",
                      "POST",
                      { version: complaint.version, requestText: reason },
                      "Clarification requested",
                    )
                  }
                >
                  Request Clarification
                </Button>
                <Button
                  variant="destructive"
                  onClick={() =>
                    runAction(
                      "reject",
                      "POST",
                      { version: complaint.version, reason },
                      "Complaint rejected",
                    )
                  }
                >
                  Reject Complaint
                </Button>
              </div>
            </CardContent>
          </Card>
        )}


        <Card>
          <CardHeader>
            <CardTitle className="text-base">Audit Timeline</CardTitle>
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
