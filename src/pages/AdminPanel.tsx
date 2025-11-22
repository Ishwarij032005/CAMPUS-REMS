import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CheckCircle, XCircle, Clock, FileText, Calendar } from 'lucide-react';

export default function AdminPanel() {
  const { toast } = useToast();
  const [pendingPapers, setPendingPapers] = useState<any[]>([]);
  const [pendingEvents, setPendingEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [rejectionReason, setRejectionReason] = useState<{ [key: string]: string }>({});

  const fetchPending = async () => {
    const [papersRes, eventsRes] = await Promise.all([
      supabase
        .from('papers')
        .select('*, profiles!papers_user_id_fkey(full_name), departments(name)')
        .eq('status', 'pending')
        .order('created_at', { ascending: false }),
      supabase
        .from('events')
        .select('*, profiles!events_user_id_fkey(full_name), departments(name)')
        .eq('status', 'pending')
        .order('created_at', { ascending: false }),
    ]);

    setPendingPapers(papersRes.data || []);
    setPendingEvents(eventsRes.data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchPending();
  }, []);

  const handleApprove = async (id: string, type: 'papers' | 'events') => {
    const { error } = await supabase
      .from(type)
      .update({ status: 'approved' })
      .eq('id', id);

    if (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message,
      });
    } else {
      toast({
        title: "Approved!",
        description: `${type === 'papers' ? 'Paper' : 'Event'} has been approved.`,
      });
      fetchPending();
    }
  };

  const handleReject = async (id: string, type: 'papers' | 'events') => {
    const reason = rejectionReason[id] || 'No reason provided';
    
    const { error } = await supabase
      .from(type)
      .update({ status: 'rejected', rejection_reason: reason })
      .eq('id', id);

    if (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message,
      });
    } else {
      toast({
        title: "Rejected",
        description: `${type === 'papers' ? 'Paper' : 'Event'} has been rejected.`,
      });
      setRejectionReason({ ...rejectionReason, [id]: '' });
      fetchPending();
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
            <Clock className="w-8 h-8 text-accent" />
            Admin Panel
          </h1>
          <p className="text-muted-foreground text-lg">Review and approve pending submissions</p>
        </div>

        <Tabs defaultValue="papers" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="papers" className="gap-2">
              <FileText className="w-4 h-4" />
              Papers ({pendingPapers.length})
            </TabsTrigger>
            <TabsTrigger value="events" className="gap-2">
              <Calendar className="w-4 h-4" />
              Events ({pendingEvents.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="papers" className="space-y-4">
            {loading ? (
              <div className="text-center py-12">Loading...</div>
            ) : pendingPapers.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <p className="text-muted-foreground">No pending papers to review</p>
                </CardContent>
              </Card>
            ) : (
              pendingPapers.map((paper) => (
                <Card key={paper.id} className="shadow-md">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <CardTitle className="text-xl mb-2">{paper.title}</CardTitle>
                        <p className="text-sm text-muted-foreground mb-3">{paper.abstract}</p>
                        <div className="flex flex-wrap gap-2">
                          <Badge variant="outline">{paper.profiles?.full_name}</Badge>
                          <Badge variant="outline">{paper.departments?.name}</Badge>
                          <Badge variant="outline">{paper.publication_type}</Badge>
                          <Badge variant="outline">{paper.publication_name}</Badge>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Textarea
                      placeholder="Rejection reason (optional)"
                      value={rejectionReason[paper.id] || ''}
                      onChange={(e) => setRejectionReason({ ...rejectionReason, [paper.id]: e.target.value })}
                      rows={2}
                    />
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleApprove(paper.id, 'papers')}
                        className="gap-2 flex-1"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Approve
                      </Button>
                      <Button
                        onClick={() => handleReject(paper.id, 'papers')}
                        variant="destructive"
                        className="gap-2 flex-1"
                      >
                        <XCircle className="w-4 h-4" />
                        Reject
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          <TabsContent value="events" className="space-y-4">
            {loading ? (
              <div className="text-center py-12">Loading...</div>
            ) : pendingEvents.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <p className="text-muted-foreground">No pending events to review</p>
                </CardContent>
              </Card>
            ) : (
              pendingEvents.map((event) => (
                <Card key={event.id} className="shadow-md">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <CardTitle className="text-xl mb-2">{event.title}</CardTitle>
                        <p className="text-sm text-muted-foreground mb-3">{event.description}</p>
                        <div className="flex flex-wrap gap-2">
                          <Badge variant="outline">{event.profiles?.full_name}</Badge>
                          <Badge variant="outline">{event.departments?.name}</Badge>
                          <Badge variant="outline">{event.event_type}</Badge>
                          <Badge variant="outline">{event.event_name}</Badge>
                          {event.achievement && (
                            <Badge className="bg-accent">{event.achievement}</Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Textarea
                      placeholder="Rejection reason (optional)"
                      value={rejectionReason[event.id] || ''}
                      onChange={(e) => setRejectionReason({ ...rejectionReason, [event.id]: e.target.value })}
                      rows={2}
                    />
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleApprove(event.id, 'events')}
                        className="gap-2 flex-1 bg-gradient-secondary"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Approve
                      </Button>
                      <Button
                        onClick={() => handleReject(event.id, 'events')}
                        variant="destructive"
                        className="gap-2 flex-1"
                      >
                        <XCircle className="w-4 h-4" />
                        Reject
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
