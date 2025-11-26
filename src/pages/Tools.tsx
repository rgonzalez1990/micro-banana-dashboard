import { useState, useEffect } from 'react';
import api from '@/services/api.service';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
  DialogFooter,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import { RefreshCw, Eye, Wrench, Settings, AlertTriangle, Save, Edit } from 'lucide-react';

interface ToolDefinition {
  description: string;
  inputSchema: Record<string, any>;
  cacheable?: boolean;
  readOnly?: boolean;
}

interface ToolConfig {
  timeout: number;
  requiresAuth?: boolean;
}

interface Tool {
  _id: string;
  name: string;
  category: 'image' | 'payment' | 'transcription' | 'healthcare' | 'custom';
  status: 'active' | 'deprecated';
  version: number;
  definition: ToolDefinition;
  handlerType: 'internal' | 'external_api' | 'lambda';
  handlerPath: string;
  config: ToolConfig;
  supportsMessageToUser: boolean;
  irreversible: boolean;
  usageStats?: {
    totalCalls: number;
    successCount: number;
    failureCount: number;
    avgExecutionTime: number;
  };
  createdAt: string;
  updatedAt: string;
}

export function Tools() {
  const [tools, setTools] = useState<Tool[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTool, setSelectedTool] = useState<Tool | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [editedSchema, setEditedSchema] = useState('');
  const [editedDescription, setEditedDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchTools = async () => {
    setLoading(true);
    try {
      const response = await api.get('/admin/tools');
      setTools(response.data);
    } catch (error: any) {
      toast.error('Failed to load tools');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTools();
  }, []);

  const handleOpenTool = (tool: Tool) => {
    setSelectedTool(tool);
    setEditedSchema(JSON.stringify(tool.definition?.inputSchema || {}, null, 2));
    setEditedDescription(tool.definition?.description || '');
    setEditMode(false);
  };

  const handleSave = async () => {
    if (!selectedTool) return;

    setSaving(true);
    try {
      // Validate JSON
      const parsedSchema = JSON.parse(editedSchema);
      
      await api.put(`/admin/tools/${selectedTool._id}`, {
        definition: {
          ...selectedTool.definition,
          description: editedDescription,
          inputSchema: parsedSchema,
        },
      });
      
      toast.success('Tool updated successfully');
      setEditMode(false);
      fetchTools();
      
      // Update the selected tool with new data
      setSelectedTool({
        ...selectedTool,
        definition: {
          ...selectedTool.definition,
          description: editedDescription,
          inputSchema: parsedSchema,
        },
      });
    } catch (error: any) {
      if (error instanceof SyntaxError) {
        toast.error('Invalid JSON in schema');
      } else {
        toast.error(error.response?.data?.message || 'Failed to update tool');
      }
    } finally {
      setSaving(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const colors = {
      active: 'bg-green-100 text-green-800',
      deprecated: 'bg-red-100 text-red-800',
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[status as keyof typeof colors] || 'bg-gray-100'}`}>
        {status}
      </span>
    );
  };

  const getCategoryBadge = (category: string) => {
    const colors: Record<string, string> = {
      image: 'bg-purple-100 text-purple-800',
      payment: 'bg-green-100 text-green-800',
      transcription: 'bg-blue-100 text-blue-800',
      healthcare: 'bg-pink-100 text-pink-800',
      custom: 'bg-gray-100 text-gray-800',
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[category] || 'bg-gray-100'}`}>
        {category}
      </span>
    );
  };

  const getHandlerBadge = (type: string) => {
    const colors: Record<string, string> = {
      internal: 'bg-blue-100 text-blue-800',
      external_api: 'bg-orange-100 text-orange-800',
      lambda: 'bg-yellow-100 text-yellow-800',
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[type] || 'bg-gray-100'}`}>
        {type.replace('_', ' ')}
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
          <h1 className="text-2xl font-bold">Tools</h1>
          <p className="text-gray-500">AI agent function definitions</p>
        </div>
        <Button onClick={fetchTools} variant="outline" size="sm">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tools</CardTitle>
            <Wrench className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{tools.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active</CardTitle>
            <Wrench className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{tools.filter(t => t.status === 'active').length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Healthcare</CardTitle>
            <Settings className="h-4 w-4 text-pink-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{tools.filter(t => t.category === 'healthcare').length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Payment</CardTitle>
            <Settings className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{tools.filter(t => t.category === 'payment').length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Irreversible</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{tools.filter(t => t.irreversible).length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Tools Table */}
      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Handler</TableHead>
                <TableHead>Timeout</TableHead>
                <TableHead>Flags</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tools.map((tool) => (
                <TableRow key={tool._id}>
                  <TableCell className="font-mono font-medium">{tool.name}</TableCell>
                  <TableCell>{getCategoryBadge(tool.category)}</TableCell>
                  <TableCell>{getStatusBadge(tool.status)}</TableCell>
                  <TableCell>{getHandlerBadge(tool.handlerType)}</TableCell>
                  <TableCell>{(tool.config?.timeout || 30000) / 1000}s</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      {tool.irreversible && (
                        <span className="px-1.5 py-0.5 rounded text-xs bg-orange-100 text-orange-800" title="Irreversible">
                          ⚠️
                        </span>
                      )}
                      {tool.supportsMessageToUser && (
                        <span className="px-1.5 py-0.5 rounded text-xs bg-blue-100 text-blue-800" title="Supports Message to User">
                          💬
                        </span>
                      )}
                      {tool.definition?.readOnly && (
                        <span className="px-1.5 py-0.5 rounded text-xs bg-gray-100 text-gray-800" title="Read Only">
                          👁️
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm" onClick={() => handleOpenTool(tool)}>
                      <Eye className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Detail/Edit Dialog */}
      <Dialog open={!!selectedTool} onOpenChange={() => { setSelectedTool(null); setEditMode(false); }}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle className="font-mono">{selectedTool?.name}</DialogTitle>
              {!editMode && (
                <Button variant="outline" size="sm" onClick={() => setEditMode(true)}>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Schema
                </Button>
              )}
            </div>
          </DialogHeader>
          {selectedTool && (
            <Tabs defaultValue="details" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="details">Details</TabsTrigger>
                <TabsTrigger value="schema">Schema</TabsTrigger>
                <TabsTrigger value="stats">Stats</TabsTrigger>
              </TabsList>
              
              <TabsContent value="details" className="space-y-4 pt-4">
                {/* Basic Info */}
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <h4 className="font-medium text-sm text-gray-500">Category</h4>
                    <p>{getCategoryBadge(selectedTool.category)}</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-sm text-gray-500">Status</h4>
                    <p>{getStatusBadge(selectedTool.status)}</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-sm text-gray-500">Version</h4>
                    <p>v{selectedTool.version}</p>
                  </div>
                </div>

                {/* Handler */}
                <div className="border-t pt-4">
                  <h3 className="font-medium mb-4">Handler</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-medium text-sm text-gray-500">Type</h4>
                      <p>{getHandlerBadge(selectedTool.handlerType)}</p>
                    </div>
                    <div>
                      <h4 className="font-medium text-sm text-gray-500">Path</h4>
                      <p className="font-mono text-sm">{selectedTool.handlerPath}</p>
                    </div>
                  </div>
                </div>

                {/* Configuration */}
                <div className="border-t pt-4">
                  <h3 className="font-medium mb-4">Configuration</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-medium text-sm text-gray-500">Timeout</h4>
                      <p>{(selectedTool.config?.timeout || 30000) / 1000} seconds</p>
                    </div>
                    <div>
                      <h4 className="font-medium text-sm text-gray-500">Requires Auth</h4>
                      <p>{selectedTool.config?.requiresAuth ? 'Yes' : 'No'}</p>
                    </div>
                  </div>
                </div>

                {/* Flags */}
                <div className="border-t pt-4">
                  <h3 className="font-medium mb-4">Behavior Flags</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-2">
                      <input type="checkbox" checked={selectedTool.irreversible} disabled className="h-4 w-4" />
                      <span>Irreversible</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input type="checkbox" checked={selectedTool.supportsMessageToUser} disabled className="h-4 w-4" />
                      <span>Supports Message to User</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input type="checkbox" checked={selectedTool.definition?.cacheable || false} disabled className="h-4 w-4" />
                      <span>Cacheable</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input type="checkbox" checked={selectedTool.definition?.readOnly || false} disabled className="h-4 w-4" />
                      <span>Read Only</span>
                    </div>
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="schema" className="space-y-4 pt-4">
                {/* Description */}
                <div>
                  <h4 className="font-medium text-sm text-gray-500 mb-2">Description</h4>
                  {editMode ? (
                    <textarea
                      value={editedDescription}
                      onChange={(e) => setEditedDescription(e.target.value)}
                      className="w-full h-20 p-2 border rounded-md font-mono text-sm"
                    />
                  ) : (
                    <p className="text-sm bg-gray-50 p-3 rounded">{selectedTool.definition?.description}</p>
                  )}
                </div>
                
                {/* Input Schema */}
                <div>
                  <h4 className="font-medium text-sm text-gray-500 mb-2">Input Schema (JSON)</h4>
                  {editMode ? (
                    <textarea
                      value={editedSchema}
                      onChange={(e) => setEditedSchema(e.target.value)}
                      className="w-full h-80 p-3 border rounded-md font-mono text-xs"
                      spellCheck={false}
                    />
                  ) : (
                    <pre className="text-xs bg-gray-100 p-3 rounded overflow-auto max-h-80 whitespace-pre-wrap break-words">
                      {JSON.stringify(selectedTool.definition?.inputSchema, null, 2)}
                    </pre>
                  )}
                </div>
                
                {editMode && (
                  <DialogFooter>
                    <Button variant="outline" onClick={() => {
                      setEditMode(false);
                      setEditedSchema(JSON.stringify(selectedTool.definition?.inputSchema || {}, null, 2));
                      setEditedDescription(selectedTool.definition?.description || '');
                    }}>
                      Cancel
                    </Button>
                    <Button onClick={handleSave} disabled={saving}>
                      {saving ? (
                        <>
                          <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="h-4 w-4 mr-2" />
                          Save Changes
                        </>
                      )}
                    </Button>
                  </DialogFooter>
                )}
              </TabsContent>
              
              <TabsContent value="stats" className="space-y-4 pt-4">
                {selectedTool.usageStats ? (
                  <div className="grid grid-cols-4 gap-4">
                    <Card className="bg-blue-50">
                      <CardContent className="pt-4">
                        <p className="text-xs text-gray-500">Total Calls</p>
                        <p className="text-xl font-bold">{selectedTool.usageStats.totalCalls}</p>
                      </CardContent>
                    </Card>
                    <Card className="bg-green-50">
                      <CardContent className="pt-4">
                        <p className="text-xs text-gray-500">Success</p>
                        <p className="text-xl font-bold text-green-600">{selectedTool.usageStats.successCount}</p>
                      </CardContent>
                    </Card>
                    <Card className="bg-red-50">
                      <CardContent className="pt-4">
                        <p className="text-xs text-gray-500">Failures</p>
                        <p className="text-xl font-bold text-red-600">{selectedTool.usageStats.failureCount}</p>
                      </CardContent>
                    </Card>
                    <Card className="bg-gray-50">
                      <CardContent className="pt-4">
                        <p className="text-xs text-gray-500">Avg Time</p>
                        <p className="text-xl font-bold">{selectedTool.usageStats.avgExecutionTime}ms</p>
                      </CardContent>
                    </Card>
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">No usage statistics available</p>
                )}
                
                {/* Timestamps */}
                <div className="border-t pt-4 text-sm text-gray-500">
                  <p>Created: {new Date(selectedTool.createdAt).toLocaleString()}</p>
                  <p>Updated: {new Date(selectedTool.updatedAt).toLocaleString()}</p>
                </div>
              </TabsContent>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
