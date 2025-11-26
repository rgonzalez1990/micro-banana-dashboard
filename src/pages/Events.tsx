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
import { RefreshCw, Eye, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';

interface Event {
  _id: string;
  participantId: string;
  appointmentCode: string;
  status: string;
  date: string;
  time: string;
  facilityName: string;
  facilityAddress?: string;
  specialty: { code: string; name: string };
  resource: { code: string; name: string };
  patientContact?: { email: string; mobilePhone: string };
  createdAt: string;
  updatedAt: string;
}

export function Events() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 20;

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const response = await api.get('/admin/events', { params: { page, limit } });
      setEvents(response.data.data || []);
      setTotal(response.data.pagination?.total || 0);
    } catch (error: any) {
      toast.error('Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [page]);

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      CONFIRMADO: 'bg-green-100 text-green-800',
      CANCELADO: 'bg-red-100 text-red-800',
      ASISTIO: 'bg-blue-100 text-blue-800',
      AUSENTE: 'bg-gray-100 text-gray-800',
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[status] || 'bg-gray-100'}`}>
        {status}
      </span>
    );
  };

  const totalPages = Math.ceil(total / limit) || 1;

  if (loading && events.length === 0) {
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
          <h1 className="text-2xl font-bold">Events</h1>
          <p className="text-gray-500">Healthcare appointments (Bukeala)</p>
        </div>
        <Button onClick={fetchEvents} variant="outline" size="sm">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Events</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Confirmed</CardTitle>
            <Calendar className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{events.filter(e => e.status === 'CONFIRMADO').length}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Appointment Code</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Specialty</TableHead>
                <TableHead>Facility</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {events.map((event) => (
                <TableRow key={event._id}>
                  <TableCell className="font-mono">{event.appointmentCode}</TableCell>
                  <TableCell>{event.date}</TableCell>
                  <TableCell>{event.time}</TableCell>
                  <TableCell>{getStatusBadge(event.status)}</TableCell>
                  <TableCell>{event.specialty?.name || 'N/A'}</TableCell>
                  <TableCell>{event.facilityName}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm" onClick={() => setSelectedEvent(event)}>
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

      <Dialog open={!!selectedEvent} onOpenChange={() => setSelectedEvent(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Event Details</DialogTitle>
          </DialogHeader>
          {selectedEvent && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div><span className="font-medium text-gray-500">Appointment Code:</span> <span className="font-mono">{selectedEvent.appointmentCode}</span></div>
                <div><span className="font-medium text-gray-500">Status:</span> {getStatusBadge(selectedEvent.status)}</div>
                <div><span className="font-medium text-gray-500">Date:</span> {selectedEvent.date}</div>
                <div><span className="font-medium text-gray-500">Time:</span> {selectedEvent.time}</div>
                <div><span className="font-medium text-gray-500">Facility:</span> {selectedEvent.facilityName}</div>
                <div><span className="font-medium text-gray-500">Address:</span> {selectedEvent.facilityAddress || 'N/A'}</div>
              </div>
              <div className="border-t pt-4">
                <h4 className="font-medium mb-2">Specialty</h4>
                <p>Code: {selectedEvent.specialty?.code} | Name: {selectedEvent.specialty?.name}</p>
              </div>
              <div className="border-t pt-4">
                <h4 className="font-medium mb-2">Resource (Doctor)</h4>
                <p>Code: {selectedEvent.resource?.code} | Name: {selectedEvent.resource?.name}</p>
              </div>
              {selectedEvent.patientContact && (
                <div className="border-t pt-4">
                  <h4 className="font-medium mb-2">Patient Contact</h4>
                  <p>Email: {selectedEvent.patientContact.email || 'N/A'}</p>
                  <p>Phone: {selectedEvent.patientContact.mobilePhone || 'N/A'}</p>
                </div>
              )}
              <div className="border-t pt-4 text-sm text-gray-500">
                <p>Participant ID: {selectedEvent.participantId}</p>
                <p>Created: {new Date(selectedEvent.createdAt).toLocaleString()}</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

