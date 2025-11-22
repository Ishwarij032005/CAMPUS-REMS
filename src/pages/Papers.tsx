import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import Layout from '@/components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { FileText, ExternalLink, Calendar, User, Award } from 'lucide-react';

export default function Papers() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [papers, setPapers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPapers = async () => {
      let query = supabase
        .from('papers')
        .select('*, profiles!papers_user_id_fkey(full_name), departments(name)')
        .order('created_at', { ascending: false });

      if (profile?.role !== 'admin') {
        query = query.eq('user_id', profile?.id);
      }

      const { data } = await query;
      setPapers(data || []);
      setLoading(false);
    };

    fetchPapers();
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
              <FileText className="w-8 h-8 text-primary" />
              Research Papers
            </h1>
            <p className="text-muted-foreground text-lg">
              {profile?.role === 'admin' ? 'All submitted research papers' : 'Your research publications'}
            </p>
          </div>
          <Button onClick={() => navigate('/papers/add')}>Add Paper</Button>
        </div>

        {loading ? (
          <div className="text-center py-12">Loading papers...</div>
        ) : papers.length === 0 ? (
          <Card className="text-center py-12">
            <CardHeader>
              <CardTitle>No papers yet</CardTitle>
              <CardDescription>Start by adding your first research paper</CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={() => navigate('/papers/add')}>Add Your First Paper</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6">
            {papers.map((paper) => (
              <Card key={paper.id} className="shadow-md hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <CardTitle className="text-xl">{paper.title}</CardTitle>
                        {getStatusBadge(paper.status)}
                      </div>
                      <CardDescription className="text-base mb-3">
                        {paper.abstract.substring(0, 200)}...
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid md:grid-cols-2 gap-3 text-sm">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-muted-foreground" />
                      <span className="font-medium">Authors:</span>
                      <span className="text-muted-foreground">{paper.authors.join(', ')}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-muted-foreground" />
                      <span className="font-medium">Department:</span>
                      <span className="text-muted-foreground">{paper.departments?.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-muted-foreground" />
                      <span className="font-medium">Type:</span>
                      <span className="text-muted-foreground">{paper.publication_type}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <span className="font-medium">Date:</span>
                      <span className="text-muted-foreground">
                        {new Date(paper.publication_date).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 pt-2">
                    <Badge variant="outline">{paper.publication_name}</Badge>
                    {paper.guide_faculty && (
                      <Badge variant="outline">Guide: {paper.guide_faculty}</Badge>
                    )}
                  </div>

                  {paper.doi_link && (
                    <Button variant="outline" size="sm" asChild className="gap-2">
                      <a href={paper.doi_link} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="w-4 h-4" />
                        View Publication
                      </a>
                    </Button>
                  )}

                  {paper.status === 'rejected' && paper.rejection_reason && (
                    <div className="mt-3 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                      <p className="text-sm font-medium text-destructive mb-1">Rejection Reason:</p>
                      <p className="text-sm text-muted-foreground">{paper.rejection_reason}</p>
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
