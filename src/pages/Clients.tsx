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
import { RefreshCw, Edit, Users, CreditCard, Building, Plus } from 'lucide-react';

interface MercadoPagoConfig {
  publicKey: string;
  accessToken: string;
  clientId?: string;
  clientSecret?: string;
  secretKey?: string;
  enabled: boolean;
  failureUrl?: string;
  pendingUrl?: string;
  successUrl?: string;
}

interface Client {
  _id: string;
  name: string;
  slug: string;
  status: 'active' | 'suspended';
  initialCredits: number;
  privateCredits: boolean;
  mercadoPagoMode: 'marketplace' | 'client_based' | 'agent_based';
  mercadoPagoConfig?: MercadoPagoConfig;
  metadata?: {
    industry?: string;
    companySize?: string;
    contactEmail?: string;
    notes?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export function Clients() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [editForm, setEditForm] = useState<Partial<Client>>({});
  const [saving, setSaving] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newClient, setNewClient] = useState<Partial<Client>>({
    name: '',
    slug: '',
    status: 'active',
    initialCredits: 7500,
    privateCredits: false,
    mercadoPagoMode: 'marketplace',
  });

  const fetchClients = async () => {
    setLoading(true);
    try {
      const response = await api.get('/admin/clients');
      setClients(response.data);
    } catch (error: any) {
      toast.error('Failed to load clients');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  const openEditDialog = (client: Client) => {
    setSelectedClient(client);
    setEditForm(client);
  };

  const handleSave = async () => {
    if (!selectedClient) return;
    setSaving(true);
    try {
      await api.put(`/admin/clients/${selectedClient._id}`, editForm);
      toast.success('Client updated successfully');
      setSelectedClient(null);
      fetchClients();
    } catch (error: any) {
      toast.error('Failed to update: ' + (error.response?.data?.message || error.message));
    } finally {
      setSaving(false);
    }
  };

  const handleCreate = async () => {
    if (!newClient.name || !newClient.slug) {
      toast.error('Name and Slug are required');
      return;
    }
    setSaving(true);
    try {
      await api.post('/admin/clients', newClient);
      toast.success('Client created successfully');
      setShowAddDialog(false);
      setNewClient({
        name: '',
        slug: '',
        status: 'active',
        initialCredits: 7500,
        privateCredits: false,
        mercadoPagoMode: 'marketplace',
      });
      fetchClients();
    } catch (error: any) {
      toast.error('Failed to create: ' + (error.response?.data?.message || error.message));
    } finally {
      setSaving(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const colors = {
      active: 'bg-green-100 text-green-800',
      suspended: 'bg-red-100 text-red-800',
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[status as keyof typeof colors] || 'bg-gray-100'}`}>
        {status}
      </span>
    );
  };

  const getMPModeBadge = (mode: string) => {
    const colors = {
      marketplace: 'bg-blue-100 text-blue-800',
      client_based: 'bg-purple-100 text-purple-800',
      agent_based: 'bg-orange-100 text-orange-800',
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[mode as keyof typeof colors] || 'bg-gray-100'}`}>
        {mode.replace('_', ' ')}
      </span>
    );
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
          <h1 className="text-2xl font-bold">Clients</h1>
          <p className="text-gray-500">Manage multi-tenant organizations</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setShowAddDialog(true)} size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Add Client
          </Button>
          <Button onClick={fetchClients} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Clients</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{clients.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active</CardTitle>
            <Users className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{clients.filter(c => c.status === 'active').length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Private Credits</CardTitle>
            <CreditCard className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{clients.filter(c => c.privateCredits).length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Clients Table */}
      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Initial Credits</TableHead>
                <TableHead>Private Credits</TableHead>
                <TableHead>MP Mode</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {clients.map((client) => (
                <TableRow key={client._id}>
                  <TableCell className="font-medium">{client.name}</TableCell>
                  <TableCell className="font-mono text-sm">{client.slug}</TableCell>
                  <TableCell>{getStatusBadge(client.status)}</TableCell>
                  <TableCell>{client.initialCredits.toLocaleString()}</TableCell>
                  <TableCell>
                    {client.privateCredits ? (
                      <span className="text-green-600">✓ Yes</span>
                    ) : (
                      <span className="text-gray-400">No</span>
                    )}
                  </TableCell>
                  <TableCell>{getMPModeBadge(client.mercadoPagoMode)}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm" onClick={() => openEditDialog(client)}>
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
      <Dialog open={!!selectedClient} onOpenChange={() => setSelectedClient(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Client: {selectedClient?.name}</DialogTitle>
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
              <Label>Slug</Label>
              <Input
                value={editForm.slug || ''}
                onChange={(e) => setEditForm({ ...editForm, slug: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <select
                className="w-full border rounded-md p-2"
                value={editForm.status || 'active'}
                onChange={(e) => setEditForm({ ...editForm, status: e.target.value as any })}
              >
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Initial Credits</Label>
              <Input
                type="number"
                value={editForm.initialCredits || 0}
                onChange={(e) => setEditForm({ ...editForm, initialCredits: parseInt(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label>MercadoPago Mode</Label>
              <select
                className="w-full border rounded-md p-2"
                value={editForm.mercadoPagoMode || 'marketplace'}
                onChange={(e) => setEditForm({ ...editForm, mercadoPagoMode: e.target.value as any })}
              >
                <option value="marketplace">Marketplace</option>
                <option value="client_based">Client Based</option>
                <option value="agent_based">Agent Based</option>
              </select>
            </div>
            <div className="flex items-center space-x-2 pt-6">
              <input
                type="checkbox"
                id="privateCredits"
                checked={editForm.privateCredits || false}
                onChange={(e) => setEditForm({ ...editForm, privateCredits: e.target.checked })}
                className="h-4 w-4"
              />
              <Label htmlFor="privateCredits">Private Credits</Label>
            </div>

            {/* MercadoPago Config (when client_based) */}
            {editForm.mercadoPagoMode === 'client_based' && (
              <>
                <div className="col-span-2 border-t pt-4 mt-2">
                  <h3 className="font-medium mb-4 flex items-center gap-2">
                    <CreditCard className="h-4 w-4" />
                    MercadoPago Configuration
                  </h3>
                </div>
                <div className="space-y-2">
                  <Label>Public Key</Label>
                  <Input
                    value={editForm.mercadoPagoConfig?.publicKey || ''}
                    onChange={(e) => setEditForm({
                      ...editForm,
                      mercadoPagoConfig: { ...editForm.mercadoPagoConfig, publicKey: e.target.value } as MercadoPagoConfig
                    })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Access Token</Label>
                  <Input
                    type="password"
                    value={editForm.mercadoPagoConfig?.accessToken || ''}
                    onChange={(e) => setEditForm({
                      ...editForm,
                      mercadoPagoConfig: { ...editForm.mercadoPagoConfig, accessToken: e.target.value } as MercadoPagoConfig
                    })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Client ID</Label>
                  <Input
                    value={editForm.mercadoPagoConfig?.clientId || ''}
                    onChange={(e) => setEditForm({
                      ...editForm,
                      mercadoPagoConfig: { ...editForm.mercadoPagoConfig, clientId: e.target.value } as MercadoPagoConfig
                    })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Client Secret</Label>
                  <Input
                    type="password"
                    value={editForm.mercadoPagoConfig?.clientSecret || ''}
                    onChange={(e) => setEditForm({
                      ...editForm,
                      mercadoPagoConfig: { ...editForm.mercadoPagoConfig, clientSecret: e.target.value } as MercadoPagoConfig
                    })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Secret Key</Label>
                  <Input
                    type="password"
                    value={editForm.mercadoPagoConfig?.secretKey || ''}
                    onChange={(e) => setEditForm({
                      ...editForm,
                      mercadoPagoConfig: { ...editForm.mercadoPagoConfig, secretKey: e.target.value } as MercadoPagoConfig
                    })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Success URL</Label>
                  <Input
                    value={editForm.mercadoPagoConfig?.successUrl || ''}
                    onChange={(e) => setEditForm({
                      ...editForm,
                      mercadoPagoConfig: { ...editForm.mercadoPagoConfig, successUrl: e.target.value } as MercadoPagoConfig
                    })}
                    placeholder="https://..."
                  />
                </div>
                <div className="space-y-2">
                  <Label>Failure URL</Label>
                  <Input
                    value={editForm.mercadoPagoConfig?.failureUrl || ''}
                    onChange={(e) => setEditForm({
                      ...editForm,
                      mercadoPagoConfig: { ...editForm.mercadoPagoConfig, failureUrl: e.target.value } as MercadoPagoConfig
                    })}
                    placeholder="https://..."
                  />
                </div>
                <div className="space-y-2">
                  <Label>Pending URL</Label>
                  <Input
                    value={editForm.mercadoPagoConfig?.pendingUrl || ''}
                    onChange={(e) => setEditForm({
                      ...editForm,
                      mercadoPagoConfig: { ...editForm.mercadoPagoConfig, pendingUrl: e.target.value } as MercadoPagoConfig
                    })}
                    placeholder="https://..."
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="mpEnabled"
                    checked={editForm.mercadoPagoConfig?.enabled || false}
                    onChange={(e) => setEditForm({
                      ...editForm,
                      mercadoPagoConfig: { ...editForm.mercadoPagoConfig, enabled: e.target.checked } as MercadoPagoConfig
                    })}
                    className="h-4 w-4"
                  />
                  <Label htmlFor="mpEnabled">Enabled</Label>
                </div>
              </>
            )}

            {/* Metadata */}
            <div className="col-span-2 border-t pt-4 mt-2">
              <h3 className="font-medium mb-4">Metadata</h3>
            </div>
            <div className="space-y-2">
              <Label>Industry</Label>
              <Input
                value={editForm.metadata?.industry || ''}
                onChange={(e) => setEditForm({
                  ...editForm,
                  metadata: { ...editForm.metadata, industry: e.target.value }
                })}
              />
            </div>
            <div className="space-y-2">
              <Label>Contact Email</Label>
              <Input
                value={editForm.metadata?.contactEmail || ''}
                onChange={(e) => setEditForm({
                  ...editForm,
                  metadata: { ...editForm.metadata, contactEmail: e.target.value }
                })}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setSelectedClient(null)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Client Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Add New Client</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label>Name *</Label>
              <Input
                value={newClient.name || ''}
                onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                placeholder="Client Name"
              />
            </div>
            <div className="space-y-2">
              <Label>Slug *</Label>
              <Input
                value={newClient.slug || ''}
                onChange={(e) => setNewClient({ ...newClient, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
                placeholder="client-slug"
              />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <select
                className="w-full border rounded-md p-2"
                value={newClient.status || 'active'}
                onChange={(e) => setNewClient({ ...newClient, status: e.target.value as any })}
              >
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Initial Credits</Label>
              <Input
                type="number"
                value={newClient.initialCredits || 7500}
                onChange={(e) => setNewClient({ ...newClient, initialCredits: parseInt(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label>MercadoPago Mode</Label>
              <select
                className="w-full border rounded-md p-2"
                value={newClient.mercadoPagoMode || 'marketplace'}
                onChange={(e) => setNewClient({ ...newClient, mercadoPagoMode: e.target.value as any })}
              >
                <option value="marketplace">Marketplace</option>
                <option value="client_based">Client Based</option>
                <option value="agent_based">Agent Based</option>
              </select>
            </div>
            <div className="flex items-center space-x-2 pt-6">
              <input
                type="checkbox"
                id="newPrivateCredits"
                checked={newClient.privateCredits || false}
                onChange={(e) => setNewClient({ ...newClient, privateCredits: e.target.checked })}
                className="h-4 w-4"
              />
              <Label htmlFor="newPrivateCredits">Private Credits</Label>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={saving}>
              {saving ? 'Creating...' : 'Create Client'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
