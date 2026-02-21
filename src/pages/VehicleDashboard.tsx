import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import Navbar from "@/components/Navbar";
import ChatWidget from "@/components/ChatWidget";
import { Truck, Package, Clock, CheckCircle, Loader2, Snowflake, Weight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const vehicleTypeLabel: Record<string, string> = {
  truck: "🚛 Truck",
  mini_truck: "🚐 Mini Truck",
  pickup: "🛻 Pickup",
};

const VehicleDashboard = () => {
  const { user, profile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Auth + role guard
  useEffect(() => {
    if (authLoading) return;
    if (!user) { navigate("/auth"); return; }
    if (profile && profile.role === "farmer") { navigate("/dashboard"); return; }
    if (profile && profile.role === "warehouse_owner") { navigate("/warehouse-dashboard"); return; }
  }, [user, profile, authLoading, navigate]);

  useEffect(() => {
    if (!user) return;
    const fetchData = async () => {
      const [vRes, bRes] = await Promise.all([
        supabase.from("vehicles").select("*").eq("owner_id", user.id),
        supabase.from("bookings").select("*").eq("booking_type", "vehicle").order("created_at", { ascending: false }),
      ]);
      if (vRes.data) setVehicles(vRes.data);
      const vehicleIds = (vRes.data || []).map((v: any) => v.id);
      if (bRes.data) setBookings(bRes.data.filter((b: any) => vehicleIds.includes(b.vehicle_id)));
      setLoading(false);
    };
    fetchData();
  }, [user]);

  const updateBookingStatus = async (bookingId: string, status: string) => {
    const { error } = await supabase.from("bookings").update({ status }).eq("id", bookingId);
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else {
      setBookings((prev) => prev.map((b) => (b.id === bookingId ? { ...b, status } : b)));
      toast({ title: `Booking ${status}` });
    }
  };

  if (authLoading || loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="w-8 h-8 animate-spin text-primary" />
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 pt-24 pb-16">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-display font-bold text-foreground">
            Welcome, {profile?.full_name || "Owner"} 🚛
          </h1>
          <p className="text-muted-foreground">Manage your fleet and incoming transport requests</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: "Vehicles", value: vehicles.length, icon: Truck, color: "bg-accent" },
            { label: "Total Jobs", value: bookings.length, icon: Package, color: "bg-accent" },
            { label: "Pending", value: bookings.filter((b) => b.status === "pending").length, icon: Clock, color: "bg-secondary/10" },
          ].map((s, i) => (
            <motion.div key={s.label} className={`p-4 rounded-xl ${s.color} border border-border`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <s.icon className="w-5 h-5 text-muted-foreground mb-2" />
              <p className="text-2xl font-display font-bold text-foreground">{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </motion.div>
          ))}
        </div>

        {/* My Vehicles */}
        <h2 className="text-xl font-display font-semibold text-foreground mb-4">My Vehicles</h2>
        {vehicles.length === 0 ? (
          <div className="text-center py-10 bg-card rounded-xl border border-border mb-8">
            <Truck className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="font-medium text-foreground mb-1">No vehicles registered</p>
            <p className="text-sm text-muted-foreground">Your vehicles will appear here after registration</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            {vehicles.map((v) => (
              <motion.div key={v.id} className="bg-card rounded-xl border border-border p-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-semibold text-foreground">{vehicleTypeLabel[v.vehicle_type] ?? v.vehicle_type}</p>
                    <p className="text-xs text-muted-foreground font-mono mt-0.5">{v.registration_number}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${v.is_available ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
                    {v.is_available ? "Available" : "Busy"}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="bg-accent/50 rounded-lg p-2">
                    <Weight className="w-4 h-4 text-muted-foreground mx-auto mb-1" />
                    <p className="font-bold text-foreground">{v.capacity_tons}T</p>
                    <p className="text-muted-foreground">Capacity</p>
                  </div>
                  <div className="bg-accent/50 rounded-lg p-2">
                    <Package className="w-4 h-4 text-muted-foreground mx-auto mb-1" />
                    <p className="font-bold text-foreground">₹{v.price_per_km}</p>
                    <p className="text-muted-foreground">/km</p>
                  </div>
                  <div className={`rounded-lg p-2 ${v.is_refrigerated ? "bg-blue-500/10" : "bg-accent/50"}`}>
                    <Snowflake className={`w-4 h-4 mx-auto mb-1 ${v.is_refrigerated ? "text-blue-500" : "text-muted-foreground"}`} />
                    <p className={`font-bold ${v.is_refrigerated ? "text-blue-600" : "text-foreground"}`}>{v.is_refrigerated ? "Yes" : "No"}</p>
                    <p className="text-muted-foreground">Cooled</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Transport Requests */}
        <h2 className="text-xl font-display font-semibold text-foreground mb-4">Transport Requests</h2>
        {bookings.length === 0 ? (
          <div className="text-center py-10 bg-card rounded-xl border border-border">
            <Clock className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No transport requests yet — they'll appear when farmers hire your vehicles</p>
          </div>
        ) : (
          <div className="space-y-3">
            {bookings.map((b) => (
              <motion.div key={b.id} className="bg-card rounded-xl border border-border p-4 flex items-center justify-between" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div>
                  <p className="font-medium text-foreground">{b.crop_type || "Transport"}{b.quantity_tons ? ` • ${b.quantity_tons}T` : ""}</p>
                  <p className="text-xs text-muted-foreground">{b.start_date} • ₹{b.total_amount ?? "—"}</p>
                </div>
                <div className="flex gap-2 items-center">
                  {b.status === "pending" && (
                    <>
                      <Button size="sm" onClick={() => updateBookingStatus(b.id, "confirmed")}>
                        <CheckCircle className="w-4 h-4 mr-1" /> Accept
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => updateBookingStatus(b.id, "cancelled")}>Decline</Button>
                    </>
                  )}
                  {b.status !== "pending" && (
                    <span className={`text-sm font-medium capitalize px-2 py-1 rounded-full ${b.status === "confirmed" ? "bg-primary/10 text-primary" : b.status === "cancelled" ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground"}`}>
                      {b.status}
                    </span>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}

      </div>
      <ChatWidget />
    </div>
  );
};

export default VehicleDashboard;
