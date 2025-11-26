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
import { RefreshCw, Eye, Image, ChevronLeft, ChevronRight } from 'lucide-react';

interface Request {
  _id: string;
  conversationId: string;
  participantId: string;
  participantName: string;
  status: string;
  type: string;
  systemPrompt: string;
  maxIterations: number;
  currentIteration: number;
  instructions: string[];
  inputImages: any[];
  outputImages: any[];
  processingHistory: any[];
  lastError?: { code: string; message: string; timestamp: string };
  retryCount: number;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
}

export function Requests() {
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 20;

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const response = await api.get('/admin/requests', { params: { page, limit } });
      setRequests(response.data.data || []);
      setTotal(response.data.pagination?.total || 0);
    } catch (error: any) {
      toast.error('Failed to load requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [page]);

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      active: 'bg-blue-100 text-blue-800',
      processing: 'bg-yellow-100 text-yellow-800',
      completed: 'bg-green-100 text-green-800',
      error: 'bg-red-100 text-red-800',
      cancelled: 'bg-gray-100 text-gray-800',
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[status] || 'bg-gray-100'}`}>
        {status}
      </span>
    );
  };

  const totalPages = Math.ceil(total / limit) || 1;

  if (loading && requests.length === 0) {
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
          <h1 className="text-2xl font-bold">Requests</h1>
          <p className="text-gray-500">Image processing requests</p>
        </div>
        <Button onClick={fetchRequests} variant="outline" size="sm">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
            <Image className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <Image className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{requests.filter(r => r.status === 'completed').length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active</CardTitle>
            <Image className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{requests.filter(r => r.status === 'active').length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Errors</CardTitle>
            <Image className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{requests.filter(r => r.status === 'error').length}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Status</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Participant</TableHead>
                <TableHead>Iteration</TableHead>
                <TableHead>Input Images</TableHead>
                <TableHead>Output Images</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests.map((request) => (
                <TableRow key={request._id}>
                  <TableCell>{getStatusBadge(request.status)}</TableCell>
                  <TableCell>{request.type}</TableCell>
                  <TableCell>{request.participantName}</TableCell>
                  <TableCell>{request.currentIteration}/{request.maxIterations}</TableCell>
                  <TableCell>{request.inputImages?.length || 0}</TableCell>
                  <TableCell>{request.outputImages?.length || 0}</TableCell>
                  <TableCell className="text-sm">{new Date(request.createdAt).toLocaleString()}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm" onClick={() => setSelectedRequest(request)}>
                      <Eye className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="flex items-center justify-between mt-4 pt-4 border-t">
            <div className="text-sm text-gray-500">
              Showing {((page - 1) * limit) + 1} to {Math.min(page * limit, total)} of {total}
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setPage(p => p - 1)} disabled={page <= 1}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm">Page {page} of {totalPages}</span>
              <Button variant="outline" size="sm" onClick={() => setPage(p => p + 1)} disabled={page >= totalPages}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={!!selectedRequest} onOpenChange={() => setSelectedRequest(null)}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Request Details</DialogTitle>
          </DialogHeader>
          {selectedRequest && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div><span className="font-medium text-gray-500">Status:</span> {getStatusBadge(selectedRequest.status)}</div>
                <div><span className="font-medium text-gray-500">Type:</span> {selectedRequest.type}</div>
                <div><span className="font-medium text-gray-500">Participant:</span> {selectedRequest.participantName}</div>
                <div><span className="font-medium text-gray-500">Iteration:</span> {selectedRequest.currentIteration}/{selectedRequest.maxIterations}</div>
              </div>
              <div className="border-t pt-4">
                <h4 className="font-medium mb-2">System Prompt</h4>
                <pre className="text-xs bg-gray-100 p-2 rounded overflow-auto max-h-32 whitespace-pre-wrap">
                  {selectedRequest.systemPrompt}
                </pre>
              </div>
              {selectedRequest.instructions && selectedRequest.instructions.length > 0 && (
                <div className="border-t pt-4">
                  <h4 className="font-medium mb-2">Instructions ({selectedRequest.instructions.length})</h4>
                  <ul className="list-disc list-inside text-sm">
                    {selectedRequest.instructions.map((inst, idx) => (
                      <li key={idx}>{inst}</li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="border-t pt-4 grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium mb-2">Input Images ({selectedRequest.inputImages?.length || 0})</h4>
                  {selectedRequest.inputImages?.map((img, idx) => (
                    <div key={idx} className="text-sm bg-gray-50 p-2 rounded mb-1">
                      <p className="font-mono text-xs">{img.filename}</p>
                      <p className="text-gray-500">Role: {img.role}</p>
                    </div>
                  ))}
                </div>
                <div>
                  <h4 className="font-medium mb-2">Output Images ({selectedRequest.outputImages?.length || 0})</h4>
                  {selectedRequest.outputImages?.map((img, idx) => (
                    <div key={idx} className="text-sm bg-gray-50 p-2 rounded mb-1">
                      <p className="font-mono text-xs">{img.filename}</p>
                      <p className="text-gray-500">Type: {img.responseType}</p>
                    </div>
                  ))}
                </div>
              </div>
              {selectedRequest.lastError && (
                <div className="border-t pt-4">
                  <h4 className="font-medium mb-2 text-red-600">Last Error</h4>
                  <div className="bg-red-50 p-2 rounded text-sm">
                    <p><span className="font-medium">Code:</span> {selectedRequest.lastError.code}</p>
                    <p><span className="font-medium">Message:</span> {selectedRequest.lastError.message}</p>
                    <p className="text-gray-500">{new Date(selectedRequest.lastError.timestamp).toLocaleString()}</p>
                  </div>
                </div>
              )}
              {selectedRequest.processingHistory && selectedRequest.processingHistory.length > 0 && (
                <div className="border-t pt-4">
                  <h4 className="font-medium mb-2">Processing History ({selectedRequest.processingHistory.length})</h4>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {selectedRequest.processingHistory.map((hist, idx) => (
                      <div key={idx} className="bg-gray-50 p-2 rounded text-xs">
                        <p><span className="font-medium">Iteration {hist.iteration}:</span> {hist.prompt?.slice(0, 100)}...</p>
                        {hist.processingTime && <p className="text-gray-500">Time: {hist.processingTime}ms</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div className="border-t pt-4 text-sm text-gray-500">
                <p>ID: {selectedRequest._id}</p>
                <p>Conversation: {selectedRequest.conversationId}</p>
                <p>Created: {new Date(selectedRequest.createdAt).toLocaleString()}</p>
                <p>Expires: {new Date(selectedRequest.expiresAt).toLocaleString()}</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

