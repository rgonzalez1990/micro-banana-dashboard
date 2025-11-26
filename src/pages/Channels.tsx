import { useState, useEffect } from 'react';
import api from '@/services/api.service';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import { RefreshCw, Edit, Hash, MessageSquare, Wifi, Plus } from 'lucide-react';

interface PlatformConfig {
  instanceId?: string;
  token?: string;
  webhookUrl?: string;
  apiEndpoint?: string;
}

interface ChannelFeatures {
  audioTranscription: boolean;
  imageProcessing: boolean;
  paymentIntegration: boolean;
  quoteSupport: boolean;
  realtimeUpdates: boolean;
}

interface Channel {
  _id: string;
  name: string;
  type: 'whatsapp' | 'waba' | 'botmaker' | 'telegram' | 'custom';
  status: 'active' | 'inactive';
  platformConfig?: PlatformConfig;
  primaryAgentId?: string | { _id: string; name: string };
  fallbackAgentId?: string;
  activeConversations: number;
  totalMessages: number;
  features?: ChannelFeatures;
  createdAt: string;
  updatedAt: string;
}

interface AgentOption {
  _id: string;
  name: string;
}

export function Channels() {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedChannel, setSelectedChannel] = useState<Channel | null>(null);
  const [editForm, setEditForm] = useState<Partial<Channel>>({});
  const [saving, setSaving] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [agents, setAgents] = useState<AgentOption[]>([]);
  const [newChannel, setNewChannel] = useState<Partial<Channel>>({
    name: '',
    type: 'whatsapp',
    status: 'active',
    primaryAgentId: '',
    platformConfig: {},
    features: {
      audioTranscription: false,
      imageProcessing: false,
      paymentIntegration: false,
      quoteSupport: true,
      realtimeUpdates: true,
    },
  });

  const fetchChannels = async () => {
    setLoading(true);
    try {
      const response = await api.get('/admin/channels');
      setChannels(response.data);
    } catch (error: any) {
      toast.error('Failed to load channels');
    } finally {
      setLoading(false);
    }
  };

  const fetchAgents = async () => {
    try {
      const response = await api.get('/admin/agents');
      setAgents(response.data.map((a: any) => ({ _id: a._id, name: a.name })));
    } catch (error: any) {
      console.error('Failed to load agents for select');
    }
  };

  useEffect(() => {
    fetchChannels();
    fetchAgents();
  }, []);

  const openEditDialog = (channel: Channel) => {
    setSelectedChannel(channel);
    setEditForm(channel);
  };

  const handleSave = async () => {
    if (!selectedChannel) return;
    setSaving(true);
    try {
      await api.put(`/admin/channels/${selectedChannel._id}`, editForm);
      toast.success('Channel updated successfully');
      setSelectedChannel(null);
      fetchChannels();
    } catch (error: any) {
      toast.error('Failed to update: ' + (error.response?.data?.message || error.message));
    } finally {
      setSaving(false);
    }
  };

  const handleCreate = async () => {
    if (!newChannel.name || !newChannel.type) {
      toast.error('Name and Type are required');
      return;
    }
    if (!newChannel.primaryAgentId) {
      toast.error('Primary Agent is required');
      return;
    }
    setSaving(true);
    try {
      await api.post('/admin/channels', newChannel);
      toast.success('Channel created successfully');
      setShowAddDialog(false);
      setNewChannel({
        name: '',
        type: 'whatsapp',
        status: 'active',
        primaryAgentId: '',
        platformConfig: {},
        features: {
          audioTranscription: false,
          imageProcessing: false,
          paymentIntegration: false,
          quoteSupport: true,
          realtimeUpdates: true,
        },
      });
      fetchChannels();
    } catch (error: any) {
      toast.error('Failed to create: ' + (error.response?.data?.message || error.message));
    } finally {
      setSaving(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const colors = {
      active: 'bg-green-100 text-green-800',
      inactive: 'bg-gray-100 text-gray-800',
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[status as keyof typeof colors] || 'bg-gray-100'}`}>
        {status}
      </span>
    );
  };

  const getTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      whatsapp: 'bg-green-100 text-green-800',
      waba: 'bg-green-100 text-green-800',
      botmaker: 'bg-blue-100 text-blue-800',
      telegram: 'bg-sky-100 text-sky-800',
      custom: 'bg-purple-100 text-purple-800',
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[type] || 'bg-gray-100'}`}>
        {type}
      </span>
    );
  };

  const getAgentName = (agentId: string | { _id: string; name: string } | undefined) => {
    if (!agentId) return 'N/A';
    if (typeof agentId === 'object' && agentId.name) {
      return agentId.name;
    }
    return agentId?.toString().slice(-6) || 'N/A';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Channels</h1>
          <p className="text-gray-500">Messaging platform connections</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setShowAddDialog(true)} size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Add Channel
          </Button>
          <Button onClick={fetchChannels} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Channels</CardTitle>
            <Hash className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{channels.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active</CardTitle>
            <Wifi className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{channels.filter(c => c.status === 'active').length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">WhatsApp</CardTitle>
            <MessageSquare className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{channels.filter(c => c.type === 'whatsapp' || c.type === 'waba').length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Messages</CardTitle>
            <MessageSquare className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{channels.reduce((a, c) => a + (c.totalMessages || 0), 0).toLocaleString()}</div>
          </CardContent>
        </Card>
      </div>

      {/* Channels Table */}
      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Instance ID</TableHead>
                <TableHead>Primary Agent</TableHead>
                <TableHead>Active Convs</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {channels.map((channel) => (
                <TableRow key={channel._id}>
                  <TableCell className="font-medium">{channel.name}</TableCell>
                  <TableCell>{getTypeBadge(channel.type)}</TableCell>
                  <TableCell>{getStatusBadge(channel.status)}</TableCell>
                  <TableCell className="font-mono text-sm">{channel.platformConfig?.instanceId || 'N/A'}</TableCell>
                  <TableCell>{getAgentName(channel.primaryAgentId)}</TableCell>
                  <TableCell>{channel.activeConversations}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm" onClick={() => openEditDialog(channel)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={!!selectedChannel} onOpenChange={() => setSelectedChannel(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Channel: {selectedChannel?.name}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input
                value={editForm.name || ''}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Type</Label>
              <select
                className="w-full border rounded-md p-2"
                value={editForm.type || 'whatsapp'}
                onChange={(e) => setEditForm({ ...editForm, type: e.target.value as any })}
              >
                <option value="whatsapp">WhatsApp (UltraMsg)</option>
                <option value="waba">WABA</option>
                <option value="botmaker">Botmaker</option>
                <option value="telegram">Telegram</option>
                <option value="custom">Custom</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <select
                className="w-full border rounded-md p-2"
                value={editForm.status || 'active'}
                onChange={(e) => setEditForm({ ...editForm, status: e.target.value as any })}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            {/* Platform Config */}
            <div className="col-span-2 border-t pt-4 mt-2">
              <h3 className="font-medium mb-4">Platform Configuration</h3>
            </div>
            <div className="space-y-2">
              <Label>Instance ID</Label>
              <Input
                value={editForm.platformConfig?.instanceId || ''}
                onChange={(e) => setEditForm({
                  ...editForm,
                  platformConfig: { ...editForm.platformConfig, instanceId: e.target.value }
                })}
              />
            </div>
            <div className="space-y-2">
              <Label>Token</Label>
              <Input
                type="password"
                value={editForm.platformConfig?.token || ''}
                onChange={(e) => setEditForm({
                  ...editForm,
                  platformConfig: { ...editForm.platformConfig, token: e.target.value }
                })}
              />
            </div>
            <div className="space-y-2">
              <Label>Webhook URL</Label>
              <Input
                value={editForm.platformConfig?.webhookUrl || ''}
                onChange={(e) => setEditForm({
                  ...editForm,
                  platformConfig: { ...editForm.platformConfig, webhookUrl: e.target.value }
                })}
              />
            </div>
            <div className="space-y-2">
              <Label>API Endpoint</Label>
              <Input
                value={editForm.platformConfig?.apiEndpoint || ''}
                onChange={(e) => setEditForm({
                  ...editForm,
                  platformConfig: { ...editForm.platformConfig, apiEndpoint: e.target.value }
                })}
              />
            </div>

            {/* Features */}
            <div className="col-span-2 border-t pt-4 mt-2">
              <h3 className="font-medium mb-4">Features</h3>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="audioTranscription"
                checked={editForm.features?.audioTranscription || false}
                onChange={(e) => setEditForm({
                  ...editForm,
                  features: { ...editForm.features!, audioTranscription: e.target.checked }
                })}
                className="h-4 w-4"
              />
              <Label htmlFor="audioTranscription">Audio Transcription</Label>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="imageProcessing"
                checked={editForm.features?.imageProcessing || false}
                onChange={(e) => setEditForm({
                  ...editForm,
                  features: { ...editForm.features!, imageProcessing: e.target.checked }
                })}
                className="h-4 w-4"
              />
              <Label htmlFor="imageProcessing">Image Processing</Label>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="paymentIntegration"
                checked={editForm.features?.paymentIntegration || false}
                onChange={(e) => setEditForm({
                  ...editForm,
                  features: { ...editForm.features!, paymentIntegration: e.target.checked }
                })}
                className="h-4 w-4"
              />
              <Label htmlFor="paymentIntegration">Payment Integration</Label>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="realtimeUpdates"
                checked={editForm.features?.realtimeUpdates ?? true}
                onChange={(e) => setEditForm({
                  ...editForm,
                  features: { ...editForm.features!, realtimeUpdates: e.target.checked }
                })}
                className="h-4 w-4"
              />
              <Label htmlFor="realtimeUpdates">Realtime Updates</Label>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setSelectedChannel(null)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Channel Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Channel</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label>Name *</Label>
              <Input
                value={newChannel.name || ''}
                onChange={(e) => setNewChannel({ ...newChannel, name: e.target.value })}
                placeholder="Channel Name"
              />
            </div>
            <div className="space-y-2">
              <Label>Type *</Label>
              <select
                className="w-full border rounded-md p-2"
                value={newChannel.type || 'whatsapp'}
                onChange={(e) => setNewChannel({ ...newChannel, type: e.target.value as any })}
              >
                <option value="whatsapp">WhatsApp (UltraMsg)</option>
                <option value="waba">WABA</option>
                <option value="botmaker">Botmaker</option>
                <option value="telegram">Telegram</option>
                <option value="custom">Custom</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Primary Agent *</Label>
              <select
                className="w-full border rounded-md p-2"
                value={typeof newChannel.primaryAgentId === 'string' ? newChannel.primaryAgentId : ''}
                onChange={(e) => setNewChannel({ ...newChannel, primaryAgentId: e.target.value })}
              >
                <option value="">Select an agent...</option>
                {agents.map((agent) => (
                  <option key={agent._id} value={agent._id}>{agent.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <select
                className="w-full border rounded-md p-2"
                value={newChannel.status || 'active'}
                onChange={(e) => setNewChannel({ ...newChannel, status: e.target.value as any })}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            {/* Platform Config */}
            <div className="col-span-2 border-t pt-4 mt-2">
              <h3 className="font-medium mb-4">Platform Configuration</h3>
            </div>
            <div className="space-y-2">
              <Label>Instance ID</Label>
              <Input
                value={newChannel.platformConfig?.instanceId || ''}
                onChange={(e) => setNewChannel({
                  ...newChannel,
                  platformConfig: { ...newChannel.platformConfig, instanceId: e.target.value }
                })}
                placeholder="Platform instance ID"
              />
            </div>
            <div className="space-y-2">
              <Label>Token</Label>
              <Input
                type="password"
                value={newChannel.platformConfig?.token || ''}
                onChange={(e) => setNewChannel({
                  ...newChannel,
                  platformConfig: { ...newChannel.platformConfig, token: e.target.value }
                })}
                placeholder="API Token"
              />
            </div>
            <div className="space-y-2">
              <Label>Webhook URL</Label>
              <Input
                value={newChannel.platformConfig?.webhookUrl || ''}
                onChange={(e) => setNewChannel({
                  ...newChannel,
                  platformConfig: { ...newChannel.platformConfig, webhookUrl: e.target.value }
                })}
                placeholder="https://..."
              />
            </div>
            <div className="space-y-2">
              <Label>API Endpoint</Label>
              <Input
                value={newChannel.platformConfig?.apiEndpoint || ''}
                onChange={(e) => setNewChannel({
                  ...newChannel,
                  platformConfig: { ...newChannel.platformConfig, apiEndpoint: e.target.value }
                })}
                placeholder="https://..."
              />
            </div>

            {/* Features */}
            <div className="col-span-2 border-t pt-4 mt-2">
              <h3 className="font-medium mb-4">Features</h3>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="newAudioTranscription"
                checked={newChannel.features?.audioTranscription || false}
                onChange={(e) => setNewChannel({
                  ...newChannel,
                  features: { ...newChannel.features!, audioTranscription: e.target.checked }
                })}
                className="h-4 w-4"
              />
              <Label htmlFor="newAudioTranscription">Audio Transcription</Label>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="newImageProcessing"
                checked={newChannel.features?.imageProcessing || false}
                onChange={(e) => setNewChannel({
                  ...newChannel,
                  features: { ...newChannel.features!, imageProcessing: e.target.checked }
                })}
                className="h-4 w-4"
              />
              <Label htmlFor="newImageProcessing">Image Processing</Label>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="newPaymentIntegration"
                checked={newChannel.features?.paymentIntegration || false}
                onChange={(e) => setNewChannel({
                  ...newChannel,
                  features: { ...newChannel.features!, paymentIntegration: e.target.checked }
                })}
                className="h-4 w-4"
              />
              <Label htmlFor="newPaymentIntegration">Payment Integration</Label>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="newRealtimeUpdates"
                checked={newChannel.features?.realtimeUpdates ?? true}
                onChange={(e) => setNewChannel({
                  ...newChannel,
                  features: { ...newChannel.features!, realtimeUpdates: e.target.checked }
                })}
                className="h-4 w-4"
              />
              <Label htmlFor="newRealtimeUpdates">Realtime Updates</Label>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={saving}>
              {saving ? 'Creating...' : 'Create Channel'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
