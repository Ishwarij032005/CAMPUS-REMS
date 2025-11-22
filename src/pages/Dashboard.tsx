import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import Layout from '@/components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { FileText, Calendar, Users, Award, TrendingUp, PlusCircle } from 'lucide-react';

export default function Dashboard() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalPapers: 0,
    totalEvents: 0,
    approvedPapers: 0,
    approvedEvents: 0,
    pendingPapers: 0,
    pendingEvents: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      const [papersRes, eventsRes] = await Promise.all([
        supabase.from('papers').select('status', { count: 'exact' }),
        supabase.from('events').select('status', { count: 'exact' }),
      ]);

      const papers = papersRes.data || [];
      const events = eventsRes.data || [];

      setStats({
        totalPapers: papers.length,
        totalEvents: events.length,
        approvedPapers: papers.filter(p => p.status === 'approved').length,
        approvedEvents: events.filter(e => e.status === 'approved').length,
        pendingPapers: papers.filter(p => p.status === 'pending').length,
        pendingEvents: events.filter(e => e.status === 'pending').length,
      });
    };

    fetchStats();
  }, []);

  const statCards = [
    {
      title: 'Total Papers',
      value: stats.totalPapers,
      description: `${stats.approvedPapers} approved, ${stats.pendingPapers} pending`,
      icon: FileText,
      gradient: 'bg-gradient-primary',
    },
    {
      title: 'Total Events',
      value: stats.totalEvents,
      description: `${stats.approvedEvents} approved, ${stats.pendingEvents} pending`,
      icon: Calendar,
      gradient: 'bg-gradient-secondary',
    },
    {
      title: 'Your Contributions',
      value: stats.totalPapers + stats.totalEvents,
      description: 'Papers and events combined',
      icon: Award,
      gradient: 'bg-gradient-accent',
    },
  ];

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold mb-2">Welcome back, {profile?.full_name}!</h1>
            <p className="text-muted-foreground text-lg">
              {profile?.role === 'admin' ? 'Manage and approve research submissions' : 'Track your research contributions'}
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => navigate('/papers/add')} className="gap-2">
              <PlusCircle className="w-4 h-4" />
              Add Paper
            </Button>
            <Button onClick={() => navigate('/events/add')} variant="secondary" className="gap-2">
              <PlusCircle className="w-4 h-4" />
              Add Event
            </Button>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {statCards.map((card) => (
            <Card key={card.title} className="relative overflow-hidden shadow-md hover:shadow-lg transition-shadow">
              <div className={`absolute top-0 right-0 w-32 h-32 ${card.gradient} opacity-10 rounded-full -mr-16 -mt-16`} />
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
                <div className={`w-10 h-10 ${card.gradient} rounded-lg flex items-center justify-center shadow-md`}>
                  <card.icon className="w-5 h-5 text-white" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold mb-1">{card.value}</div>
                <p className="text-xs text-muted-foreground">{card.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Recent Papers
              </CardTitle>
              <CardDescription>Your latest research publications</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" onClick={() => navigate('/papers')} className="w-full">
                View All Papers
              </Button>
            </CardContent>
          </Card>

          <Card className="shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Recent Events
              </CardTitle>
              <CardDescription>Your latest event participations</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" onClick={() => navigate('/events')} className="w-full">
                View All Events
              </Button>
            </CardContent>
          </Card>
        </div>

        {profile?.role === 'admin' && (
          <Card className="shadow-md border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="w-5 h-5 text-primary" />
                Admin Quick Actions
              </CardTitle>
              <CardDescription>Manage submissions and reports</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-3">
              <Button onClick={() => navigate('/admin')} variant="default">
                Pending Approvals ({stats.pendingPapers + stats.pendingEvents})
              </Button>
              <Button onClick={() => navigate('/reports')} variant="secondary">
                Generate Reports
              </Button>
              <Button onClick={() => navigate('/departments')} variant="outline">
                Manage Departments
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}
