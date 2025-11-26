import { useState, useEffect } from 'react';
import api from '@/services/api.service';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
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
import { RefreshCw, Eye, Users, CreditCard, UserCircle, ChevronLeft, ChevronRight } from 'lucide-react';

interface AgentMetadata {
  agentId: string;
  data: Record<string, any>;
  lastInteraction?: string;
}

interface ClientCredit {
  clientId: string;
  creditBalance: number;
  totalEarned: number;
  totalSpent: number;
}

interface Participant {
  _id: string;
  status: 'active' | 'inactive' | 'restricted';
  identificationType?: string;
  identificationNumber?: string;
  agentMetadata: AgentMetadata[];
  creditBalance: number;
  totalCreditsEarned: number;
  totalCreditsSpent: number;
  clientCredits?: ClientCredit[];
  profile?: {
    email?: string;
    phone?: string;
    timezone?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export function Participants() {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedParticipant, setSelectedParticipant] = useState<Participant | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 20;

  const fetchParticipants = async () => {
    setLoading(true);
    try {
      const response = await api.get('/admin/participants', { params: { page, limit } });
      setParticipants(response.data.data || []);
      setTotal(response.data.pagination?.total || response.data.total || 0);
    } catch (error: any) {
      toast.error('Failed to load participants');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchParticipants();
  }, [page]);

  const getStatusBadge = (status: string) => {
    const colors = {
      active: 'bg-green-100 text-green-800',
      inactive: 'bg-gray-100 text-gray-800',
      restricted: 'bg-red-100 text-red-800',
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[status as keyof typeof colors] || 'bg-gray-100'}`}>
        {status}
      </span>
    );
  };

  const totalPages = Math.ceil(total / limit) || 1;

  if (loading && participants.length === 0) {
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
          <h1 className="text-2xl font-bold">Participants</h1>
          <p className="text-gray-500">Users interacting with AI agents</p>
        </div>
        <Button onClick={fetchParticipants} variant="outline" size="sm">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Participants</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{total.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active</CardTitle>
            <UserCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{participants.filter(p => p.status === 'active').length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Credits</CardTitle>
            <CreditCard className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{participants.reduce((a, p) => a + (p.creditBalance || 0), 0).toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Identified</CardTitle>
            <UserCircle className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{participants.filter(p => p.identificationNumber).length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Participants Table */}
      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Identification</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Credit Balance</TableHead>
                <TableHead>Total Earned</TableHead>
                <TableHead>Total Spent</TableHead>
                <TableHead>Agents</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {participants.map((participant) => (
                <TableRow key={participant._id}>
                  <TableCell className="font-mono text-sm">{participant._id.slice(-8)}</TableCell>
                  <TableCell>
                    {participant.identificationType && participant.identificationNumber ? (
                      <span className="text-sm">
                        {participant.identificationType}: {participant.identificationNumber}
                      </span>
                    ) : (
                      <span className="text-gray-400">Not identified</span>
                    )}
                  </TableCell>
                  <TableCell>{getStatusBadge(participant.status)}</TableCell>
                  <TableCell className="font-medium">{participant.creditBalance?.toLocaleString() || 0}</TableCell>
                  <TableCell className="text-green-600">+{participant.totalCreditsEarned?.toLocaleString() || 0}</TableCell>
                  <TableCell className="text-red-600">-{participant.totalCreditsSpent?.toLocaleString() || 0}</TableCell>
                  <TableCell>{participant.agentMetadata?.length || 0}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm" onClick={() => setSelectedParticipant(participant)}>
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
      <Dialog open={!!selectedParticipant} onOpenChange={() => setSelectedParticipant(null)}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Participant Details</DialogTitle>
          </DialogHeader>
          {selectedParticipant && (
            <div className="space-y-6 py-4">
              {/* Basic Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium text-sm text-gray-500">ID</h4>
                  <p className="font-mono">{selectedParticipant._id}</p>
                </div>
                <div>
                  <h4 className="font-medium text-sm text-gray-500">Status</h4>
                  <p>{getStatusBadge(selectedParticipant.status)}</p>
                </div>
                <div>
                  <h4 className="font-medium text-sm text-gray-500">Identification Type</h4>
                  <p>{selectedParticipant.identificationType || 'N/A'}</p>
                </div>
                <div>
                  <h4 className="font-medium text-sm text-gray-500">Identification Number</h4>
                  <p>{selectedParticipant.identificationNumber || 'N/A'}</p>
                </div>
              </div>

              {/* Credits */}
              <div className="border-t pt-4">
                <h3 className="font-medium mb-4">Credits</h3>
                <div className="grid grid-cols-3 gap-4">
                  <Card className="bg-blue-50">
                    <CardContent className="pt-4">
                      <p className="text-sm text-gray-500">Balance</p>
                      <p className="text-2xl font-bold">{selectedParticipant.creditBalance?.toLocaleString() || 0}</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-green-50">
                    <CardContent className="pt-4">
                      <p className="text-sm text-gray-500">Total Earned</p>
                      <p className="text-2xl font-bold text-green-600">+{selectedParticipant.totalCreditsEarned?.toLocaleString() || 0}</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-red-50">
                    <CardContent className="pt-4">
                      <p className="text-sm text-gray-500">Total Spent</p>
                      <p className="text-2xl font-bold text-red-600">-{selectedParticipant.totalCreditsSpent?.toLocaleString() || 0}</p>
                    </CardContent>
                  </Card>
                </div>
              </div>

              {/* Client Credits */}
              {selectedParticipant.clientCredits && selectedParticipant.clientCredits.length > 0 && (
                <div className="border-t pt-4">
                  <h3 className="font-medium mb-4">Client-Specific Credits</h3>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Client ID</TableHead>
                        <TableHead>Balance</TableHead>
                        <TableHead>Earned</TableHead>
                        <TableHead>Spent</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedParticipant.clientCredits.map((cc, idx) => (
                        <TableRow key={idx}>
                          <TableCell className="font-mono text-sm">{cc.clientId?.slice(-8)}</TableCell>
                          <TableCell>{cc.creditBalance?.toLocaleString()}</TableCell>
                          <TableCell className="text-green-600">+{cc.totalEarned?.toLocaleString()}</TableCell>
                          <TableCell className="text-red-600">-{cc.totalSpent?.toLocaleString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}

              {/* Agent Metadata */}
              {selectedParticipant.agentMetadata && selectedParticipant.agentMetadata.length > 0 && (
                <div className="border-t pt-4">
                  <h3 className="font-medium mb-4">Agent Metadata ({selectedParticipant.agentMetadata.length})</h3>
                  <div className="space-y-4">
                    {selectedParticipant.agentMetadata.map((meta, idx) => (
                      <Card key={idx}>
                        <CardHeader className="py-3">
                          <CardTitle className="text-sm font-mono">Agent: {meta.agentId?.slice(-8)}</CardTitle>
                        </CardHeader>
                        <CardContent className="py-2">
                          <pre className="text-xs bg-gray-100 p-2 rounded overflow-auto max-h-40">
                            {JSON.stringify(meta.data, null, 2)}
                          </pre>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* Profile */}
              {selectedParticipant.profile && (
                <div className="border-t pt-4">
                  <h3 className="font-medium mb-4">Profile</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-medium text-sm text-gray-500">Email</h4>
                      <p>{selectedParticipant.profile.email || 'N/A'}</p>
                    </div>
                    <div>
                      <h4 className="font-medium text-sm text-gray-500">Phone</h4>
                      <p>{selectedParticipant.profile.phone || 'N/A'}</p>
                    </div>
                    <div>
                      <h4 className="font-medium text-sm text-gray-500">Timezone</h4>
                      <p>{selectedParticipant.profile.timezone || 'N/A'}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Timestamps */}
              <div className="border-t pt-4 text-sm text-gray-500">
                <p>Created: {new Date(selectedParticipant.createdAt).toLocaleString()}</p>
                <p>Updated: {new Date(selectedParticipant.updatedAt).toLocaleString()}</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
