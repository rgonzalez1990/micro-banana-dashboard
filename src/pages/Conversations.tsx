import { useState, useEffect } from 'react';
import api from '@/services/api.service';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { RefreshCw, Eye, MessageSquare, CreditCard, Image, ChevronLeft, ChevronRight } from 'lucide-react';

interface Conversation {
  _id: string;
  channelId: string | { _id: string; name: string };
  phoneNumber: string;
  agentId: string | { _id: string; name: string };
  status: 'active' | 'paused' | 'archived';
  participantId?: string;
  messageCount: number;
  unreadCount: number;
  creditBalance: number;
  totalCreditsEarned: number;
  totalCreditsSpent: number;
  imagesInContext?: Array<{
    imageId: string;
    blobId: string;
    description: string;
    addedAt: string;
  }>;
  imagesObservedCount: number;
  lastMessage?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export function Conversations() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedConv, setSelectedConv] = useState<Conversation | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 20;

  const fetchConversations = async () => {
    setLoading(true);
    try {
      const response = await api.get('/admin/conversations', { params: { page, limit } });
      setConversations(response.data.data || []);
      setTotal(response.data.pagination?.total || response.data.total || 0);
    } catch (error: any) {
      toast.error('Failed to load conversations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, [page]);

  const getStatusBadge = (status: string) => {
    const colors = {
      active: 'bg-green-100 text-green-800',
      paused: 'bg-yellow-100 text-yellow-800',
      archived: 'bg-gray-100 text-gray-800',
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[status as keyof typeof colors] || 'bg-gray-100'}`}>
        {status}
      </span>
    );
  };

  const getAgentName = (agentId: string | { _id: string; name: string }) => {
    if (typeof agentId === 'object' && agentId.name) {
      return agentId.name;
    }
    return agentId?.toString().slice(-6) || 'N/A';
  };

  const getChannelName = (channelId: string | { _id: string; name: string }) => {
    if (typeof channelId === 'object' && channelId.name) {
      return channelId.name;
    }
    return channelId?.toString().slice(-6) || 'N/A';
  };

  const totalPages = Math.ceil(total / limit) || 1;

  if (loading && conversations.length === 0) {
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
          <h1 className="text-2xl font-bold">Conversations</h1>
          <p className="text-gray-500">Messaging sessions between users and agents</p>
        </div>
        <Button onClick={fetchConversations} variant="outline" size="sm">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Conversations</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{total.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active</CardTitle>
            <MessageSquare className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{conversations.filter(c => c.status === 'active').length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Messages</CardTitle>
            <MessageSquare className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{conversations.reduce((a, c) => a + (c.messageCount || 0), 0).toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">With Images</CardTitle>
            <Image className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{conversations.filter(c => (c.imagesObservedCount || 0) > 0).length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Conversations Table */}
      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Phone</TableHead>
                <TableHead>Agent</TableHead>
                <TableHead>Channel</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Messages</TableHead>
                <TableHead>Credits</TableHead>
                <TableHead>Images</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {conversations.map((conv) => (
                <TableRow key={conv._id}>
                  <TableCell className="font-mono text-sm">{conv.phoneNumber}</TableCell>
                  <TableCell>{getAgentName(conv.agentId)}</TableCell>
                  <TableCell>{getChannelName(conv.channelId)}</TableCell>
                  <TableCell>{getStatusBadge(conv.status)}</TableCell>
                  <TableCell>{conv.messageCount}</TableCell>
                  <TableCell>
                    <span className={conv.creditBalance > 0 ? 'text-green-600' : 'text-gray-400'}>
                      {conv.creditBalance?.toLocaleString() || 0}
                    </span>
                  </TableCell>
                  <TableCell>{conv.imagesObservedCount || 0}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm" onClick={() => setSelectedConv(conv)}>
                      <Eye className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {/* Pagination */}
          <div className="flex items-center justify-between mt-4 pt-4 border-t">
            <div className="text-sm text-gray-500">
              Showing {((page - 1) * limit) + 1} to {Math.min(page * limit, total)} of {total}
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => p - 1)}
                disabled={page <= 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm">Page {page} of {totalPages}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => p + 1)}
                disabled={page >= totalPages}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detail Dialog */}
      <Dialog open={!!selectedConv} onOpenChange={() => setSelectedConv(null)}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Conversation Details</DialogTitle>
          </DialogHeader>
          {selectedConv && (
            <div className="space-y-6 py-4">
              {/* Basic Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium text-sm text-gray-500">ID</h4>
                  <p className="font-mono text-sm">{selectedConv._id}</p>
                </div>
                <div>
                  <h4 className="font-medium text-sm text-gray-500">Status</h4>
                  <p>{getStatusBadge(selectedConv.status)}</p>
                </div>
                <div>
                  <h4 className="font-medium text-sm text-gray-500">Phone Number</h4>
                  <p className="font-mono">{selectedConv.phoneNumber}</p>
                </div>
                <div>
                  <h4 className="font-medium text-sm text-gray-500">Participant ID</h4>
                  <p className="font-mono text-sm">{selectedConv.participantId || 'Not linked'}</p>
                </div>
                <div>
                  <h4 className="font-medium text-sm text-gray-500">Agent</h4>
                  <p>{getAgentName(selectedConv.agentId)}</p>
                </div>
                <div>
                  <h4 className="font-medium text-sm text-gray-500">Channel</h4>
                  <p>{getChannelName(selectedConv.channelId)}</p>
                </div>
              </div>

              {/* Message Stats */}
              <div className="border-t pt-4">
                <h3 className="font-medium mb-4">Message Statistics</h3>
                <div className="grid grid-cols-2 gap-4">
                  <Card className="bg-blue-50">
                    <CardContent className="pt-4">
                      <p className="text-sm text-gray-500">Total Messages</p>
                      <p className="text-2xl font-bold">{selectedConv.messageCount}</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-orange-50">
                    <CardContent className="pt-4">
                      <p className="text-sm text-gray-500">Unread</p>
                      <p className="text-2xl font-bold">{selectedConv.unreadCount}</p>
                    </CardContent>
                  </Card>
                </div>
              </div>

              {/* Credits */}
              <div className="border-t pt-4">
                <h3 className="font-medium mb-4">Credit Management</h3>
                <div className="grid grid-cols-3 gap-4">
                  <Card className="bg-blue-50">
                    <CardContent className="pt-4">
                      <p className="text-sm text-gray-500">Balance</p>
                      <p className="text-2xl font-bold">{selectedConv.creditBalance?.toLocaleString() || 0}</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-green-50">
                    <CardContent className="pt-4">
                      <p className="text-sm text-gray-500">Total Earned</p>
                      <p className="text-2xl font-bold text-green-600">+{selectedConv.totalCreditsEarned?.toLocaleString() || 0}</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-red-50">
                    <CardContent className="pt-4">
                      <p className="text-sm text-gray-500">Total Spent</p>
                      <p className="text-2xl font-bold text-red-600">-{selectedConv.totalCreditsSpent?.toLocaleString() || 0}</p>
                    </CardContent>
                  </Card>
                </div>
              </div>

              {/* Images in Context */}
              {selectedConv.imagesInContext && selectedConv.imagesInContext.length > 0 && (
                <div className="border-t pt-4">
                  <h3 className="font-medium mb-4">Images in Context ({selectedConv.imagesInContext.length})</h3>
                  <div className="space-y-2">
                    {selectedConv.imagesInContext.map((img, idx) => (
                      <div key={idx} className="bg-gray-50 p-3 rounded-md text-sm">
                        <p><span className="font-medium">Blob ID:</span> {img.blobId}</p>
                        <p><span className="font-medium">Description:</span> {img.description || 'N/A'}</p>
                        <p><span className="font-medium">Added:</span> {new Date(img.addedAt).toLocaleString()}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="border-t pt-4">
                <p className="text-sm text-gray-500">
                  <span className="font-medium">Images Observed:</span> {selectedConv.imagesObservedCount || 0}
                </p>
              </div>

              {/* Timestamps */}
              <div className="border-t pt-4 text-sm text-gray-500">
                <p>Created: {new Date(selectedConv.createdAt).toLocaleString()}</p>
                <p>Updated: {new Date(selectedConv.updatedAt).toLocaleString()}</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
