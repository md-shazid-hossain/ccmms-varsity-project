"use client";

import { QueryNotice } from "@/components/query-notice";

import { useGetAdminSettingsQuery, useAddSettingMutation, useUpdateSettingMutation } from "@/lib/redux/api";
import { useCanQuery } from "@/lib/redux/hooks";

import { useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function AdminSettingsPage() {
  const canQuery = useCanQuery("ADMIN");
  const query = useGetAdminSettingsQuery(undefined, { skip: !canQuery });
  const data = query.data ?? { categories: [], locations: [], priorities: [] };
  const [addSetting] = useAddSettingMutation();
  const [updateSetting] = useUpdateSettingMutation();
  const [newName, setNewName] = useState("");
  const [newHours, setNewHours] = useState("48");

  async function addItem(type: "categories" | "locations" | "priorities") {
    if (newName.trim().length < 2)
      return toast.error("Name must be at least 2 characters");
    try {
      const body =
        type === "priorities"
          ? { name: newName.trim(), targetHours: Number(newHours) }
          : { name: newName.trim() };
      await addSetting({ type, body }).unwrap();
      toast.success("Added");
      setNewName("");
    } catch (e: any) {
      toast.error(e.message);
    }
  }

  async function toggle(
    type: "categories" | "locations" | "priorities",
    item: any,
  ) {
    try {
      await updateSetting({ type, id: item.id, active: !item.active }).unwrap();
      toast.success(item.active ? "Deactivated" : "Activated");
    } catch (e: any) {
      toast.error(e.message);
    }
  }

  return (
    <AppShell allowedRoles={["ADMIN"]}>
      <QueryNotice query={query} />
      <h2 className="text-2xl font-bold tracking-tight mb-6">
        Community Settings
      </h2>

      <Tabs defaultValue="categories">
        <TabsList className="mb-4">
          <TabsTrigger value="categories">Categories</TabsTrigger>
          <TabsTrigger value="locations">Locations</TabsTrigger>
          <TabsTrigger value="priorities">Priorities & Targets</TabsTrigger>
        </TabsList>

        {(["categories", "locations", "priorities"] as const).map((type) => (
          <TabsContent key={type} value={type}>
            <Card>
              <CardHeader className="flex flex-wrap flex-row items-center gap-3">
                <CardTitle className="text-base capitalize mr-auto">
                  {type}
                </CardTitle>
                <Input
                  className="w-52"
                  placeholder={`New ${type.slice(0, -1)} name`}
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                />
                {type === "priorities" && (
                  <Input
                    type="number"
                    min={1}
                    className="w-28"
                    placeholder="Hours"
                    value={newHours}
                    onChange={(e) => setNewHours(e.target.value)}
                  />
                )}
                <Button onClick={() => addItem(type)}>Add</Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      {type === "priorities" && (
                        <TableHead>Target Hours</TableHead>
                      )}
                      <TableHead>Status</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data[type].map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>{item.name}</TableCell>
                        {type === "priorities" && (
                          <TableCell>{item.targetHours}h</TableCell>
                        )}
                        <TableCell>
                          <Badge
                            variant={item.active ? "default" : "secondary"}
                          >
                            {item.active ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => toggle(type, item)}
                          >
                            {item.active ? "Deactivate" : "Activate"}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </AppShell>
  );
}
