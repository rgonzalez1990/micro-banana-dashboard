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
import { RefreshCw, Eye, CreditCard, ChevronLeft, ChevronRight, DollarSign } from 'lucide-react';

interface Payment {
  _id: string;
  participantId: string;
  agentId?: string;
  clientId?: string;
  amount: number;
  credits: number;
  status: string;
  mercadoPagoConfigUsed?: string;
  mpPaymentId?: string;
  mpPreferenceId?: string;
  externalReference?: string;
  idempotencyKey: string;
  approvedAt?: string;
  creditedAt?: string;
  webhookEvents?: any[];
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export function Payments() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 20;

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const response = await api.get('/admin/payments', { params: { page, limit } });
      setPayments(response.data.data || []);
      setTotal(response.data.pagination?.total || 0);
    } catch (error: any) {
      toast.error('Failed to load payments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [page]);

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      new: 'bg-gray-100 text-gray-800',
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-blue-100 text-blue-800',
      credited: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      error: 'bg-red-100 text-red-800',
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[status] || 'bg-gray-100'}`}>
        {status}
      </span>
    );
  };

  const totalPages = Math.ceil(total / limit) || 1;

  if (loading && payments.length === 0) {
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
          <h1 className="text-2xl font-bold">Payments</h1>
          <p className="text-gray-500">MercadoPago payment records</p>
        </div>
        <Button onClick={fetchPayments} variant="outline" size="sm">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Payments</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Credited</CardTitle>
            <DollarSign className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{payments.filter(p => p.status === 'credited').length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <DollarSign className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{payments.filter(p => p.status === 'pending').length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Amount</CardTitle>
            <DollarSign className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${payments.reduce((a, p) => a + (p.amount || 0), 0).toLocaleString()}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Status</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Credits</TableHead>
                <TableHead>MP Config</TableHead>
                <TableHead>External Ref</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.map((payment) => (
                <TableRow key={payment._id}>
                  <TableCell>{getStatusBadge(payment.status)}</TableCell>
                  <TableCell className="font-medium">${payment.amount}</TableCell>
                  <TableCell>{payment.credits}</TableCell>
                  <TableCell>{payment.mercadoPagoConfigUsed || 'N/A'}</TableCell>
                  <TableCell className="font-mono text-sm max-w-[150px] truncate">{payment.externalReference || 'N/A'}</TableCell>
                  <TableCell className="text-sm">{new Date(payment.createdAt).toLocaleString()}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm" onClick={() => setSelectedPayment(payment)}>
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

      <Dialog open={!!selectedPayment} onOpenChange={() => setSelectedPayment(null)}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Payment Details</DialogTitle>
          </DialogHeader>
          {selectedPayment && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div><span className="font-medium text-gray-500">Status:</span> {getStatusBadge(selectedPayment.status)}</div>
                <div><span className="font-medium text-gray-500">Amount:</span> <span className="font-bold">${selectedPayment.amount}</span></div>
                <div><span className="font-medium text-gray-500">Credits:</span> {selectedPayment.credits}</div>
                <div><span className="font-medium text-gray-500">MP Config:</span> {selectedPayment.mercadoPagoConfigUsed || 'N/A'}</div>
              </div>
              <div className="border-t pt-4">
                <h4 className="font-medium mb-2">MercadoPago IDs</h4>
                <div className="grid grid-cols-1 gap-2 text-sm font-mono">
                  <p><span className="text-gray-500">Payment ID:</span> {selectedPayment.mpPaymentId || 'N/A'}</p>
                  <p><span className="text-gray-500">Preference ID:</span> {selectedPayment.mpPreferenceId || 'N/A'}</p>
                  <p><span className="text-gray-500">External Ref:</span> {selectedPayment.externalReference || 'N/A'}</p>
                  <p><span className="text-gray-500">Idempotency:</span> {selectedPayment.idempotencyKey}</p>
                </div>
              </div>
              <div className="border-t pt-4">
                <h4 className="font-medium mb-2">References</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <p><span className="text-gray-500">Participant:</span> {selectedPayment.participantId?.slice(-8)}</p>
                  <p><span className="text-gray-500">Agent:</span> {selectedPayment.agentId?.slice(-8) || 'N/A'}</p>
                  <p><span className="text-gray-500">Client:</span> {selectedPayment.clientId?.slice(-8) || 'N/A'}</p>
                </div>
              </div>
              <div className="border-t pt-4">
                <h4 className="font-medium mb-2">Timestamps</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <p><span className="text-gray-500">Created:</span> {new Date(selectedPayment.createdAt).toLocaleString()}</p>
                  <p><span className="text-gray-500">Updated:</span> {new Date(selectedPayment.updatedAt).toLocaleString()}</p>
                  <p><span className="text-gray-500">Approved:</span> {selectedPayment.approvedAt ? new Date(selectedPayment.approvedAt).toLocaleString() : 'N/A'}</p>
                  <p><span className="text-gray-500">Credited:</span> {selectedPayment.creditedAt ? new Date(selectedPayment.creditedAt).toLocaleString() : 'N/A'}</p>
                </div>
              </div>
              {selectedPayment.webhookEvents && selectedPayment.webhookEvents.length > 0 && (
                <div className="border-t pt-4">
                  <h4 className="font-medium mb-2">Webhook Events ({selectedPayment.webhookEvents.length})</h4>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {selectedPayment.webhookEvents.map((event, idx) => (
                      <div key={idx} className="bg-gray-50 p-2 rounded text-xs">
                        <p><span className="font-medium">{event.eventType}</span> - {event.source}</p>
                        <p className="text-gray-500">{new Date(event.timestamp).toLocaleString()}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {selectedPayment.metadata && Object.keys(selectedPayment.metadata).length > 0 && (
                <div className="border-t pt-4">
                  <h4 className="font-medium mb-2">Metadata</h4>
                  <pre className="text-xs bg-gray-100 p-2 rounded overflow-auto max-h-40">
                    {JSON.stringify(selectedPayment.metadata, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

