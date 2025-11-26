import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import api from '@/services/api.service';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { Save, RefreshCw, Settings, CreditCard, Zap } from 'lucide-react';

interface GlobalConfig {
  _id: string;
  openaiDefaults: {
    defaultModel: string;
    defaultTemperature: number;
    defaultMaxTokens: number;
    defaultStreaming: boolean;
    requestTimeout?: number;
    maxRetries?: number;
  };
  mercadoPagoMarketplace: {
    publicKey: string;
    accessToken: string;
    clientId?: string;
    clientSecret?: string;
    secretKey?: string;
    enabled: boolean;
    failureUrl?: string;
    pendingUrl?: string;
    successUrl?: string;
  };
  featureFlags?: {
    enablePrivateCredits?: boolean;
    enableConversationCredits?: boolean;
    enableClientBasedMP?: boolean;
    enableAgentBasedMP?: boolean;
    [key: string]: any;
  };
  metadata?: {
    lastUpdatedBy?: string;
    notes?: string;
    version?: string;
  };
}

export function GlobalConfigs() {
  const [config, setConfig] = useState<GlobalConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, reset, setValue, watch } = useForm<GlobalConfig>();

  const fetchConfig = async () => {
    setLoading(true);
    try {
      const response = await api.get('/admin/config');
      setConfig(response.data);
      reset(response.data);
    } catch (error: any) {
      toast.error('Failed to load config: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfig();
  }, []);

  const onSubmit = async (data: GlobalConfig) => {
    setSaving(true);
    try {
      await api.put('/admin/config', data);
      toast.success('Configuration saved successfully');
      fetchConfig();
    } catch (error: any) {
      toast.error('Failed to save: ' + (error.response?.data?.message || error.message));
    } finally {
      setSaving(false);
    }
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
          <h1 className="text-2xl font-bold">Global Configuration</h1>
          <p className="text-gray-500">System-wide settings for AI, payments, and features</p>
        </div>
        <Button onClick={fetchConfig} variant="outline" size="sm">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Tabs defaultValue="openai" className="space-y-4">
          <TabsList>
            <TabsTrigger value="openai" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              OpenAI Defaults
            </TabsTrigger>
            <TabsTrigger value="mercadopago" className="flex items-center gap-2">
              <CreditCard className="h-4 w-4" />
              MercadoPago
            </TabsTrigger>
            <TabsTrigger value="features" className="flex items-center gap-2">
              <Zap className="h-4 w-4" />
              Feature Flags
            </TabsTrigger>
          </TabsList>

          <TabsContent value="openai">
            <Card>
              <CardHeader>
                <CardTitle>OpenAI Default Settings</CardTitle>
                <CardDescription>
                  Default values for AI agents. Agents can override these in their aiConfig.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="defaultModel">Default Model</Label>
                  <Input
                    id="defaultModel"
                    {...register('openaiDefaults.defaultModel')}
                    placeholder="gpt-4o"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="defaultTemperature">Default Temperature</Label>
                  <Input
                    id="defaultTemperature"
                    type="number"
                    step="0.1"
                    min="0"
                    max="2"
                    {...register('openaiDefaults.defaultTemperature', { valueAsNumber: true })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="defaultMaxTokens">Default Max Tokens</Label>
                  <Input
                    id="defaultMaxTokens"
                    type="number"
                    {...register('openaiDefaults.defaultMaxTokens', { valueAsNumber: true })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="requestTimeout">Request Timeout (ms)</Label>
                  <Input
                    id="requestTimeout"
                    type="number"
                    {...register('openaiDefaults.requestTimeout', { valueAsNumber: true })}
                    placeholder="120000"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="maxRetries">Max Retries</Label>
                  <Input
                    id="maxRetries"
                    type="number"
                    {...register('openaiDefaults.maxRetries', { valueAsNumber: true })}
                    placeholder="2"
                  />
                </div>
                <div className="flex items-center space-x-2 pt-6">
                  <input
                    type="checkbox"
                    id="defaultStreaming"
                    {...register('openaiDefaults.defaultStreaming')}
                    className="h-4 w-4"
                  />
                  <Label htmlFor="defaultStreaming">Enable Streaming</Label>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="mercadopago">
            <Card>
              <CardHeader>
                <CardTitle>MercadoPago Marketplace</CardTitle>
                <CardDescription>
                  Global payment credentials. Used when client.mercadoPagoMode = 'marketplace'
                </CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="mpPublicKey">Public Key</Label>
                  <Input
                    id="mpPublicKey"
                    {...register('mercadoPagoMarketplace.publicKey')}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="mpAccessToken">Access Token</Label>
                  <Input
                    id="mpAccessToken"
                    type="password"
                    {...register('mercadoPagoMarketplace.accessToken')}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="mpClientId">Client ID</Label>
                  <Input
                    id="mpClientId"
                    {...register('mercadoPagoMarketplace.clientId')}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="mpClientSecret">Client Secret</Label>
                  <Input
                    id="mpClientSecret"
                    type="password"
                    {...register('mercadoPagoMarketplace.clientSecret')}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="mpSecretKey">Secret Key</Label>
                  <Input
                    id="mpSecretKey"
                    type="password"
                    {...register('mercadoPagoMarketplace.secretKey')}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="mpSuccessUrl">Success URL</Label>
                  <Input
                    id="mpSuccessUrl"
                    {...register('mercadoPagoMarketplace.successUrl')}
                    placeholder="https://..."
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="mpFailureUrl">Failure URL</Label>
                  <Input
                    id="mpFailureUrl"
                    {...register('mercadoPagoMarketplace.failureUrl')}
                    placeholder="https://..."
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="mpPendingUrl">Pending URL</Label>
                  <Input
                    id="mpPendingUrl"
                    {...register('mercadoPagoMarketplace.pendingUrl')}
                    placeholder="https://..."
                  />
                </div>
                <div className="flex items-center space-x-2 pt-6">
                  <input
                    type="checkbox"
                    id="mpEnabled"
                    {...register('mercadoPagoMarketplace.enabled')}
                    className="h-4 w-4"
                  />
                  <Label htmlFor="mpEnabled">Enabled</Label>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="features">
            <Card>
              <CardHeader>
                <CardTitle>Feature Flags</CardTitle>
                <CardDescription>
                  Enable or disable system features globally
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="enablePrivateCredits"
                      {...register('featureFlags.enablePrivateCredits')}
                      className="h-4 w-4"
                    />
                    <Label htmlFor="enablePrivateCredits">Enable Private Credits</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="enableConversationCredits"
                      {...register('featureFlags.enableConversationCredits')}
                      className="h-4 w-4"
                    />
                    <Label htmlFor="enableConversationCredits">Enable Conversation Credits</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="enableClientBasedMP"
                      {...register('featureFlags.enableClientBasedMP')}
                      className="h-4 w-4"
                    />
                    <Label htmlFor="enableClientBasedMP">Enable Client-Based MercadoPago</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="enableAgentBasedMP"
                      {...register('featureFlags.enableAgentBasedMP')}
                      className="h-4 w-4"
                    />
                    <Label htmlFor="enableAgentBasedMP">Enable Agent-Based MercadoPago</Label>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end mt-6">
          <Button type="submit" disabled={saving}>
            <Save className="h-4 w-4 mr-2" />
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </form>

      {config?.metadata && (
        <Card className="bg-gray-50">
          <CardContent className="pt-4">
            <div className="text-sm text-gray-500">
              <span className="font-medium">Version:</span> {config.metadata.version || 'N/A'} |{' '}
              <span className="font-medium">Last Updated By:</span> {config.metadata.lastUpdatedBy || 'N/A'}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
