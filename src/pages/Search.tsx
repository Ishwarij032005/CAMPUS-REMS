import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import Layout from '@/components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Search, Filter, FileText, Calendar, ExternalLink } from 'lucide-react';

export default function SearchPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'papers' | 'events'>('all');
  const [results, setResults] = useState<{ papers: any[]; events: any[] }>({ papers: [], events: [] });
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!searchTerm.trim()) return;

    setLoading(true);

    try {
      const shouldSearchPapers = filterType === 'all' || filterType === 'papers';
      const shouldSearchEvents = filterType === 'all' || filterType === 'events';

      const papersPromise = shouldSearchPapers
        ? supabase
            .from('papers')
            .select('*, profiles!papers_user_id_fkey(full_name), departments(name)')
            .eq('status', 'approved')
            .or(`title.ilike.%${searchTerm}%,abstract.ilike.%${searchTerm}%,publication_name.ilike.%${searchTerm}%`)
        : Promise.resolve({ data: [] });

      const eventsPromise = shouldSearchEvents
        ? supabase
            .from('events')
            .select('*, profiles!events_user_id_fkey(full_name), departments(name)')
            .eq('status', 'approved')
            .or(`title.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%,event_name.ilike.%${searchTerm}%`)
        : Promise.resolve({ data: [] });

      const [papersRes, eventsRes] = await Promise.all([papersPromise, eventsPromise]);

      setResults({
        papers: papersRes.data || [],
        events: eventsRes.data || [],
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
            <Search className="w-8 h-8 text-primary" />
            Search
          </h1>
          <p className="text-muted-foreground text-lg">Search across papers and events</p>
        </div>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="w-5 h-5" />
              Search Filters
            </CardTitle>
            <CardDescription>Enter keywords to search through approved papers and events</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-3 gap-4">
              <div className="md:col-span-2 space-y-2">
                <Label htmlFor="search">Search Term</Label>
                <Input
                  id="search"
                  placeholder="Enter title, author, conference name, etc."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Filter Type</Label>
                <Select value={filterType} onValueChange={(value: any) => setFilterType(value)}>
                  <SelectTrigger id="type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="papers">Papers Only</SelectItem>
                    <SelectItem value="events">Events Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button onClick={handleSearch} disabled={loading} className="w-full gap-2">
              <Search className="w-4 h-4" />
              {loading ? 'Searching...' : 'Search'}
            </Button>
          </CardContent>
        </Card>

        {results.papers.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <FileText className="w-6 h-6 text-primary" />
              Papers ({results.papers.length})
            </h2>
            {results.papers.map((paper) => (
              <Card key={paper.id} className="shadow-md">
                <CardHeader>
                  <CardTitle className="text-xl">{paper.title}</CardTitle>
                  <CardDescription>{paper.abstract.substring(0, 200)}...</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline">{paper.profiles?.full_name}</Badge>
                    <Badge variant="outline">{paper.departments?.name}</Badge>
                    <Badge variant="outline">{paper.publication_type}</Badge>
                    <Badge>{paper.publication_name}</Badge>
                  </div>
                  {paper.doi_link && (
                    <Button variant="outline" size="sm" asChild className="gap-2">
                      <a href={paper.doi_link} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="w-4 h-4" />
                        View Publication
                      </a>
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {results.events.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <Calendar className="w-6 h-6 text-secondary" />
              Events ({results.events.length})
            </h2>
            {results.events.map((event) => (
              <Card key={event.id} className="shadow-md">
                <CardHeader>
                  <CardTitle className="text-xl">{event.title}</CardTitle>
                  <CardDescription>{event.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline">{event.profiles?.full_name}</Badge>
                    <Badge variant="outline">{event.departments?.name}</Badge>
                    <Badge variant="outline">{event.event_type}</Badge>
                    <Badge>{event.event_name}</Badge>
                    {event.achievement && (
                      <Badge className="bg-accent">{event.achievement}</Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {!loading && results.papers.length === 0 && results.events.length === 0 && searchTerm && (
          <Card>
            <CardContent className="text-center py-12">
              <p className="text-muted-foreground">No results found for "{searchTerm}"</p>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}
