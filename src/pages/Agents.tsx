import { useState, useEffect } from 'react';
import api from '@/services/api.service';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
import { RefreshCw, Edit, Bot, Settings, Wrench, Image, CreditCard, Plus } from 'lucide-react';

interface AIConfig {
  provider: string;
  model: string;
  systemPrompt: string;
  temperature: number;
  maxTokens: number;
  streaming: boolean;
  responseSchema?: Record<string, any>;
}

interface ToolReference {
  toolId: string;
  toolName: string;
  enabled: boolean;
  pricing?: {
    costInCredits: number;
    deductTiming: string;
  };
}

interface Agent {
  _id: string;
  name: string;
  status: 'active' | 'inactive' | 'paused';
  clientId: string | { _id: string; name: string };
  timezone: string;
  channelId?: string;
  channels?: string[];
  aiConfig: AIConfig;
  tools: ToolReference[];
  toolsEnabled: boolean;
  participantCreationMode: 'auto' | 'manual';
  multipleParticipantsAllowed: boolean;
  creditSource: 'participant' | 'conversation' | 'hybrid';
  conversationInitialCredits: number;
  imageMemory?: {
    enabled: boolean;
    maxImagesInContext: number;
    cacheBlobs: boolean;
    includeDescriptions: boolean;
  };
  mercadoPagoConfig?: any;
  bukealaConfig?: any;
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

interface ClientOption {
  _id: string;
  name: string;
}

export function Agents() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [editForm, setEditForm] = useState<Partial<Agent>>({});
  const [saving, setSaving] = useState(false);
  const [responseSchemaText, setResponseSchemaText] = useState('');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [clients, setClients] = useState<ClientOption[]>([]);
  const [newAgent, setNewAgent] = useState<Partial<Agent>>({
    name: '',
    status: 'active',
    clientId: '',
    timezone: 'America/Argentina/Buenos_Aires',
    participantCreationMode: 'auto',
    multipleParticipantsAllowed: false,
    creditSource: 'participant',
    conversationInitialCredits: 7500,
    toolsEnabled: true,
    aiConfig: {
      provider: 'openai',
      model: 'gpt-4o',
      systemPrompt: '',
      temperature: 0.7,
      maxTokens: 800,
      streaming: false,
    },
  });

  const fetchAgents = async () => {
    setLoading(true);
    try {
      const response = await api.get('/admin/agents');
      setAgents(response.data);
    } catch (error: any) {
      toast.error('Failed to load agents');
    } finally {
      setLoading(false);
    }
  };

  const fetchClients = async () => {
    try {
      const response = await api.get('/admin/clients');
      setClients(response.data.map((c: any) => ({ _id: c._id, name: c.name })));
    } catch (error: any) {
      console.error('Failed to load clients for select');
    }
  };

  useEffect(() => {
    fetchAgents();
    fetchClients();
  }, []);

  const openEditDialog = (agent: Agent) => {
    setSelectedAgent(agent);
    setEditForm(agent);
    setResponseSchemaText(
      agent.aiConfig?.responseSchema 
        ? JSON.stringify(agent.aiConfig.responseSchema, null, 2) 
        : ''
    );
  };

  const handleSave = async () => {
    if (!selectedAgent) return;
    setSaving(true);
    try {
      // Parse response schema if provided
      let responseSchema = undefined;
      if (responseSchemaText.trim()) {
        try {
          responseSchema = JSON.parse(responseSchemaText);
        } catch (e) {
          toast.error('Invalid JSON in response schema');
          setSaving(false);
          return;
        }
      }
      
      const updates = {
        ...editForm,
        aiConfig: {
          ...editForm.aiConfig,
          responseSchema,
        },
      };
      
      await api.put(`/admin/agents/${selectedAgent._id}`, updates);
      toast.success('Agent updated successfully');
      setSelectedAgent(null);
      fetchAgents();
    } catch (error: any) {
      toast.error('Failed to update: ' + (error.response?.data?.message || error.message));
    } finally {
      setSaving(false);
    }
  };

  const handleCreate = async () => {
    if (!newAgent.name || !newAgent.clientId) {
      toast.error('Name and Client are required');
      return;
    }
    if (!newAgent.aiConfig?.systemPrompt) {
      toast.error('System Prompt is required');
      return;
    }
    setSaving(true);
    try {
      await api.post('/admin/agents', newAgent);
      toast.success('Agent created successfully');
      setShowAddDialog(false);
      setNewAgent({
        name: '',
        status: 'active',
        clientId: '',
        timezone: 'America/Argentina/Buenos_Aires',
        participantCreationMode: 'auto',
        multipleParticipantsAllowed: false,
        creditSource: 'participant',
        conversationInitialCredits: 7500,
        toolsEnabled: true,
        aiConfig: {
          provider: 'openai',
          model: 'gpt-4o',
          systemPrompt: '',
          temperature: 0.7,
          maxTokens: 800,
          streaming: false,
        },
      });
      fetchAgents();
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
      paused: 'bg-yellow-100 text-yellow-800',
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[status as keyof typeof colors] || 'bg-gray-100'}`}>
        {status}
      </span>
    );
  };

  const getClientName = (clientId: string | { _id: string; name: string }) => {
    if (typeof clientId === 'object' && clientId.name) {
      return clientId.name;
    }
    return clientId?.toString().slice(-6) || 'N/A';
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
          <h1 className="text-2xl font-bold">Agents</h1>
          <p className="text-gray-500">AI agents and their configurations</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setShowAddDialog(true)} size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Add Agent
          </Button>
          <Button onClick={fetchAgents} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Agents</CardTitle>
            <Bot className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{agents.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active</CardTitle>
            <Bot className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{agents.filter(a => a.status === 'active').length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">With Tools</CardTitle>
            <Wrench className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{agents.filter(a => a.tools?.length > 0).length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Healthcare</CardTitle>
            <Settings className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{agents.filter(a => a.bukealaConfig).length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Agents Table */}
      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Model</TableHead>
                <TableHead>Tools</TableHead>
                <TableHead>Credit Source</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {agents.map((agent) => (
                <TableRow key={agent._id}>
                  <TableCell className="font-medium">{agent.name}</TableCell>
                  <TableCell>{getStatusBadge(agent.status)}</TableCell>
                  <TableCell>{getClientName(agent.clientId)}</TableCell>
                  <TableCell className="font-mono text-sm">{agent.aiConfig?.model || 'N/A'}</TableCell>
                  <TableCell>
                    <span className="text-sm">
                      {agent.tools?.filter(t => t.enabled).length || 0} / {agent.tools?.length || 0}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="px-2 py-1 rounded text-xs bg-gray-100">{agent.creditSource}</span>
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm" onClick={() => openEditDialog(agent)}>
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
      <Dialog open={!!selectedAgent} onOpenChange={() => setSelectedAgent(null)}>
        <DialogContent className="max-w-4xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Agent: {selectedAgent?.name}</DialogTitle>
          </DialogHeader>

          <Tabs defaultValue="basic" className="mt-4">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="basic">Basic</TabsTrigger>
              <TabsTrigger value="ai">AI Config</TabsTrigger>
              <TabsTrigger value="tools">Tools</TabsTrigger>
              <TabsTrigger value="credits">Credits</TabsTrigger>
              <TabsTrigger value="integrations">Integrations</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Name</Label>
                  <Input
                    value={editForm.name || ''}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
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
                    <option value="inactive">Inactive</option>
                    <option value="paused">Paused</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Timezone</Label>
                  <Input
                    value={editForm.timezone || ''}
                    onChange={(e) => setEditForm({ ...editForm, timezone: e.target.value })}
                  />
                </div>
                <div className="flex items-center space-x-2 pt-6">
                  <input
                    type="checkbox"
                    id="toolsEnabled"
                    checked={editForm.toolsEnabled ?? true}
                    onChange={(e) => setEditForm({ ...editForm, toolsEnabled: e.target.checked })}
                    className="h-4 w-4"
                  />
                  <Label htmlFor="toolsEnabled">Tools Enabled</Label>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="ai" className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Provider</Label>
                  <select
                    className="w-full border rounded-md p-2"
                    value={editForm.aiConfig?.provider || 'openai'}
                    onChange={(e) => setEditForm({
                      ...editForm,
                      aiConfig: { ...editForm.aiConfig!, provider: e.target.value }
                    })}
                  >
                    <option value="openai">OpenAI</option>
                    <option value="anthropic">Anthropic</option>
                    <option value="google">Google</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Model</Label>
                  <Input
                    value={editForm.aiConfig?.model || ''}
                    onChange={(e) => setEditForm({
                      ...editForm,
                      aiConfig: { ...editForm.aiConfig!, model: e.target.value }
                    })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Temperature</Label>
                  <Input
                    type="number"
                    step="0.1"
                    min="0"
                    max="2"
                    value={editForm.aiConfig?.temperature ?? 0.7}
                    onChange={(e) => setEditForm({
                      ...editForm,
                      aiConfig: { ...editForm.aiConfig!, temperature: parseFloat(e.target.value) }
                    })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Max Tokens</Label>
                  <Input
                    type="number"
                    value={editForm.aiConfig?.maxTokens ?? 1000}
                    onChange={(e) => setEditForm({
                      ...editForm,
                      aiConfig: { ...editForm.aiConfig!, maxTokens: parseInt(e.target.value) }
                    })}
                  />
                </div>
                <div className="col-span-2 space-y-2">
                  <Label>System Prompt</Label>
                  <textarea
                    className="w-full border rounded-md p-2 h-40 font-mono text-sm"
                    value={editForm.aiConfig?.systemPrompt || ''}
                    onChange={(e) => setEditForm({
                      ...editForm,
                      aiConfig: { ...editForm.aiConfig!, systemPrompt: e.target.value }
                    })}
                    placeholder="Enter the system prompt for this agent..."
                  />
                </div>
                <div className="col-span-2 space-y-2">
                  <Label>Response Schema (JSON - Optional)</Label>
                  <textarea
                    className="w-full border rounded-md p-2 h-40 font-mono text-xs"
                    value={responseSchemaText}
                    onChange={(e) => setResponseSchemaText(e.target.value)}
                    placeholder='{"type": "object", "properties": {...}}'
                    spellCheck={false}
                  />
                  <p className="text-xs text-gray-500">
                    Define a JSON schema to enforce structured responses from the AI
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="streaming"
                    checked={editForm.aiConfig?.streaming ?? true}
                    onChange={(e) => setEditForm({
                      ...editForm,
                      aiConfig: { ...editForm.aiConfig!, streaming: e.target.checked }
                    })}
                    className="h-4 w-4"
                  />
                  <Label htmlFor="streaming">Enable Streaming</Label>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="tools" className="space-y-4 py-4">
              <div className="space-y-4">
                <h3 className="font-medium">Assigned Tools ({editForm.tools?.length || 0})</h3>
                <div className="border rounded-md">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Tool Name</TableHead>
                        <TableHead>Enabled</TableHead>
                        <TableHead>Cost (Credits)</TableHead>
                        <TableHead>Deduct Timing</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {editForm.tools?.map((tool, idx) => (
                        <TableRow key={tool.toolId || idx}>
                          <TableCell className="font-mono">{tool.toolName}</TableCell>
                          <TableCell>
                            <input
                              type="checkbox"
                              checked={tool.enabled}
                              onChange={(e) => {
                                const tools = [...(editForm.tools || [])];
                                tools[idx] = { ...tools[idx], enabled: e.target.checked };
                                setEditForm({ ...editForm, tools });
                              }}
                              className="h-4 w-4"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              className="w-24"
                              value={tool.pricing?.costInCredits || 0}
                              onChange={(e) => {
                                const tools = [...(editForm.tools || [])];
                                tools[idx] = {
                                  ...tools[idx],
                                  pricing: { ...tools[idx].pricing, costInCredits: parseInt(e.target.value) || 0 } as any
                                };
                                setEditForm({ ...editForm, tools });
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            <span className="text-sm text-gray-500">
                              {tool.pricing?.deductTiming || 'before_execution'}
                            </span>
                          </TableCell>
                        </TableRow>
                      ))}
                      {(!editForm.tools || editForm.tools.length === 0) && (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center text-gray-500">
                            No tools assigned
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="credits" className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Credit Source</Label>
                  <select
                    className="w-full border rounded-md p-2"
                    value={editForm.creditSource || 'participant'}
                    onChange={(e) => setEditForm({ ...editForm, creditSource: e.target.value as any })}
                  >
                    <option value="participant">Participant</option>
                    <option value="conversation">Conversation</option>
                    <option value="hybrid">Hybrid</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Conversation Initial Credits</Label>
                  <Input
                    type="number"
                    value={editForm.conversationInitialCredits || 0}
                    onChange={(e) => setEditForm({ ...editForm, conversationInitialCredits: parseInt(e.target.value) })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Participant Creation Mode</Label>
                  <select
                    className="w-full border rounded-md p-2"
                    value={editForm.participantCreationMode || 'auto'}
                    onChange={(e) => setEditForm({ ...editForm, participantCreationMode: e.target.value as any })}
                  >
                    <option value="auto">Auto</option>
                    <option value="manual">Manual</option>
                  </select>
                </div>
                <div className="flex items-center space-x-2 pt-6">
                  <input
                    type="checkbox"
                    id="multipleParticipants"
                    checked={editForm.multipleParticipantsAllowed || false}
                    onChange={(e) => setEditForm({ ...editForm, multipleParticipantsAllowed: e.target.checked })}
                    className="h-4 w-4"
                  />
                  <Label htmlFor="multipleParticipants">Allow Multiple Participants</Label>
                </div>
              </div>

              <div className="border-t pt-4 mt-4">
                <h4 className="font-medium mb-4 flex items-center gap-2">
                  <Image className="h-4 w-4" />
                  Image Memory
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="imageMemoryEnabled"
                      checked={editForm.imageMemory?.enabled ?? true}
                      onChange={(e) => setEditForm({
                        ...editForm,
                        imageMemory: { ...editForm.imageMemory!, enabled: e.target.checked }
                      })}
                      className="h-4 w-4"
                    />
                    <Label htmlFor="imageMemoryEnabled">Enabled</Label>
                  </div>
                  <div className="space-y-2">
                    <Label>Max Images in Context</Label>
                    <Input
                      type="number"
                      value={editForm.imageMemory?.maxImagesInContext ?? 5}
                      onChange={(e) => setEditForm({
                        ...editForm,
                        imageMemory: { ...editForm.imageMemory!, maxImagesInContext: parseInt(e.target.value) }
                      })}
                    />
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="integrations" className="space-y-4 py-4">
              <div className="space-y-6">
                <div>
                  <h4 className="font-medium mb-4 flex items-center gap-2">
                    <CreditCard className="h-4 w-4" />
                    MercadoPago Config
                  </h4>
                  <p className="text-sm text-gray-500 mb-4">
                    Used when client's mercadoPagoMode = 'agent_based'
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Public Key</Label>
                      <Input
                        value={editForm.mercadoPagoConfig?.publicKey || ''}
                        onChange={(e) => setEditForm({
                          ...editForm,
                          mercadoPagoConfig: { ...editForm.mercadoPagoConfig, publicKey: e.target.value }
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
                          mercadoPagoConfig: { ...editForm.mercadoPagoConfig, accessToken: e.target.value }
                        })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Client ID</Label>
                      <Input
                        value={editForm.mercadoPagoConfig?.clientId || ''}
                        onChange={(e) => setEditForm({
                          ...editForm,
                          mercadoPagoConfig: { ...editForm.mercadoPagoConfig, clientId: e.target.value }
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
                          mercadoPagoConfig: { ...editForm.mercadoPagoConfig, clientSecret: e.target.value }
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
                          mercadoPagoConfig: { ...editForm.mercadoPagoConfig, secretKey: e.target.value }
                        })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Success URL</Label>
                      <Input
                        value={editForm.mercadoPagoConfig?.successUrl || ''}
                        onChange={(e) => setEditForm({
                          ...editForm,
                          mercadoPagoConfig: { ...editForm.mercadoPagoConfig, successUrl: e.target.value }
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
                          mercadoPagoConfig: { ...editForm.mercadoPagoConfig, failureUrl: e.target.value }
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
                          mercadoPagoConfig: { ...editForm.mercadoPagoConfig, pendingUrl: e.target.value }
                        })}
                        placeholder="https://..."
                      />
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="agentMpEnabled"
                        checked={editForm.mercadoPagoConfig?.enabled || false}
                        onChange={(e) => setEditForm({
                          ...editForm,
                          mercadoPagoConfig: { ...editForm.mercadoPagoConfig, enabled: e.target.checked }
                        })}
                        className="h-4 w-4"
                      />
                      <Label htmlFor="agentMpEnabled">Enabled</Label>
                    </div>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <h4 className="font-medium mb-4 flex items-center gap-2">
                    <Settings className="h-4 w-4" />
                    Bukeala Healthcare Config
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Base URL</Label>
                      <Input
                        value={editForm.bukealaConfig?.baseURL || ''}
                        onChange={(e) => setEditForm({
                          ...editForm,
                          bukealaConfig: { ...editForm.bukealaConfig, baseURL: e.target.value }
                        })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Environment</Label>
                      <select
                        className="w-full border rounded-md p-2"
                        value={editForm.bukealaConfig?.environment || 'test'}
                        onChange={(e) => setEditForm({
                          ...editForm,
                          bukealaConfig: { ...editForm.bukealaConfig, environment: e.target.value }
                        })}
                      >
                        <option value="test">Test</option>
                        <option value="production">Production</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label>Client ID</Label>
                      <Input
                        value={editForm.bukealaConfig?.clientId || ''}
                        onChange={(e) => setEditForm({
                          ...editForm,
                          bukealaConfig: { ...editForm.bukealaConfig, clientId: e.target.value }
                        })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Client Secret</Label>
                      <Input
                        type="password"
                        value={editForm.bukealaConfig?.clientSecret || ''}
                        onChange={(e) => setEditForm({
                          ...editForm,
                          bukealaConfig: { ...editForm.bukealaConfig, clientSecret: e.target.value }
                        })}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <div className="flex justify-end gap-2 mt-6 pt-4 border-t">
            <Button variant="outline" onClick={() => setSelectedAgent(null)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Agent Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Agent</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label>Name *</Label>
              <Input
                value={newAgent.name || ''}
                onChange={(e) => setNewAgent({ ...newAgent, name: e.target.value })}
                placeholder="Agent Name"
              />
            </div>
            <div className="space-y-2">
              <Label>Client *</Label>
              <select
                className="w-full border rounded-md p-2"
                value={typeof newAgent.clientId === 'string' ? newAgent.clientId : ''}
                onChange={(e) => setNewAgent({ ...newAgent, clientId: e.target.value })}
              >
                <option value="">Select a client...</option>
                {clients.map((client) => (
                  <option key={client._id} value={client._id}>{client.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <select
                className="w-full border rounded-md p-2"
                value={newAgent.status || 'active'}
                onChange={(e) => setNewAgent({ ...newAgent, status: e.target.value as any })}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="paused">Paused</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Timezone</Label>
              <Input
                value={newAgent.timezone || 'America/Argentina/Buenos_Aires'}
                onChange={(e) => setNewAgent({ ...newAgent, timezone: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>AI Provider</Label>
              <select
                className="w-full border rounded-md p-2"
                value={newAgent.aiConfig?.provider || 'openai'}
                onChange={(e) => setNewAgent({
                  ...newAgent,
                  aiConfig: { ...newAgent.aiConfig!, provider: e.target.value }
                })}
              >
                <option value="openai">OpenAI</option>
                <option value="anthropic">Anthropic</option>
                <option value="google">Google</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Model</Label>
              <Input
                value={newAgent.aiConfig?.model || 'gpt-4o'}
                onChange={(e) => setNewAgent({
                  ...newAgent,
                  aiConfig: { ...newAgent.aiConfig!, model: e.target.value }
                })}
              />
            </div>
            <div className="col-span-2 space-y-2">
              <Label>System Prompt *</Label>
              <textarea
                className="w-full border rounded-md p-2 h-32 font-mono text-sm"
                value={newAgent.aiConfig?.systemPrompt || ''}
                onChange={(e) => setNewAgent({
                  ...newAgent,
                  aiConfig: { ...newAgent.aiConfig!, systemPrompt: e.target.value }
                })}
                placeholder="Enter system prompt..."
              />
            </div>
            <div className="space-y-2">
              <Label>Temperature</Label>
              <Input
                type="number"
                step="0.1"
                min="0"
                max="2"
                value={newAgent.aiConfig?.temperature || 0.7}
                onChange={(e) => setNewAgent({
                  ...newAgent,
                  aiConfig: { ...newAgent.aiConfig!, temperature: parseFloat(e.target.value) }
                })}
              />
            </div>
            <div className="space-y-2">
              <Label>Max Tokens</Label>
              <Input
                type="number"
                value={newAgent.aiConfig?.maxTokens || 800}
                onChange={(e) => setNewAgent({
                  ...newAgent,
                  aiConfig: { ...newAgent.aiConfig!, maxTokens: parseInt(e.target.value) }
                })}
              />
            </div>
            <div className="space-y-2">
              <Label>Credit Source</Label>
              <select
                className="w-full border rounded-md p-2"
                value={newAgent.creditSource || 'participant'}
                onChange={(e) => setNewAgent({ ...newAgent, creditSource: e.target.value as any })}
              >
                <option value="participant">Participant</option>
                <option value="conversation">Conversation</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Conversation Initial Credits</Label>
              <Input
                type="number"
                value={newAgent.conversationInitialCredits || 7500}
                onChange={(e) => setNewAgent({ ...newAgent, conversationInitialCredits: parseInt(e.target.value) })}
              />
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="newToolsEnabled"
                checked={newAgent.toolsEnabled !== false}
                onChange={(e) => setNewAgent({ ...newAgent, toolsEnabled: e.target.checked })}
                className="h-4 w-4"
              />
              <Label htmlFor="newToolsEnabled">Tools Enabled</Label>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="newStreaming"
                checked={newAgent.aiConfig?.streaming || false}
                onChange={(e) => setNewAgent({
                  ...newAgent,
                  aiConfig: { ...newAgent.aiConfig!, streaming: e.target.checked }
                })}
                className="h-4 w-4"
              />
              <Label htmlFor="newStreaming">Streaming</Label>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={saving}>
              {saving ? 'Creating...' : 'Create Agent'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
