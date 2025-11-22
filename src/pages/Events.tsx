import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import Layout from '@/components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Award, Trophy, User } from 'lucide-react';

export default function Events() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      let query = supabase
        .from('events')
        .select('*, profiles!events_user_id_fkey(full_name), departments(name)')
        .order('created_at', { ascending: false });

      if (profile?.role !== 'admin') {
        query = query.eq('user_id', profile?.id);
      }

      const { data } = await query;
      setEvents(data || []);
      setLoading(false);
    };

    fetchEvents();
  }, [profile]);

  const getStatusBadge = (status: string) => {
    const variants: any = {
      approved: 'default',
      pending: 'secondary',
      rejected: 'destructive',
    };
    return <Badge variant={variants[status]} className="capitalize">{status}</Badge>;
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
              <Calendar className="w-8 h-8 text-secondary" />
              Events
            </h1>
            <p className="text-muted-foreground text-lg">
              {profile?.role === 'admin' ? 'All event participations' : 'Your event participations'}
            </p>
          </div>
          <Button onClick={() => navigate('/events/add')} className="bg-gradient-secondary">
            Add Event
          </Button>
        </div>

        {loading ? (
          <div className="text-center py-12">Loading events...</div>
        ) : events.length === 0 ? (
          <Card className="text-center py-12">
            <CardHeader>
              <CardTitle>No events yet</CardTitle>
              <CardDescription>Start by recording your first event participation</CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={() => navigate('/events/add')} className="bg-gradient-secondary">
                Add Your First Event
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {events.map((event) => (
              <Card key={event.id} className="shadow-md hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <CardTitle className="text-lg">{event.title}</CardTitle>
                        {getStatusBadge(event.status)}
                      </div>
                      <CardDescription className="text-sm">
                        {event.description}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Trophy className="w-4 h-4 text-muted-foreground" />
                      <span className="font-medium">Event:</span>
                      <span className="text-muted-foreground">{event.event_name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="w-fit">{event.event_type}</Badge>
                      <Badge variant="outline" className="w-fit">{event.departments?.name}</Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <span className="font-medium">Date:</span>
                      <span className="text-muted-foreground">
                        {new Date(event.event_date).toLocaleDateString()}
                      </span>
                    </div>
                    {event.location && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        <span className="font-medium">Location:</span>
                        <span className="text-muted-foreground">{event.location}</span>
                      </div>
                    )}
                    {event.achievement && (
                      <div className="flex items-center gap-2">
                        <Award className="w-4 h-4 text-accent" />
                        <span className="font-medium">Achievement:</span>
                        <span className="text-accent font-medium">{event.achievement}</span>
                      </div>
                    )}
                  </div>

                  {event.status === 'rejected' && event.rejection_reason && (
                    <div className="mt-3 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                      <p className="text-sm font-medium text-destructive mb-1">Rejection Reason:</p>
                      <p className="text-sm text-muted-foreground">{event.rejection_reason}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
