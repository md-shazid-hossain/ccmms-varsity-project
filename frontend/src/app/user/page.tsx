"use client";

import { QueryNotice } from "@/components/query-notice";

import { useGetComplaintsQuery } from "@/lib/redux/api";
import { useCanQuery } from "@/lib/redux/hooks";

import { useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { StatusBadge } from "@/components/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function UserDashboardPage() {
  const [status, setStatus] = useState<string>("ALL");

  const canQuery = useCanQuery("USER");
  const query = useGetComplaintsQuery(status === "ALL" ? {} : { status }, { skip: !canQuery });
  const items = query.currentData?.items ?? [];

  return (
    <AppShell allowedRoles={["USER"]}>
      <QueryNotice query={query} />
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">My Complaints</h2>
          <p className="text-sm text-muted-foreground">
            Track your submitted maintenance issues.
          </p>
        </div>

        <Link
          href="/user/new"
          className={buttonVariants({ variant: "default" })}
        >
          New Complaint
        </Link>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <CardTitle className="text-base">Submitted Cases</CardTitle>

          <Select value={status} onValueChange={(v) => setStatus(v ?? "ALL")}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Filter status" />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="ALL">All Statuses</SelectItem>
              <SelectItem value="SUBMITTED">Submitted</SelectItem>
              <SelectItem value="UNDER_REVIEW">Under Review</SelectItem>
              <SelectItem value="NEEDS_INFORMATION">Needs Info</SelectItem>
              <SelectItem value="REJECTED">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>

        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reference</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Submitted</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {items.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-mono text-xs">
                    <Link
                      href={`/user/complaints/${c.id}`}
                      className="text-primary underline"
                    >
                      {c.reference}
                    </Link>
                  </TableCell>

                  <TableCell>{c.title}</TableCell>
                  <TableCell>{c.category?.name}</TableCell>

                  <TableCell>
                    <StatusBadge status={c.status} />
                  </TableCell>

                  <TableCell className="text-xs text-muted-foreground">
                    {new Date(c.createdAt).toLocaleDateString()}
                  </TableCell>
                </TableRow>
              ))}

              {query.isSuccess && !query.isFetching && items.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center text-muted-foreground py-8"
                  >
                    No complaints found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </AppShell>
  );
}
