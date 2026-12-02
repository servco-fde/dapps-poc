import { useRef, useState } from 'react';
import { createBrowserRouter, Link, Navigate, NavLink, Outlet, RouterProvider } from 'react-router';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Badge,
  Button,
  Label,
  ResourceStatusIndicator,
  ResourceStatusProvider,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@databricks/appkit-ui/react';
import { DatabaseZap, Menu } from 'lucide-react';
import { DocumentationLayout } from './components/DocumentationLayout';
import { DOCUMENTATION_ROUTES } from './content/documentation';
import {
  activeMetricViewStorageKey,
  isMetricViewKey,
  metricViews,
  type MetricViewKey,
  type ProposalDraftStatus,
} from './lib/metric-views';
import { AppGuidePage } from './pages/AppGuidePage';
import { FdeReferenceGuidePage } from './pages/FdeReferenceGuidePage';
import { MetricCatalogPage } from './pages/MetricCatalogPage';
import { MicrosoftProfilePage } from './pages/MicrosoftProfilePage';
import { ProposalBuilderPage } from './pages/ProposalBuilderPage';
import { ProposalDetailPage } from './pages/ProposalDetailPage';
import { ProposalListPage } from './pages/ProposalListPage';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `servco-nav-link ${isActive ? 'servco-nav-link-active' : ''}`;

const mobileNavLinkClass = ({ isActive }: { isActive: boolean }) =>
  `servco-nav-link block ${isActive ? 'servco-nav-link-active' : ''}`;

type NavLinkClassFn = (props: { isActive: boolean }) => string;

function NavLinks({
  className,
  linkClass,
  onClick,
}: {
  className?: string;
  linkClass: NavLinkClassFn;
  onClick?: () => void;
}) {
  return (
    <nav className={className} aria-label="Primary navigation">
      <NavLink to="/" end className={linkClass} onClick={onClick}>
        Metric catalog
      </NavLink>
      <NavLink to="/proposals" end className={linkClass} onClick={onClick}>
        Proposals
      </NavLink>
      <NavLink to="/proposals/new" className={linkClass} onClick={onClick}>
        New proposal
      </NavLink>
      <NavLink to="/profile" className={linkClass} onClick={onClick}>
        My Microsoft profile
      </NavLink>
      <NavLink to={DOCUMENTATION_ROUTES.root} className={linkClass} onClick={onClick}>
        Documentation
      </NavLink>
    </nav>
  );
}

function readActiveMetricView(): MetricViewKey {
  try {
    const saved = sessionStorage.getItem(activeMetricViewStorageKey);
    if (isMetricViewKey(saved)) return saved;
  } catch {
    // Tab storage may be disabled. The active view can still live in the layout.
  }
  return 'auto_retail';
}

function Layout() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [metricKey, setMetricKey] = useState(readActiveMetricView);
  const [draftStatus, setDraftStatus] = useState<ProposalDraftStatus>('pristine');
  const [pendingView, setPendingView] = useState<MetricViewKey | null>(null);
  const selectorRef = useRef<HTMLButtonElement>(null);

  function applyView(view: MetricViewKey) {
    setMetricKey(view);
    try {
      sessionStorage.setItem(activeMetricViewStorageKey, view);
    } catch {
      // Keep the selection in memory when tab storage is disabled.
    }
  }

  function selectView(value: string) {
    if (!isMetricViewKey(value) || value === metricKey || draftStatus === 'submitting') return;
    if (draftStatus === 'editing') {
      setPendingView(value);
    } else {
      applyView(value);
    }
  }

  return (
    <div className="flex min-h-screen min-w-0 flex-col bg-background">
      <header className="servco-app-header sticky top-0 z-20 flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2 border-b bg-white/95 px-4 pb-3 pt-4 backdrop-blur md:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <span className="servco-brand-icon shrink-0" aria-hidden="true">
            <DatabaseZap className="h-5 w-5" />
          </span>
          <div className="min-w-0 leading-tight">
            <div className="servco-brand-label">Servco</div>
            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
              <h1 className="truncate text-lg font-bold text-foreground">Metric View Hub</h1>
              <Badge asChild variant="secondary" className="shrink-0">
                <Link to={DOCUMENTATION_ROUTES.fde}>Reference implementation</Link>
              </Badge>
            </div>
          </div>
        </div>
        <div className="ml-auto lg:hidden">
          <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
            <Button variant="ghost" size="icon" onClick={() => setMobileNavOpen(true)}>
              <Menu className="h-5 w-5" />
              <span className="sr-only">Open navigation</span>
            </Button>
            <SheetContent side="left">
              <SheetHeader>
                <SheetTitle>Metric View Hub</SheetTitle>
                <Badge asChild variant="secondary" className="w-fit">
                  <Link to={DOCUMENTATION_ROUTES.fde} onClick={() => setMobileNavOpen(false)}>
                    Reference implementation
                  </Link>
                </Badge>
              </SheetHeader>
              <NavLinks
                className="mt-6 flex flex-col gap-1"
                linkClass={mobileNavLinkClass}
                onClick={() => setMobileNavOpen(false)}
              />
            </SheetContent>
          </Sheet>
        </div>
        <div className="flex w-full min-w-0 flex-wrap items-center gap-x-2 gap-y-1 sm:w-auto lg:ml-auto">
          <Label htmlFor="metric-view-selector" className="whitespace-nowrap">
            Metric view
          </Label>
          <Select value={metricKey} onValueChange={selectView} disabled={draftStatus === 'submitting'}>
            <SelectTrigger ref={selectorRef} id="metric-view-selector" className="w-full min-w-0 sm:w-64">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(metricViews).map(([key, view]) => (
                <SelectItem key={key} value={key}>
                  {view.label}
                  {key === 'sample_orders' ? ' · Not Servco data' : ''}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <NavLinks className="hidden w-full flex-wrap gap-1 lg:flex 2xl:w-auto" linkClass={navLinkClass} />
      </header>
      <main className="servco-main flex-1">
        <Outlet context={{ metricKey, setDraftStatus }} />
      </main>
      <AlertDialog
        open={pendingView !== null}
        onOpenChange={(open) => {
          if (!open) setPendingView(null);
        }}
      >
        <AlertDialogContent
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            selectorRef.current?.focus();
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>Discard this draft and switch views?</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingView &&
                `Switching to ${metricViews[pendingView].label} starts a new proposal and discards your unsaved edits.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep editing</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (pendingView) applyView(pendingView);
              }}
            >
              Discard and switch
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <MetricCatalogPage /> },
      { path: '/proposals', element: <ProposalListPage /> },
      { path: '/proposals/new', element: <ProposalBuilderPage /> },
      { path: '/proposals/:proposalId', element: <ProposalDetailPage /> },
      { path: '/profile', element: <MicrosoftProfilePage /> },
      {
        path: DOCUMENTATION_ROUTES.root,
        element: <DocumentationLayout />,
        children: [
          { index: true, element: <Navigate to={DOCUMENTATION_ROUTES.app} replace /> },
          { path: 'app', element: <AppGuidePage /> },
          { path: 'fde', element: <FdeReferenceGuidePage /> },
        ],
      },
    ],
  },
]);

export default function App() {
  return (
    <ResourceStatusProvider>
      <ResourceStatusIndicator />
      <RouterProvider router={router} />
    </ResourceStatusProvider>
  );
}
