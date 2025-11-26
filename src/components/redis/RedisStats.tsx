import { useState, useEffect } from 'react';
import api from '@/services/api.service';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RefreshCw } from 'lucide-react';

export function RedisStats() {
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/admin/redis/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Failed to load Redis stats');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <div>Loading stats...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Redis Statistics</CardTitle>
            <CardDescription>Current Redis server status</CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={loadStats}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <div className="text-sm text-gray-600">Total Keys</div>
            <div className="text-2xl font-bold">{stats?.totalKeys || 0}</div>
          </div>
          <div>
            <div className="text-sm text-gray-600">Used Memory</div>
            <div className="text-2xl font-bold">
              {stats?.memory?.used_memory_human || 'N/A'}
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-600">Connected Clients</div>
            <div className="text-2xl font-bold">
              {stats?.info?.connected_clients || 'N/A'}
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-600">Uptime</div>
            <div className="text-2xl font-bold">
              {stats?.info?.uptime_in_days ? `${stats.info.uptime_in_days}d` : 'N/A'}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

