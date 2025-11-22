import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import { Loader2, Upload, FileText } from 'lucide-react';

export default function AddPaper() {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [departments, setDepartments] = useState<any[]>([]);
  
  const [formData, setFormData] = useState({
    title: '',
    abstract: '',
    authors: '',
    department_id: '',
    guide_faculty: '',
    publication_name: '',
    publication_type: 'Conference',
    publication_date: '',
    doi_link: '',
  });

  useEffect(() => {
    const fetchDepartments = async () => {
      const { data } = await supabase.from('departments').select('*').order('name');
      setDepartments(data || []);
      if (data && data.length > 0 && profile?.department_id) {
        setFormData(prev => ({ ...prev, department_id: profile.department_id }));
      }
    };
    fetchDepartments();
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const authorsArray = formData.authors.split(',').map(a => a.trim()).filter(Boolean);
      
      const { error } = await supabase.from('papers').insert([{
        ...formData,
        authors: authorsArray,
        user_id: user!.id,
      }]);

      if (error) throw error;

      toast({
        title: "Success!",
        description: "Paper submitted successfully. Awaiting approval.",
      });
      navigate('/papers');
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
            <FileText className="w-8 h-8 text-primary" />
            Add Research Paper
          </h1>
          <p className="text-muted-foreground text-lg">Submit your research publication for review</p>
        </div>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Paper Details</CardTitle>
            <CardDescription>Fill in all the details about your research paper</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">Paper Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  placeholder="Enter paper title"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="abstract">Abstract *</Label>
                <Textarea
                  id="abstract"
                  value={formData.abstract}
                  onChange={(e) => setFormData({ ...formData, abstract: e.target.value })}
                  required
                  rows={6}
                  placeholder="Provide a brief abstract of your research"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="authors">Authors * (comma-separated)</Label>
                <Input
                  id="authors"
                  value={formData.authors}
                  onChange={(e) => setFormData({ ...formData, authors: e.target.value })}
                  required
                  placeholder="John Doe, Jane Smith, ..."
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="department">Department *</Label>
                  <Select
                    value={formData.department_id}
                    onValueChange={(value) => setFormData({ ...formData, department_id: value })}
                    required
                  >
                    <SelectTrigger id="department">
                      <SelectValue placeholder="Select department" />
                    </SelectTrigger>
                    <SelectContent>
                      {departments.map((dept) => (
                        <SelectItem key={dept.id} value={dept.id}>
                          {dept.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="guide">Guide/Faculty</Label>
                  <Input
                    id="guide"
                    value={formData.guide_faculty}
                    onChange={(e) => setFormData({ ...formData, guide_faculty: e.target.value })}
                    placeholder="Dr. Faculty Name"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="publication_name">Conference/Journal Name *</Label>
                  <Input
                    id="publication_name"
                    value={formData.publication_name}
                    onChange={(e) => setFormData({ ...formData, publication_name: e.target.value })}
                    required
                    placeholder="IEEE, ACM, etc."
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="publication_type">Publication Type *</Label>
                  <Select
                    value={formData.publication_type}
                    onValueChange={(value) => setFormData({ ...formData, publication_type: value })}
                  >
                    <SelectTrigger id="publication_type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Conference">Conference</SelectItem>
                      <SelectItem value="Journal">Journal</SelectItem>
                      <SelectItem value="Workshop">Workshop</SelectItem>
                      <SelectItem value="Symposium">Symposium</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="date">Publication Date *</Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.publication_date}
                    onChange={(e) => setFormData({ ...formData, publication_date: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="doi">DOI/External Link</Label>
                  <Input
                    id="doi"
                    type="url"
                    value={formData.doi_link}
                    onChange={(e) => setFormData({ ...formData, doi_link: e.target.value })}
                    placeholder="https://doi.org/..."
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button type="submit" disabled={isLoading} className="flex-1">
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Submit Paper
                </Button>
                <Button type="button" variant="outline" onClick={() => navigate('/papers')}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
