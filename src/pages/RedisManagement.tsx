import { useState, useEffect } from 'react';
import api from '@/services/api.service';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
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
import { RefreshCw, Search, Trash2, Eye, Database, Key, Clock, Edit } from 'lucide-react';

interface RedisKey {
  key: string;
  type: string;
  ttl: number | string;
}

interface RedisKeyValue {
  key: string;
  type: string;
  value: any;
  ttl: number | string;
}

interface RedisStats {
  totalKeys: number;
  info: Record<string, any>;
  memory?: Record<string, any>;
  keyspace?: Record<string, any>;
}

// Redis key patterns used in the system
const KEY_PATTERNS = [
  { pattern: 'config:agent:*', description: 'Agent configurations (24h TTL)', category: 'Config' },
  { pattern: 'config:client:*', description: 'Client configurations (24h TTL)', category: 'Config' },
  { pattern: 'config:tool:*', description: 'Tool configurations (48h TTL)', category: 'Config' },
  { pattern: 'config:global', description: 'Global config (1h TTL)', category: 'Config' },
  { pattern: 'config:agent:channel:*', description: 'Instance ID to Agent mapping (24h TTL)', category: 'Config' },
  { pattern: 'conversation:messages:*', description: 'Conversation trencito (5h TTL)', category: 'Conversation' },
  { pattern: 'conv:lookup:*', description: 'Conversation lookup by phone (5h TTL)', category: 'Conversation' },
  { pattern: 'conv:meta:*', description: 'Conversation metadata (5h TTL)', category: 'Conversation' },
  { pattern: 'image:blob:*', description: 'Image blob cache (7d TTL)', category: 'Media' },
  { pattern: 'processing:batch:*', description: 'Message batch processing (temp)', category: 'Queue' },
  { pattern: 'placeholder:*', description: 'Processing placeholders (temp)', category: 'Queue' },
];

export function RedisManagement() {
  const [keys, setKeys] = useState<RedisKey[]>([]);
  const [stats, setStats] = useState<RedisStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchPattern, setSearchPattern] = useState('*');
  const [selectedKey, setSelectedKey] = useState<RedisKeyValue | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [editValue, setEditValue] = useState('');
  const [editTtl, setEditTtl] = useState<number | undefined>();
  const [saving, setSaving] = useState(false);

  const fetchStats = async () => {
    try {
      const response = await api.get('/admin/redis/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Failed to load Redis stats');
    }
  };

  const searchKeys = async (pattern: string = '*') => {
    setLoading(true);
    try {
      const response = await api.get('/admin/redis/keys', { params: { pattern } });
      setKeys(response.data.keys || response.data);
    } catch (error: any) {
      toast.error('Failed to search keys');
    } finally {
      setLoading(false);
    }
  };

  const fetchKeyDetails = async (key: string) => {
    try {
      const response = await api.get(`/admin/redis/key/${encodeURIComponent(key)}`);
      setSelectedKey(response.data);
      setEditValue(typeof response.data.value === 'object' 
        ? JSON.stringify(response.data.value, null, 2) 
        : String(response.data.value));
      setEditTtl(typeof response.data.ttl === 'number' ? response.data.ttl : undefined);
    } catch (error: any) {
      toast.error('Failed to fetch key details');
    }
  };

  const handleSave = async () => {
    if (!selectedKey) return;
    setSaving(true);
    try {
      await api.put(`/admin/redis/key/${encodeURIComponent(selectedKey.key)}`, {
        value: editValue,
        ttl: editTtl,
      });
      toast.success('Key updated successfully');
      setEditMode(false);
      fetchKeyDetails(selectedKey.key);
    } catch (error: any) {
      toast.error('Failed to update key');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (key: string) => {
    if (!confirm(`Are you sure you want to delete key: ${key}?`)) return;
    try {
      await api.delete(`/admin/redis/key/${encodeURIComponent(key)}`);
      toast.success('Key deleted');
      setSelectedKey(null);
      searchKeys(searchPattern);
    } catch (error: any) {
      toast.error('Failed to delete key');
    }
  };

  useEffect(() => {
    fetchStats();
    searchKeys();
  }, []);

  const getTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      string: 'bg-blue-100 text-blue-800',
      hash: 'bg-purple-100 text-purple-800',
      list: 'bg-green-100 text-green-800',
      set: 'bg-orange-100 text-orange-800',
      zset: 'bg-pink-100 text-pink-800',
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[type] || 'bg-gray-100'}`}>
        {type}
      </span>
    );
  };

  const formatTTL = (ttl: number | string) => {
    if (ttl === 'No Expiration' || ttl === -1) return 'No Expiration';
    if (typeof ttl === 'number') {
      if (ttl < 60) return `${ttl}s`;
      if (ttl < 3600) return `${Math.floor(ttl / 60)}m`;
      if (ttl < 86400) return `${Math.floor(ttl / 3600)}h`;
      return `${Math.floor(ttl / 86400)}d`;
    }
    return String(ttl);
  };

  const getCategoryFromKey = (key: string): string => {
    if (key.startsWith('config:')) return 'Config';
    if (key.startsWith('conversation:') || key.startsWith('conv:')) return 'Conversation';
    if (key.startsWith('image:')) return 'Media';
    if (key.startsWith('processing:') || key.startsWith('placeholder:')) return 'Queue';
    return 'Other';
  };

  const getInfoValue = (stats: RedisStats | null, key: string): string => {
    if (!stats) return 'N/A';
    
    // Check if stats has an info object (parsed format from backend)
    if (typeof stats.info === 'object' && stats.info !== null) {
      const info = stats.info as Record<string, any>;
      return String(info[key] ?? 'N/A');
    }
    
    // Check memory object
    if (stats.memory && typeof stats.memory === 'object') {
      const memory = stats.memory as Record<string, any>;
      if (memory[key] !== undefined) return String(memory[key]);
    }
    
    return 'N/A';
  };

  const parsedInfo = {
    used_memory_human: getInfoValue(stats, 'used_memory_human'),
    connected_clients: getInfoValue(stats, 'connected_clients'),
    uptime_in_days: getInfoValue(stats, 'uptime_in_days'),
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Redis Management</h1>
          <p className="text-gray-500">Monitor and manage Redis cache</p>
        </div>
        <Button onClick={() => { fetchStats(); searchKeys(searchPattern); }} variant="outline" size="sm">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Keys</CardTitle>
            <Key className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalKeys || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Used Memory</CardTitle>
            <Database className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{parsedInfo['used_memory_human'] || 'N/A'}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Connected Clients</CardTitle>
            <Database className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{parsedInfo['connected_clients'] || 'N/A'}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Uptime</CardTitle>
            <Clock className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {parsedInfo['uptime_in_days'] ? `${parsedInfo['uptime_in_days']}d` : 'N/A'}
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="browser" className="space-y-4">
        <TabsList>
          <TabsTrigger value="browser">Key Browser</TabsTrigger>
          <TabsTrigger value="patterns">Key Patterns</TabsTrigger>
        </TabsList>

        <TabsContent value="browser" className="space-y-4">
          {/* Search */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex gap-4">
                <div className="flex-1">
                  <Input
                    placeholder="Search pattern (e.g., config:*, conv:*)"
                    value={searchPattern}
                    onChange={(e) => setSearchPattern(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && searchKeys(searchPattern)}
                  />
                </div>
                <Button onClick={() => searchKeys(searchPattern)} disabled={loading}>
                  <Search className="h-4 w-4 mr-2" />
                  Search
                </Button>
              </div>
              <div className="flex gap-2 mt-4 flex-wrap">
                {KEY_PATTERNS.map((kp) => (
                  <Button
                    key={kp.pattern}
                    variant="outline"
                    size="sm"
                    onClick={() => { setSearchPattern(kp.pattern); searchKeys(kp.pattern); }}
                  >
                    {kp.pattern}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Keys Table */}
          <Card>
            <CardContent className="pt-6">
              {loading ? (
                <div className="flex items-center justify-center h-32">
                  <RefreshCw className="h-6 w-6 animate-spin text-gray-400" />
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Key</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>TTL</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {keys.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center text-gray-500">
                          No keys found
                        </TableCell>
                      </TableRow>
                    ) : (
                      keys.slice(0, 100).map((k) => (
                        <TableRow key={k.key}>
                          <TableCell className="font-mono text-sm max-w-md truncate" title={k.key}>
                            {k.key}
                          </TableCell>
                          <TableCell>
                            <span className="text-xs px-2 py-1 rounded bg-gray-100">
                              {getCategoryFromKey(k.key)}
                            </span>
                          </TableCell>
                          <TableCell>{getTypeBadge(k.type)}</TableCell>
                          <TableCell>{formatTTL(k.ttl)}</TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <Button variant="ghost" size="sm" onClick={() => fetchKeyDetails(k.key)}>
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="sm" onClick={() => handleDelete(k.key)}>
                                <Trash2 className="h-4 w-4 text-red-500" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              )}
              {keys.length > 100 && (
                <p className="text-sm text-gray-500 mt-4">
                  Showing first 100 of {keys.length} keys. Use a more specific pattern to narrow results.
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="patterns" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Redis Key Patterns</CardTitle>
              <CardDescription>Common key patterns used in the system</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Pattern</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {KEY_PATTERNS.map((kp) => (
                    <TableRow key={kp.pattern}>
                      <TableCell className="font-mono">{kp.pattern}</TableCell>
                      <TableCell>
                        <span className="text-xs px-2 py-1 rounded bg-gray-100">{kp.category}</span>
                      </TableCell>
                      <TableCell>{kp.description}</TableCell>
                      <TableCell>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => { setSearchPattern(kp.pattern); searchKeys(kp.pattern); }}
                        >
                          <Search className="h-4 w-4 mr-1" />
                          Browse
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Key Detail Dialog */}
      <Dialog open={!!selectedKey} onOpenChange={() => { setSelectedKey(null); setEditMode(false); }}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-mono text-sm break-all">{selectedKey?.key}</DialogTitle>
          </DialogHeader>
          {selectedKey && (
            <div className="space-y-4 py-4">
              <div className="flex gap-4">
                <div>
                  <Label className="text-sm text-gray-500">Type</Label>
                  <p>{getTypeBadge(selectedKey.type)}</p>
                </div>
                <div>
                  <Label className="text-sm text-gray-500">TTL</Label>
                  <p>{formatTTL(selectedKey.ttl)}</p>
                </div>
                <div>
                  <Label className="text-sm text-gray-500">Category</Label>
                  <p>{getCategoryFromKey(selectedKey.key)}</p>
                </div>
              </div>

              <div className="border-t pt-4">
                <div className="flex items-center justify-between mb-2">
                  <Label>Value</Label>
                  {selectedKey.type === 'string' && !editMode && (
                    <Button variant="outline" size="sm" onClick={() => setEditMode(true)}>
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                  )}
                </div>
                {editMode ? (
                  <div className="space-y-4">
                    <textarea
                      className="w-full h-64 font-mono text-sm p-3 border rounded"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                    />
                    <div className="flex gap-4 items-end">
                      <div className="flex-1">
                        <Label>TTL (seconds, -1 for no expiration)</Label>
                        <Input
                          type="number"
                          value={editTtl ?? -1}
                          onChange={(e) => setEditTtl(parseInt(e.target.value))}
                        />
                      </div>
                      <Button variant="outline" onClick={() => setEditMode(false)}>Cancel</Button>
                      <Button onClick={handleSave} disabled={saving}>
                        {saving ? 'Saving...' : 'Save'}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <pre className="text-xs bg-gray-100 p-3 rounded overflow-auto max-h-96">
                    {typeof selectedKey.value === 'object'
                      ? JSON.stringify(selectedKey.value, null, 2)
                      : String(selectedKey.value)}
                  </pre>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDelete(selectedKey.key)}
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Delete Key
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
