'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Navigation } from '@/components/navigation';
import { toast } from 'sonner';
import Papa from 'papaparse';

interface Lead {
  company: string;
  website?: string;
  email?: string;
  phone?: string;
  industry?: string;
  location?: string;
}

interface EnrichedLead extends Lead {
  enrichedData?: any;
  status: 'pending' | 'success' | 'error';
  error?: string;
  scrapedAt?: string;
}

export default function LeadsEnricherPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [enrichedLeads, setEnrichedLeads] = useState<EnrichedLead[]>([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [singleLead, setSingleLead] = useState<Lead>({
    company: '',
    website: '',
  });

  // Handle CSV file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const parsedLeads = results.data as Lead[];
        setLeads(parsedLeads);
        toast.success(`Loaded ${parsedLeads.length} leads from CSV`);
      },
      error: (error) => {
        toast.error(`Failed to parse CSV: ${error.message}`);
      },
    });
  };

  // Enrich single lead
  const enrichSingleLead = async () => {
    if (!singleLead.company || !singleLead.website) {
      toast.error('Please provide company name and website');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/leads/enrich', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lead: singleLead }),
      });

      const data = await response.json();

      if (data.success) {
        setEnrichedLeads([data.lead]);
        toast.success('Lead enriched successfully!');
      } else {
        toast.error(data.error || 'Failed to enrich lead');
      }
    } catch (error) {
      toast.error('Failed to enrich lead');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Enrich batch leads
  const enrichBatchLeads = async () => {
    if (leads.length === 0) {
      toast.error('Please upload a CSV file with leads');
      return;
    }

    setLoading(true);
    setProgress(0);
    setEnrichedLeads([]);

    try {
      const response = await fetch('/api/leads/enrich', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leads, batch: true }),
      });

      const data = await response.json();

      if (data.success) {
        setEnrichedLeads(data.leads);
        setProgress(100);
        toast.success(
          `Enriched ${data.successful} of ${data.total} leads successfully`
        );
      } else {
        toast.error(data.error || 'Failed to enrich leads');
      }
    } catch (error) {
      toast.error('Failed to enrich leads');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Download enriched leads as CSV
  const downloadEnrichedLeads = () => {
    const csv = Papa.unparse(
      enrichedLeads.map((lead) => ({
        company: lead.company,
        website: lead.website,
        email: lead.email,
        phone: lead.phone,
        industry: lead.industry,
        location: lead.location,
        description: lead.enrichedData?.description,
        technologies: lead.enrichedData?.technologies?.join(', '),
        employees: lead.enrichedData?.employees,
        contactEmails: lead.enrichedData?.contactInfo?.emails?.join(', '),
        contactPhones: lead.enrichedData?.contactInfo?.phones?.join(', '),
        linkedin: lead.enrichedData?.socialMedia?.linkedin,
        twitter: lead.enrichedData?.socialMedia?.twitter,
        facebook: lead.enrichedData?.socialMedia?.facebook,
        status: lead.status,
        error: lead.error,
        scrapedAt: lead.scrapedAt,
      }))
    );

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `enriched-leads-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <Navigation />
      <div className="container mx-auto p-8 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Leads Enricher</h1>
          <p className="text-muted-foreground">
            Enrich your leads with company data using Firecrawl MCP web scraping
          </p>
        </div>

      <div className="grid gap-8 md:grid-cols-2">
        {/* Single Lead Enrichment */}
        <div className="border rounded-lg p-6">
          <h2 className="text-2xl font-semibold mb-4">Single Lead</h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">
                Company Name *
              </label>
              <Input
                placeholder="Acme Corp"
                value={singleLead.company}
                onChange={(e) =>
                  setSingleLead({ ...singleLead, company: e.target.value })
                }
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">
                Website *
              </label>
              <Input
                placeholder="acme.com"
                value={singleLead.website}
                onChange={(e) =>
                  setSingleLead({ ...singleLead, website: e.target.value })
                }
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Email</label>
              <Input
                placeholder="contact@acme.com"
                value={singleLead.email}
                onChange={(e) =>
                  setSingleLead({ ...singleLead, email: e.target.value })
                }
              />
            </div>
            <Button
              onClick={enrichSingleLead}
              disabled={loading}
              className="w-full"
            >
              {loading ? 'Enriching...' : 'Enrich Lead'}
            </Button>
          </div>
        </div>

        {/* Batch Lead Enrichment */}
        <div className="border rounded-lg p-6">
          <h2 className="text-2xl font-semibold mb-4">Batch Enrichment</h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">
                Upload CSV File
              </label>
              <Input
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                disabled={loading}
              />
              <p className="text-xs text-muted-foreground mt-2">
                CSV should have columns: company, website, email, phone,
                industry, location
              </p>
            </div>
            {leads.length > 0 && (
              <div className="bg-muted p-3 rounded">
                <p className="text-sm">
                  <strong>{leads.length}</strong> leads loaded
                </p>
              </div>
            )}
            {loading && progress > 0 && (
              <div>
                <Progress value={progress} className="h-2" />
                <p className="text-xs text-muted-foreground mt-2">
                  Enriching leads... {progress}%
                </p>
              </div>
            )}
            <Button
              onClick={enrichBatchLeads}
              disabled={loading || leads.length === 0}
              className="w-full"
            >
              {loading ? 'Enriching...' : 'Enrich All Leads'}
            </Button>
          </div>
        </div>
      </div>

      {/* Results */}
      {enrichedLeads.length > 0 && (
        <>
          <Separator className="my-8" />
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-semibold">Enriched Leads</h2>
              <Button onClick={downloadEnrichedLeads} variant="outline">
                Download CSV
              </Button>
            </div>
            <div className="grid gap-4">
              {enrichedLeads.map((lead, index) => (
                <div
                  key={index}
                  className={`border rounded-lg p-4 ${
                    lead.status === 'error'
                      ? 'border-destructive'
                      : 'border-green-500'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-semibold">{lead.company}</h3>
                    <span
                      className={`text-xs px-2 py-1 rounded ${
                        lead.status === 'success'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {lead.status}
                    </span>
                  </div>
                  {lead.status === 'error' && (
                    <p className="text-sm text-destructive mb-2">
                      Error: {lead.error}
                    </p>
                  )}
                  {lead.status === 'success' && lead.enrichedData && (
                    <div className="space-y-2 text-sm">
                      <p>
                        <strong>Website:</strong> {lead.website}
                      </p>
                      {lead.enrichedData.description && (
                        <p>
                          <strong>Description:</strong>{' '}
                          {lead.enrichedData.description}
                        </p>
                      )}
                      {lead.industry && (
                        <p>
                          <strong>Industry:</strong> {lead.industry}
                        </p>
                      )}
                      {lead.location && (
                        <p>
                          <strong>Location:</strong> {lead.location}
                        </p>
                      )}
                      {lead.enrichedData.employees && (
                        <p>
                          <strong>Employees:</strong>{' '}
                          {lead.enrichedData.employees}
                        </p>
                      )}
                      {lead.enrichedData.technologies?.length > 0 && (
                        <p>
                          <strong>Technologies:</strong>{' '}
                          {lead.enrichedData.technologies.join(', ')}
                        </p>
                      )}
                      {lead.enrichedData.contactInfo?.emails?.length > 0 && (
                        <p>
                          <strong>Contact Emails:</strong>{' '}
                          {lead.enrichedData.contactInfo.emails.join(', ')}
                        </p>
                      )}
                      {lead.enrichedData.contactInfo?.phones?.length > 0 && (
                        <p>
                          <strong>Contact Phones:</strong>{' '}
                          {lead.enrichedData.contactInfo.phones.join(', ')}
                        </p>
                      )}
                      {lead.enrichedData.socialMedia && (
                        <div className="flex gap-4 mt-2">
                          {lead.enrichedData.socialMedia.linkedin && (
                            <a
                              href={lead.enrichedData.socialMedia.linkedin}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:underline"
                            >
                              LinkedIn
                            </a>
                          )}
                          {lead.enrichedData.socialMedia.twitter && (
                            <a
                              href={lead.enrichedData.socialMedia.twitter}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:underline"
                            >
                              Twitter
                            </a>
                          )}
                          {lead.enrichedData.socialMedia.facebook && (
                            <a
                              href={lead.enrichedData.socialMedia.facebook}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:underline"
                            >
                              Facebook
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </>
      )}
      </div>
    </>
  );
}
