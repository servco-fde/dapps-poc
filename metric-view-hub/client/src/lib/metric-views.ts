import { useOutletContext } from 'react-router';
import definitions from '../../../config/metric-views/definitions.json';

export const metricViews = {
  auto_retail: { label: 'Auto Retail', source: definitions.metricViews.auto_retail.source },
  sample_orders: { label: 'Sample Orders', source: definitions.metricViews.sample_orders.source },
} as const;

export type MetricViewKey = keyof typeof metricViews;
export type ProposalDraftStatus = 'pristine' | 'editing' | 'submitting';

export const activeMetricViewStorageKey = 'metric-view-hub.active-view';

export function isMetricViewKey(value: string | null): value is MetricViewKey {
  return value !== null && Object.hasOwn(metricViews, value);
}

type MetricViewContext = {
  metricKey: MetricViewKey;
  setDraftStatus: (status: ProposalDraftStatus) => void;
};

export function useActiveMetricView() {
  return useOutletContext<MetricViewContext>();
}
