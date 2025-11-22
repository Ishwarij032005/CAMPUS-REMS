import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { FileText, Download, Printer } from 'lucide-react';

export default function AnnualReports() {
  const { profile } = useAuth();
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());
  const [reportData, setReportData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const years = Array.from({ length: 10 }, (_, i) => (new Date().getFullYear() - i).toString());

  const generateReport = async () => {
    setLoading(true);
    try {
      const startDate = `${selectedYear}-01-01`;
      const endDate = `${selectedYear}-12-31`;

      const [
        { data: papers, count: papersCount },
        { data: events, count: eventsCount },
        { data: deptPapers }
      ] = await Promise.all([
        supabase
          .from('papers')
          .select('*, departments(name), profiles(full_name)', { count: 'exact' })
          .eq('status', 'approved')
          .gte('publication_date', startDate)
          .lte('publication_date', endDate),
        supabase
          .from('events')
          .select('*, departments(name), profiles(full_name)', { count: 'exact' })
          .eq('status', 'approved')
          .gte('event_date', startDate)
          .lte('event_date', endDate),
        supabase
          .from('papers')
          .select('department_id, departments(name)')
          .eq('status', 'approved')
          .gte('publication_date', startDate)
          .lte('publication_date', endDate)
      ]);

      const deptStats = deptPapers?.reduce((acc: any, paper: any) => {
        const deptName = paper.departments?.name || 'Unknown';
        acc[deptName] = (acc[deptName] || 0) + 1;
        return acc;
      }, {});

      setReportData({
        year: selectedYear,
        papersCount,
        eventsCount,
        papers,
        events,
        deptStats
      });

      toast({
        title: 'Report Generated',
        description: `Annual report for ${selectedYear} has been generated.`
      });
    } catch (error) {
      console.error('Error generating report:', error);
      toast({
        title: 'Error',
        description: 'Failed to generate report',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (profile?.role !== 'admin') {
    return (
      <Layout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">You don't have permission to access this page</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between print:hidden">
          <div>
            <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
              <FileText className="w-8 h-8 text-secondary" />
              Annual Reports
            </h1>
            <p className="text-muted-foreground text-lg">
              Generate comprehensive annual reports
            </p>
          </div>
          <div className="flex gap-3">
            <Select value={selectedYear} onValueChange={setSelectedYear}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Select year" />
              </SelectTrigger>
              <SelectContent>
                {years.map(year => (
                  <SelectItem key={year} value={year}>{year}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={generateReport} disabled={loading} className="bg-gradient-primary">
              Generate Report
            </Button>
          </div>
        </div>

        {reportData && (
          <>
            <div className="flex gap-2 print:hidden">
              <Button onClick={handlePrint} variant="outline">
                <Printer className="w-4 h-4 mr-2" />
                Print
              </Button>
            </div>

            <div className="print:p-8">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold">Annual Report {reportData.year}</h2>
                <p className="text-muted-foreground">Research & Events Summary</p>
              </div>

              <div className="grid gap-6 md:grid-cols-2 mb-8">
                <Card>
                  <CardHeader>
                    <CardTitle>Total Papers</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-4xl font-bold">{reportData.papersCount}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>Total Events</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-4xl font-bold">{reportData.eventsCount}</p>
                  </CardContent>
                </Card>
              </div>

              <Card className="mb-8">
                <CardHeader>
                  <CardTitle>Papers by Department</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {Object.entries(reportData.deptStats || {}).map(([dept, count]: [string, any]) => (
                      <div key={dept} className="flex justify-between items-center">
                        <span>{dept}</span>
                        <span className="font-semibold">{count}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="mb-8">
                <CardHeader>
                  <CardTitle>Research Papers</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {reportData.papers?.map((paper: any) => (
                      <div key={paper.id} className="border-b pb-3">
                        <h4 className="font-semibold">{paper.title}</h4>
                        <p className="text-sm text-muted-foreground">
                          {paper.profiles?.full_name} • {paper.departments?.name} • 
                          {new Date(paper.publication_date).toLocaleDateString()}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Events</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {reportData.events?.map((event: any) => (
                      <div key={event.id} className="border-b pb-3">
                        <h4 className="font-semibold">{event.title}</h4>
                        <p className="text-sm text-muted-foreground">
                          {event.profiles?.full_name} • {event.departments?.name} • 
                          {new Date(event.event_date).toLocaleDateString()}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}