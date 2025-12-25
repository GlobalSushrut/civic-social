import React, { useState, useEffect } from 'react';
import { Card, Button, Badge } from '@/components/ui';
import { LineChart, BarChart, PieChart } from '@/components/charts';
import styles from './ReportViewer.module.css';

interface ReportViewerProps {
  reportId: string;
  onExport: () => void;
  onSchedule: () => void;
}

export const ReportViewer: React.FC<ReportViewerProps> = ({
  reportId,
  onExport,
  onSchedule,
}) => {
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReport();
  }, [reportId]);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/enterprise/analytics/reports/${reportId}`);
      const data = await response.json();
      if (data.success) setReport(data.report);
    } catch (error) {
      console.error('Failed to fetch report:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className={styles.loading}>Loading report...</div>;
  if (!report) return <div className={styles.error}>Report not found</div>;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>{report.name}</h1>
          <p className={styles.description}>{report.description}</p>
          <div className={styles.meta}>
            <Badge variant="info">Generated {new Date(report.generatedAt).toLocaleDateString()}</Badge>
          </div>
        </div>
        <div className={styles.actions}>
          <Button variant="secondary" onClick={onExport}>Export</Button>
          <Button variant="secondary" onClick={onSchedule}>Schedule</Button>
        </div>
      </div>

      <div className={styles.sections}>
        {report.sections?.map((section: any, index: number) => (
          <Card key={index} className={styles.section}>
            <h2 className={styles.sectionTitle}>{section.title}</h2>
            {section.type === 'chart' && section.chartType === 'line' && (
              <LineChart data={section.data} height={300} />
            )}
            {section.type === 'chart' && section.chartType === 'bar' && (
              <BarChart data={section.data} height={300} />
            )}
            {section.type === 'table' && (
              <div className={styles.table}>
                <table>
                  <thead>
                    <tr>
                      {section.columns.map((col: string) => (
                        <th key={col}>{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {section.rows.map((row: any, i: number) => (
                      <tr key={i}>
                        {section.columns.map((col: string) => (
                          <td key={col}>{row[col]}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
};
