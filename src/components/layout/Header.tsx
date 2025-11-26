import { useState } from 'react';
import { useAuthStore } from '@/stores/auth.store';
import { Button } from '@/components/ui/button';
import { LogOut, Trash2, Database, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import api from '@/services/api.service';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export function Header() {
  const { logout, email } = useAuthStore();
  const navigate = useNavigate();
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    title: string;
    description: string;
    action: () => Promise<void>;
    variant: 'default' | 'destructive';
  } | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleClearRedis = async () => {
    setLoading(true);
    try {
      const response = await api.post('/admin/operations/clear-redis');
      toast.success(`Redis cleared: ${response.data.keysDeleted} keys deleted`);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to clear Redis');
    } finally {
      setLoading(false);
      setConfirmDialog(null);
    }
  };

  const handleClearDatabase = async () => {
    setLoading(true);
    try {
      const response = await api.post('/admin/operations/clear-database');
      const deleted = response.data.deleted;
      const summary = Object.entries(deleted)
        .map(([key, value]) => `${key}: ${value}`)
        .join(', ');
      toast.success(`Database cleared: ${summary}`);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to clear database');
    } finally {
      setLoading(false);
      setConfirmDialog(null);
    }
  };

  const handleReloadConfig = async () => {
    setLoading(true);
    try {
      const response = await api.post('/admin/operations/reload-config');
      toast.success(`Config reloaded: ${response.data.reloaded.join(', ')}`);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to reload config');
    } finally {
      setLoading(false);
      setConfirmDialog(null);
    }
  };

  return (
    <>
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">Admin Panel</h1>
          <div className="flex items-center gap-2">
            {/* Operation Buttons */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setConfirmDialog({
                open: true,
                title: 'Reload Redis Config',
                description: 'This will reload configuration cache in Redis (agents, clients, tools, global config). No data will be deleted.',
                action: handleReloadConfig,
                variant: 'default',
              })}
              className="text-blue-600 border-blue-200 hover:bg-blue-50"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Reload Config
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setConfirmDialog({
                open: true,
                title: 'Clear Redis Cache',
                description: 'This will delete all cached data in Redis (except Bull queues). Configuration will be reloaded on next access.',
                action: handleClearRedis,
                variant: 'destructive',
              })}
              className="text-orange-600 border-orange-200 hover:bg-orange-50"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Clear Redis
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setConfirmDialog({
                open: true,
                title: 'Clear Database',
                description: 'WARNING: This will DELETE all transactional data (conversations, participants, payments, events, requests, credit transactions) and clear Redis cache. Configuration data (agents, clients, tools, channels) will NOT be deleted.',
                action: handleClearDatabase,
                variant: 'destructive',
              })}
              className="text-red-600 border-red-200 hover:bg-red-50"
            >
              <Database className="h-4 w-4 mr-2" />
              Clear DB
            </Button>
            
            <div className="border-l border-gray-200 h-6 mx-2" />
            
            <span className="text-sm text-gray-600">{email}</span>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Confirmation Dialog */}
      <Dialog open={confirmDialog?.open || false} onOpenChange={() => setConfirmDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{confirmDialog?.title}</DialogTitle>
            <DialogDescription className="pt-2">
              {confirmDialog?.description}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setConfirmDialog(null)} disabled={loading}>
              Cancel
            </Button>
            <Button
              variant={confirmDialog?.variant === 'destructive' ? 'destructive' : 'default'}
              onClick={confirmDialog?.action}
              disabled={loading}
            >
              {loading ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                'Confirm'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
