'use client';

import { useRef, useState } from 'react';
import PageHeader from '@/components/Common/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { InputField } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import useAppStore from '@/store/useAppStore';
import api from '@/services/api';

export default function SettingsPage() {
  const user = useAppStore((s) => s.user);
  const setUser = useAppStore((s) => s.setUser);

  const fileInputRef = useRef(null);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarError, setAvatarError] = useState('');

  async function handleAvatarChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setAvatarError('');
    setAvatarUploading(true);
    try {
      const formData = new FormData();
      formData.append('avatar', file);
      const data = await api.upload('/accounts/me/avatar/', formData, 'PATCH');
      setUser({ ...user, avatar_url: data.avatar_url });
    } catch (err) {
      setAvatarError(err?.error || 'Avatar upload failed. Please try again.');
    } finally {
      setAvatarUploading(false);
      // Reset input so the same file can be re-selected
      e.target.value = '';
    }
  }

  return (
    <div>
      <PageHeader title="Settings" description="Manage your profile and preferences" />

      <Card className="max-w-2xl mb-6">
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Update your personal information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src={user?.avatar_url || ''} alt={user?.name} />
              <AvatarFallback className="text-lg">
                {(user?.name || 'U').slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>

            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={handleAvatarChange}
            />

            <div className="flex flex-col gap-1">
              <Button
                variant="outline"
                size="sm"
                disabled={avatarUploading}
                onClick={() => fileInputRef.current?.click()}
              >
                {avatarUploading ? 'Uploading…' : 'Change avatar'}
              </Button>
              <span className="text-xs text-muted-foreground">
                JPEG, PNG, WebP or GIF · max 5 MB
              </span>
              {avatarError && (
                <span className="text-xs text-destructive">{avatarError}</span>
              )}
            </div>
          </div>

          <InputField
            label="Display name"
            defaultValue={user?.name || ''}
            onChange={(e) => setUser({ ...user, name: e.target.value })}
          />
          <InputField label="Email" type="email" defaultValue={user?.email || ''} disabled />
          <Button>Save changes</Button>
        </CardContent>
      </Card>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Preferences</CardTitle>
          <CardDescription>Interview and notification settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <label className="flex items-center justify-between rounded-xl border border-border p-4 cursor-pointer hover:bg-muted/30">
            <span className="text-sm">Email me weekly progress reports</span>
            <input type="checkbox" className="rounded border-border text-accent" defaultChecked />
          </label>
          <label className="flex items-center justify-between rounded-xl border border-border p-4 cursor-pointer hover:bg-muted/30">
            <span className="text-sm">Enable camera by default</span>
            <input type="checkbox" className="rounded border-border text-accent" defaultChecked />
          </label>
        </CardContent>
      </Card>
    </div>
  );
}
