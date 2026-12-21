"use client";

import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function TechnicianHomePage() {
  return (
    <AppShell allowedRoles={["TECHNICIAN"]}>
      <Card>
        <CardHeader><CardTitle>Technician Workspace</CardTitle></CardHeader>
        <CardContent>Technician job assignment and processing are planned for Update 3. Your account and profile are available now.</CardContent>
      </Card>
    </AppShell>
  );
}
