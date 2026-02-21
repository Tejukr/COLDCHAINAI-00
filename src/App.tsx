import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import WarehouseAuth from "./pages/WarehouseAuth";
import VehicleAuth from "./pages/VehicleAuth";
import Explore from "./pages/Explore";
import Vehicles from "./pages/Vehicles";
import Dashboard from "./pages/Dashboard";
import WarehouseDashboard from "./pages/WarehouseDashboard";
import VehicleDashboard from "./pages/VehicleDashboard";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/warehouse-auth" element={<WarehouseAuth />} />
            <Route path="/vehicle-auth" element={<VehicleAuth />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/vehicles" element={<Vehicles />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/warehouse-dashboard" element={<WarehouseDashboard />} />
            <Route path="/vehicle-dashboard" element={<VehicleDashboard />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
