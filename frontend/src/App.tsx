import { Suspense, lazy } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { Vote, BarChart3, UserCircle, LayoutDashboard, Loader2 } from 'lucide-react';
import { cn } from './utils';

// Lazy load pages
const Candidates = lazy(() => import('./pages/Candidates'));
const Results = lazy(() => import('./pages/Results'));
const Admin = lazy(() => import('./pages/Admin'));
const Stats = lazy(() => import('./pages/Stats'));
const CandidateDetail = lazy(() => import('./pages/CandidateDetail'));

// Loading fallback component
function PageLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="w-10 h-10 animate-spin text-blue-600 mx-auto mb-4" />
        <p className="text-gray-600">Loading...</p>
      </div>
    </div>
  );
}

const navItems = [
  { path: '/', label: 'Candidates', icon: UserCircle },
  { path: '/results', label: 'Live Results', icon: BarChart3 },
  { path: '/stats', label: 'Statistics', icon: Vote },
];

function Header() {
  const location = useLocation();

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-nepal-red to-nepal-blue flex items-center justify-center">
              <Vote className="w-5 h-5 text-white" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-lg font-bold text-gray-900 leading-tight">
                Nepal Election 2082
              </h1>
              <p className="text-xs text-gray-500">प्रतिनिधि सभा निर्वाचन</p>
            </div>
          </Link>

          {/* Navigation */}
          <nav className="flex items-center space-x-1 sm:space-x-4">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    'flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-nepal-blue text-white'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  )}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden md:inline">{item.label}</span>
                </Link>
              );
            })}
            
            <Link
              to="/admin"
              className="ml-2 px-3 py-2 rounded-md text-sm font-medium bg-nepal-red text-white hover:bg-red-700 transition-colors"
            >
              Admin
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="bg-gray-50 border-t border-gray-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
          <p className="text-sm text-gray-600">
            © 2082 Nepal Election Commission. Data from election.gov.np
          </p>
          <div className="flex items-center space-x-4 text-sm text-gray-500">
            <span>General Election 2082</span>
            <span>•</span>
            <span>House of Representatives</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

function App() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      <main className="flex-1">
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Candidates />} />
            <Route path="/candidates/:id" element={<CandidateDetail />} />
            <Route path="/results" element={<Results />} />

            <Route path="/stats" element={<Stats />} />
            <Route path="/admin" element={<Admin />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

export default App;