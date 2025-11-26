import { useState, useEffect } from 'react';
import api from '@/services/api.service';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

interface RedisKeyEditorProps {
  keyName: string;
  onClose: () => void;
  onUpdate: () => void;
}

export function RedisKeyEditor({ keyName, onClose, onUpdate }: RedisKeyEditorProps) {
  const [keyData, setKeyData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [value, setValue] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadKey();
  }, [keyName]);

  const loadKey = async () => {
    setIsLoading(true);
    try {
      const response = await api.get(`/admin/redis/key/${encodeURIComponent(keyName)}`);
      setKeyData(response.data);
      setValue(
        typeof response.data.value === 'string'
          ? response.data.value
          : JSON.stringify(response.data.value, null, 2)
      );
    } catch (error) {
      toast.error('Failed to load key');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      let parsedValue = value;
      try {
        parsedValue = JSON.parse(value);
      } catch {
        // Not JSON, keep as string
      }

      await api.put(`/admin/redis/key/${encodeURIComponent(keyName)}`, {
        value: parsedValue,
        type: keyData.type,
      });
      toast.success('Key updated successfully');
      onUpdate();
      onClose();
    } catch (error) {
      toast.error('Failed to update key');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete key "${keyName}"?`)) {
      return;
    }

    try {
      await api.delete(`/admin/redis/key/${encodeURIComponent(keyName)}`);
      toast.success('Key deleted successfully');
      onUpdate();
      onClose();
    } catch (error) {
      toast.error('Failed to delete key');
    }
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Key</Label>
        <Input value={keyName} disabled className="font-mono" />
      </div>
      <div className="space-y-2">
        <Label>Type</Label>
        <Input value={keyData.type} disabled />
      </div>
      <div className="space-y-2">
        <Label>TTL</Label>
        <Input value={keyData.ttl === -1 ? 'No expiry' : `${keyData.ttl}s`} disabled />
      </div>
      <div className="space-y-2">
        <Label>Value</Label>
        <textarea
          className="w-full min-h-[200px] p-2 border rounded font-mono text-sm"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
      </div>
      <div className="flex gap-2">
        <Button onClick={handleSave} disabled={isSaving}>
          {isSaving ? 'Saving...' : 'Save'}
        </Button>
        <Button variant="destructive" onClick={handleDelete}>
          Delete
        </Button>
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
      </div>
    </div>
  );
}

