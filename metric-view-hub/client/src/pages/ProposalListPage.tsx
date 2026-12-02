import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
} from '@databricks/appkit-ui/react';
import { ArrowRight, BookOpen, Plus } from 'lucide-react';
import { DOCUMENTATION_ROUTES, DOCUMENTATION_SECTION_IDS } from '../content/documentation';
import { StatusBadge } from '../components/StatusBadge';
import { apiRequest } from '../lib/api';
import { metricViews, useActiveMetricView } from '../lib/metric-views';
import type { ProposalSummary } from '../lib/types';

export function ProposalListPage() {
  const { metricKey } = useActiveMetricView();
  const view = metricViews[metricKey];
  const [showAll, setShowAll] = useState(false);
  const [proposals, setProposals] = useState<ProposalSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<ProposalSummary[]>('/api/proposals')
      .then(setProposals)
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Failed to load proposals'))
      .finally(() => setLoading(false));
  }, []);

  const visibleProposals = showAll
    ? proposals
    : proposals.filter((proposal) => proposal.target_metric_view?.trim().toLowerCase() === view.source.toLowerCase());

  return (
    <div className="servco-page mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="servco-eyebrow">Collaboration workspace</div>
          <h2 className="servco-page-title">Proposals</h2>
          <p className="mt-1 text-muted-foreground">Draft, review, and hand off governed metric-view changes.</p>
          <Button asChild variant="ghost" size="sm" className="-ml-3 mt-2">
            <Link to={`${DOCUMENTATION_ROUTES.app}#${DOCUMENTATION_SECTION_IDS.proposalWorkflow}`}>
              <BookOpen className="mr-2 h-4 w-4" />
              How the proposal workflow works
            </Link>
          </Button>
        </div>
        <Button asChild>
          <Link to="/proposals/new">
            <Plus className="mr-2 h-4 w-4" />
            New proposal
          </Link>
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Label htmlFor="proposal-scope">Show proposals for</Label>
        <Select value={showAll ? 'all' : 'active'} onValueChange={(value) => setShowAll(value === 'all')}>
          <SelectTrigger id="proposal-scope" className="w-full sm:w-52">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="active">{view.label}</SelectItem>
            <SelectItem value="all">All proposals</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {error && (
        <div className="rounded-md border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </div>
      )}
      {loading && (
        <div className="space-y-3">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-28 w-full" />
          ))}
        </div>
      )}
      {!loading && !error && visibleProposals.length === 0 && (
        <Card className="servco-section-card">
          <CardHeader>
            <CardTitle>No proposals yet</CardTitle>
            <CardDescription>
              {showAll
                ? 'Create a structured change request to get started.'
                : `There are no proposals for ${view.label}.`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link to="/proposals/new">Create first proposal</Link>
            </Button>
          </CardContent>
        </Card>
      )}
      <div className="space-y-3">
        {visibleProposals.map((proposal) => (
          <Link key={proposal.id} to={`/proposals/${proposal.id}`} className="block">
            <Card className="servco-list-card">
              <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={proposal.status} />
                    <span className="text-xs text-muted-foreground">Version {proposal.current_version}</span>
                  </div>
                  <h3 className="truncate text-lg font-semibold">{proposal.title}</h3>
                  <p className="truncate text-sm text-muted-foreground">
                    {proposal.target_name} · Owner {proposal.owner_email}
                  </p>
                </div>
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <span>Updated {new Date(proposal.updated_at).toLocaleDateString()}</span>
                  <ArrowRight className="h-4 w-4" />
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
