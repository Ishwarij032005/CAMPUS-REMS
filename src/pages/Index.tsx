import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { GraduationCap, ArrowRight, FileText, Calendar, Award, TrendingUp } from 'lucide-react';

const Index = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user) {
      navigate('/dashboard');
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      <nav className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2 font-semibold text-lg">
              <div className="w-10 h-10 bg-gradient-primary rounded-xl flex items-center justify-center shadow-lg">
                <GraduationCap className="w-6 h-6 text-primary-foreground" />
              </div>
              <span>Research Portal</span>
            </div>
            <Button onClick={() => navigate('/auth')}>Get Started</Button>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-primary rounded-2xl mb-4 shadow-xl">
            <GraduationCap className="w-10 h-10 text-primary-foreground" />
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold leading-tight">
            College Research &<br />
            <span className="text-primary">Events Management</span>
          </h1>
          
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            A comprehensive platform to capture, manage, and showcase all research papers and event participations 
            by students, faculty, and alumni.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Button size="lg" onClick={() => navigate('/auth')} className="gap-2 text-lg px-8">
              Get Started
              <ArrowRight className="w-5 h-5" />
            </Button>
            <Button size="lg" variant="outline" onClick={() => navigate('/auth')} className="text-lg px-8">
              Sign In
            </Button>
          </div>

          <div className="grid md:grid-cols-3 gap-6 pt-16">
            <div className="p-6 rounded-2xl bg-card shadow-md hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-gradient-primary rounded-xl flex items-center justify-center mb-4 mx-auto">
                <FileText className="w-6 h-6 text-primary-foreground" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Research Papers</h3>
              <p className="text-muted-foreground text-sm">
                Submit and track research publications from conferences, journals, and workshops
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-card shadow-md hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-gradient-secondary rounded-xl flex items-center justify-center mb-4 mx-auto">
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Events & Competitions</h3>
              <p className="text-muted-foreground text-sm">
                Record participation in hackathons, competitions, seminars, and other academic events
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-card shadow-md hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-gradient-accent rounded-xl flex items-center justify-center mb-4 mx-auto">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold mb-2">MIS Dashboards</h3>
              <p className="text-muted-foreground text-sm">
                Generate comprehensive reports with department-wise statistics and annual summaries
              </p>
            </div>
          </div>

          <div className="pt-12 flex flex-wrap gap-3 justify-center">
            <div className="px-4 py-2 rounded-full bg-primary/10 text-sm font-medium">IEEE Publications</div>
            <div className="px-4 py-2 rounded-full bg-secondary/10 text-sm font-medium">IISc Events</div>
            <div className="px-4 py-2 rounded-full bg-accent/10 text-sm font-medium">Hackathons</div>
            <div className="px-4 py-2 rounded-full bg-primary/10 text-sm font-medium">Workshops</div>
            <div className="px-4 py-2 rounded-full bg-secondary/10 text-sm font-medium">Conferences</div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
