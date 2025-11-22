import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const COLORS = ['hsl(var(--primary))', 'hsl(var(--secondary))', 'hsl(var(--accent))', 'hsl(var(--muted))', 'hsl(var(--destructive))'];

export default function DashboardCharts() {
  const [deptData, setDeptData] = useState<any[]>([]);
  const [yearData, setYearData] = useState<any[]>([]);

  useEffect(() => {
    fetchChartData();
  }, []);

  const fetchChartData = async () => {
    // Fetch papers by department
    const { data: papers } = await supabase
      .from('papers')
      .select('department_id, departments(name)')
      .eq('status', 'approved');

    const deptCount = papers?.reduce((acc: any, paper: any) => {
      const deptName = paper.departments?.name || 'Unknown';
      acc[deptName] = (acc[deptName] || 0) + 1;
      return acc;
    }, {});

    const deptChartData = Object.entries(deptCount || {}).map(([name, count]) => ({
      name,
      papers: count
    }));
    setDeptData(deptChartData);

    // Fetch events by year
    const { data: events } = await supabase
      .from('events')
      .select('event_date')
      .eq('status', 'approved');

    const yearCount = events?.reduce((acc: any, event: any) => {
      const year = new Date(event.event_date).getFullYear();
      acc[year] = (acc[year] || 0) + 1;
      return acc;
    }, {});

    const yearChartData = Object.entries(yearCount || {})
      .sort(([a], [b]) => Number(a) - Number(b))
      .map(([year, count]) => ({
        year,
        events: count
      }));
    setYearData(yearChartData);
  };

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Papers by Department</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={deptData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="papers" fill="hsl(var(--primary))" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Events by Year</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={yearData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={(entry: any) => `${entry.year}: ${entry.events}`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="events"
              >
                {yearData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}