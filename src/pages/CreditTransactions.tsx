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
import { RefreshCw, Eye, CreditCard, ChevronLeft, ChevronRight, ArrowUp, ArrowDown } from 'lucide-react';

interface CreditTransaction {
  _id: string;
  type: 'topup' | 'deduction' | 'refund' | 'bonus' | 'adjustment';
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  description: string;
  participantId?: string;
  clientId?: string;
  source?: string;
  paymentId?: string;
  agentId?: string;
  conversationId?: string;
  toolName?: string;
  requestId?: string;
  mpPaymentId?: string;
  externalReference?: string;
  metadata?: Record<string, any>;
  createdAt: string;
}

export function CreditTransactions() {
  const [transactions, setTransactions] = useState<CreditTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTx, setSelectedTx] = useState<CreditTransaction | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 20;

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const response = await api.get('/admin/credit-transactions', { params: { page, limit } });
      setTransactions(response.data.data || []);
      setTotal(response.data.pagination?.total || 0);
    } catch (error: any) {
      toast.error('Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [page]);

  const getTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      topup: 'bg-green-100 text-green-800',
      deduction: 'bg-red-100 text-red-800',
      refund: 'bg-blue-100 text-blue-800',
      bonus: 'bg-purple-100 text-purple-800',
      adjustment: 'bg-orange-100 text-orange-800',
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[type] || 'bg-gray-100'}`}>
        {type}
      </span>
    );
  };

  const totalPages = Math.ceil(total / limit) || 1;

  if (loading && transactions.length === 0) {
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
          <h1 className="text-2xl font-bold">Credit Transactions</h1>
          <p className="text-gray-500">Immutable ledger of credit movements</p>
        </div>
        <Button onClick={fetchTransactions} variant="outline" size="sm">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Transactions</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Topups</CardTitle>
            <ArrowUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{transactions.filter(t => t.type === 'topup').length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Deductions</CardTitle>
            <ArrowDown className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{transactions.filter(t => t.type === 'deduction').length}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Before</TableHead>
                <TableHead>After</TableHead>
                <TableHead>Tool</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((tx) => (
                <TableRow key={tx._id}>
                  <TableCell>{getTypeBadge(tx.type)}</TableCell>
                  <TableCell className={tx.amount >= 0 ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
                    {tx.amount >= 0 ? '+' : ''}{tx.amount}
                  </TableCell>
                  <TableCell>{tx.balanceBefore}</TableCell>
                  <TableCell>{tx.balanceAfter}</TableCell>
                  <TableCell className="font-mono text-sm">{tx.toolName || '-'}</TableCell>
                  <TableCell className="max-w-[200px] truncate" title={tx.description}>{tx.description}</TableCell>
                  <TableCell className="text-sm">{new Date(tx.createdAt).toLocaleString()}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm" onClick={() => setSelectedTx(tx)}>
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

      <Dialog open={!!selectedTx} onOpenChange={() => setSelectedTx(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Transaction Details</DialogTitle>
          </DialogHeader>
          {selectedTx && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div><span className="font-medium text-gray-500">Type:</span> {getTypeBadge(selectedTx.type)}</div>
                <div><span className="font-medium text-gray-500">Amount:</span> 
                  <span className={selectedTx.amount >= 0 ? 'text-green-600 font-bold ml-2' : 'text-red-600 font-bold ml-2'}>
                    {selectedTx.amount >= 0 ? '+' : ''}{selectedTx.amount}
                  </span>
                </div>
                <div><span className="font-medium text-gray-500">Balance Before:</span> {selectedTx.balanceBefore}</div>
                <div><span className="font-medium text-gray-500">Balance After:</span> {selectedTx.balanceAfter}</div>
              </div>
              <div className="border-t pt-4">
                <h4 className="font-medium mb-2">Description</h4>
                <p className="text-sm">{selectedTx.description}</p>
              </div>
              <div className="border-t pt-4">
                <h4 className="font-medium mb-2">References</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <p><span className="text-gray-500">Participant:</span> {selectedTx.participantId?.slice(-8) || 'N/A'}</p>
                  <p><span className="text-gray-500">Client:</span> {selectedTx.clientId?.slice(-8) || 'N/A'}</p>
                  <p><span className="text-gray-500">Agent:</span> {selectedTx.agentId?.slice(-8) || 'N/A'}</p>
                  <p><span className="text-gray-500">Conversation:</span> {selectedTx.conversationId?.slice(-8) || 'N/A'}</p>
                  <p><span className="text-gray-500">Tool:</span> {selectedTx.toolName || 'N/A'}</p>
                  <p><span className="text-gray-500">Source:</span> {selectedTx.source || 'N/A'}</p>
                </div>
              </div>
              {selectedTx.mpPaymentId && (
                <div className="border-t pt-4">
                  <h4 className="font-medium mb-2">MercadoPago</h4>
                  <p className="text-sm"><span className="text-gray-500">Payment ID:</span> {selectedTx.mpPaymentId}</p>
                  <p className="text-sm"><span className="text-gray-500">External Ref:</span> {selectedTx.externalReference}</p>
                </div>
              )}
              {selectedTx.metadata && Object.keys(selectedTx.metadata).length > 0 && (
                <div className="border-t pt-4">
                  <h4 className="font-medium mb-2">Metadata</h4>
                  <pre className="text-xs bg-gray-100 p-2 rounded overflow-auto max-h-40">
                    {JSON.stringify(selectedTx.metadata, null, 2)}
                  </pre>
                </div>
              )}
              <div className="border-t pt-4 text-sm text-gray-500">
                <p>ID: {selectedTx._id}</p>
                <p>Created: {new Date(selectedTx.createdAt).toLocaleString()}</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

