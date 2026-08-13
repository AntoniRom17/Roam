import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppShell } from './AppShell';
import { loadPreferences } from '../services/preferences';

const TodayPage = lazy(() => import('../features/home/TodayPage').then((module) => ({ default: module.TodayPage })));
const OnboardingPage = lazy(() => import('../features/onboarding/OnboardingPage').then((module) => ({ default: module.OnboardingPage })));
const TripsPage = lazy(() => import('../features/trips/TripsPage').then((module) => ({ default: module.TripsPage })));
const CreateTripPage = lazy(() => import('../features/trips/CreateTripPage').then((module) => ({ default: module.CreateTripPage })));
const TripDashboardPage = lazy(() => import('../features/trips/TripDashboardPage').then((module) => ({ default: module.TripDashboardPage })));
const ItineraryPage = lazy(() => import('../features/itinerary/ItineraryPage').then((module) => ({ default: module.ItineraryPage })));
const TravelPage = lazy(() => import('../features/travel/TravelPage').then((module) => ({ default: module.TravelPage })));
const PlacesPage = lazy(() => import('../features/places/PlacesPage').then((module) => ({ default: module.PlacesPage })));
const PackingPage = lazy(() => import('../features/packing/PackingPage').then((module) => ({ default: module.PackingPage })));
const NotesPage = lazy(() => import('../features/notes/NotesPage').then((module) => ({ default: module.NotesPage })));
const DocumentsPage = lazy(() => import('../features/documents/DocumentsPage').then((module) => ({ default: module.DocumentsPage })));
const MemoriesPage = lazy(() => import('../features/memories/MemoriesPage').then((module) => ({ default: module.MemoriesPage })));
const SearchPage = lazy(() => import('../features/search/SearchPage').then((module) => ({ default: module.SearchPage })));
const MorePage = lazy(() => import('../features/settings/MorePage').then((module) => ({ default: module.MorePage })));
const BackupPage = lazy(() => import('../features/settings/BackupPage').then((module) => ({ default: module.BackupPage })));
const StoragePage = lazy(() => import('../features/settings/StoragePage').then((module) => ({ default: module.StoragePage })));
const InstallPage = lazy(() => import('../features/settings/InfoPages').then((module) => ({ default: module.InstallPage })));
const PrivacyPage = lazy(() => import('../features/settings/InfoPages').then((module) => ({ default: module.PrivacyPage })));
const AboutPage = lazy(() => import('../features/settings/InfoPages').then((module) => ({ default: module.AboutPage })));

function PendingPage() { return <div className="page"><div className="skeleton-card" /></div>; }
function Deferred({ children }: { children: React.ReactNode }) { return <Suspense fallback={<PendingPage />}>{children}</Suspense>; }
function RootRedirect() { return <Navigate to={loadPreferences().onboardingComplete ? '/today' : '/onboarding'} replace />; }

export const router = createBrowserRouter([{ element: <AppShell />, children: [
  { path: '/', element: <RootRedirect /> },
  { path: '/onboarding', element: <Deferred><OnboardingPage /></Deferred> },
  { path: '/today', element: <Deferred><TodayPage /></Deferred> },
  { path: '/trips', element: <Deferred><TripsPage /></Deferred> },
  { path: '/trips/new', element: <Deferred><CreateTripPage /></Deferred> },
  { path: '/trips/:tripId', element: <Deferred><TripDashboardPage /></Deferred> },
  { path: '/trips/:tripId/itinerary', element: <Deferred><ItineraryPage /></Deferred> },
  { path: '/trips/:tripId/transport', element: <Deferred><TravelPage mode="transport" /></Deferred> },
  { path: '/trips/:tripId/stays', element: <Deferred><TravelPage mode="stays" /></Deferred> },
  { path: '/trips/:tripId/reservations', element: <Deferred><TravelPage mode="reservations" /></Deferred> },
  { path: '/trips/:tripId/places', element: <Deferred><PlacesPage /></Deferred> },
  { path: '/trips/:tripId/packing', element: <Deferred><PackingPage /></Deferred> },
  { path: '/trips/:tripId/notes', element: <Deferred><NotesPage /></Deferred> },
  { path: '/trips/:tripId/documents', element: <Deferred><DocumentsPage /></Deferred> },
  { path: '/trips/:tripId/memories', element: <Deferred><MemoriesPage /></Deferred> },
  { path: '/places', element: <Deferred><PlacesPage /></Deferred> },
  { path: '/packing', element: <Deferred><PackingPage /></Deferred> },
  { path: '/search', element: <Deferred><SearchPage /></Deferred> },
  { path: '/more', element: <Deferred><MorePage /></Deferred> },
  { path: '/backup', element: <Deferred><BackupPage /></Deferred> },
  { path: '/storage', element: <Deferred><StoragePage /></Deferred> },
  { path: '/install', element: <Deferred><InstallPage /></Deferred> },
  { path: '/privacy', element: <Deferred><PrivacyPage /></Deferred> },
  { path: '/about', element: <Deferred><AboutPage /></Deferred> },
  { path: '*', element: <Navigate to="/today" replace /> },
]}]);
