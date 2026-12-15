import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { AuthBootstrapGate } from "@/components/auth/AuthBootstrapGate";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { ErrorBoundary } from "@/components/common/ErrorBoundary";
import React, { Suspense, lazy } from "react";
import { Loader2 } from "lucide-react";

// Eager-loaded core routes
import Index from "./pages/Index";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import AuthResolver from "./pages/AuthResolver";
import NotFound from "./pages/NotFound";

// Lazy-loaded routes
const PendingApproval = lazy(() => import("./pages/PendingApproval"));
const BlockedAccount = lazy(() => import("./pages/BlockedAccount"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Profile = lazy(() => import("./pages/Profile"));
const Browse = lazy(() => import("./pages/Browse"));
const Messages = lazy(() => import("./pages/Messages"));
const Notifications = lazy(() => import("./pages/Notifications"));
const Settings = lazy(() => import("./pages/Settings"));
const About = lazy(() => import("./pages/About"));
const Help = lazy(() => import("./pages/Help"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminFinance = lazy(() => import("./pages/admin/AdminFinance"));
const AdminShops = lazy(() => import("./pages/admin/AdminShops"));
const CreateOffer = lazy(() => import("./pages/supplier/CreateOffer"));
const CreateRequest = lazy(() => import("./pages/buyer/CreateRequest"));
const ProductDetail = lazy(() => import("./pages/ProductDetail"));
const TransactionHistory = lazy(() => import("./pages/TransactionHistory"));
const PaymentTerms = lazy(() => import("./pages/PaymentTerms"));
const RefundPolicy = lazy(() => import("./pages/RefundPolicy"));
const DisputePolicy = lazy(() => import("./pages/DisputePolicy"));
const SellerTerms = lazy(() => import("./pages/SellerTerms"));
const MyShop = lazy(() => import("./pages/supplier/MyShop"));
const ShopPublic = lazy(() => import("./pages/ShopPublic"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
  },
});

const PageLoader = () => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-4">
    <div className="w-16 h-16 rounded-2xl hero-gradient flex items-center justify-center shadow-gold">
      <span className="text-2xl font-bold text-white">T</span>
    </div>
    <Loader2 className="h-6 w-6 animate-spin text-accent" />
  </div>
);

const routerBasename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter basename={routerBasename}>
          <AuthProvider>
            <ThemeProvider>
              <AuthBootstrapGate>
                <Suspense fallback={<PageLoader />}>
                  <ErrorBoundary>
                    <Routes>
                      {/* Public routes */}
                      <Route path="/" element={<Index />} />
                      <Route path="/login" element={<Login />} />
                      <Route path="/register" element={<Register />} />
                      <Route path="/about" element={<About />} />
                      <Route path="/help" element={<Help />} />
                      <Route path="/products/:id" element={<ProductDetail />} />
                      <Route path="/shops/:slug" element={<ShopPublic />} />
                      <Route path="/payment-terms" element={<PaymentTerms />} />
                      <Route path="/refund-policy" element={<RefundPolicy />} />
                      <Route path="/dispute-policy" element={<DisputePolicy />} />
                      <Route path="/seller-terms" element={<SellerTerms />} />

                      {/* Auth resolver */}
                      <Route path="/auth-resolver" element={<AuthResolver />} />

                      {/* Status pages */}
                      <Route path="/pending" element={<PendingApproval />} />
                      <Route path="/blocked" element={<BlockedAccount />} />

                      {/* Protected routes */}
                      <Route path="/dashboard" element={<ProtectedRoute allowPending><Dashboard /></ProtectedRoute>} />
                      <Route path="/profile" element={<ProtectedRoute allowPending><Profile /></ProtectedRoute>} />
                      <Route path="/browse" element={<Browse />} />
                      <Route path="/messages" element={<ProtectedRoute><Messages /></ProtectedRoute>} />
                      <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
                      <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
                      <Route path="/transactions" element={<ProtectedRoute><TransactionHistory /></ProtectedRoute>} />
                      <Route path="/my-shop" element={<ProtectedRoute allowedRoles={['supplier']} requireVerified><MyShop /></ProtectedRoute>} />
                      <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
                      <Route path="/admin/finance" element={<ProtectedRoute allowedRoles={['admin']}><AdminFinance /></ProtectedRoute>} />
                      <Route path="/admin/shops" element={<ProtectedRoute allowedRoles={['admin']}><AdminShops /></ProtectedRoute>} />
                      <Route path="/offers/new" element={<ProtectedRoute allowedRoles={['supplier']} requireVerified><CreateOffer /></ProtectedRoute>} />
                      <Route path="/requests/new" element={<ProtectedRoute allowedRoles={['buyer']}><CreateRequest /></ProtectedRoute>} />
                      <Route path="*" element={<NotFound />} />
                    </Routes>
                  </ErrorBoundary>
                </Suspense>
              </AuthBootstrapGate>
            </ThemeProvider>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
