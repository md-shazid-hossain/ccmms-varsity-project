"use client";

import { QueryNotice } from "@/components/query-notice";

import { updateSessionProfile } from "@/lib/redux/auth-slice";

import { useGetMeQuery, useUpdateProfileMutation, useChangePasswordMutation } from "@/lib/redux/api";
import { useCanQuery, useAppDispatch } from "@/lib/redux/hooks";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ProfilePage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const canQuery = useCanQuery();
  const query = useGetMeQuery(undefined, { skip: !canQuery });
  const [updateProfile, { isLoading: saving }] = useUpdateProfileMutation();
  const [changePasswordRequest, { isLoading: changingPassword }] = useChangePasswordMutation();
  const dispatch = useAppDispatch();
  useEffect(() => {
    if (query.data) {
      setName(query.data.name || "");
      setPhone(query.data.phone || "");
    }
  }, [query.data]);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    try {
      const updated = await updateProfile({ name, phone }).unwrap();
      dispatch(updateSessionProfile(updated));
      toast.success("Profile updated");
    } catch (err: any) {
      toast.error(err.message);
    }
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    try {
      await changePasswordRequest({ currentPassword, newPassword }).unwrap();
      toast.success("Password changed");
      setCurrentPassword("");
      setNewPassword("");
    } catch (err: any) {
      toast.error(err.message);
    }
  }

  return (
    <AppShell allowedRoles={["USER", "ADMIN", "TECHNICIAN"]}>
      <QueryNotice query={query} />
      <h2 className="text-2xl font-bold tracking-tight mb-6">
        Profile & Security
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Personal Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={saveProfile} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <Button type="submit" disabled={saving || !query.data}>Save Profile</Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Change Password</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={changePassword} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="curr">Current Password</Label>
                <Input
                  id="curr"
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="next">New Password (min 12 chars)</Label>
                <Input
                  id="next"
                  type="password"
                  required
                  minLength={12}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
              <Button type="submit" disabled={changingPassword}>Update Password</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
