import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import Navbar from "@/components/Navbar";
import ChatWidget from "@/components/ChatWidget";
import { Warehouse, Package, Clock, CheckCircle, Loader2, MapPin, Thermometer, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const WarehouseDashboard = () => {
  const { user, profile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [warehouses, setWarehouses] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Auth + role guard
  useEffect(() => {
    if (authLoading) return;
    if (!user) { navigate("/auth"); return; }
    if (profile && profile.role === "farmer") { navigate("/dashboard"); return; }
    if (profile && profile.role === "vehicle_owner") { navigate("/vehicle-dashboard"); return; }
  }, [user, profile, authLoading, navigate]);

  useEffect(() => {
    if (!user) return;
    const fetchData = async () => {
      const [wRes, bRes] = await Promise.all([
        supabase.from("warehouses").select("*").eq("owner_id", user.id),
        supabase.from("bookings").select("*").eq("booking_type", "warehouse").order("created_at", { ascending: false }),
      ]);
      if (wRes.data) setWarehouses(wRes.data);
      const warehouseIds = (wRes.data || []).map((w: any) => w.id);
      if (bRes.data) setBookings(bRes.data.filter((b: any) => warehouseIds.includes(b.warehouse_id)));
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
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">
              Welcome, {profile?.full_name || "Owner"} 🏭
            </h1>
            <p className="text-muted-foreground">Manage your cold storage slots and bookings</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: "Warehouses", value: warehouses.length, icon: Warehouse, color: "bg-accent" },
            { label: "Total Bookings", value: bookings.length, icon: Package, color: "bg-accent" },
            { label: "Pending", value: bookings.filter((b) => b.status === "pending").length, icon: Clock, color: "bg-secondary/10" },
          ].map((s, i) => (
            <motion.div key={s.label} className={`p-4 rounded-xl ${s.color} border border-border`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <s.icon className="w-5 h-5 text-muted-foreground mb-2" />
              <p className="text-2xl font-display font-bold text-foreground">{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </motion.div>
          ))}
        </div>

        {/* My Warehouses */}
        <h2 className="text-xl font-display font-semibold text-foreground mb-4">My Warehouses</h2>
        {warehouses.length === 0 ? (
          <div className="text-center py-10 bg-card rounded-xl border border-border mb-8">
            <Warehouse className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="font-medium text-foreground mb-1">No warehouses yet</p>
            <p className="text-sm text-muted-foreground">Your registered warehouse will appear here</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            {warehouses.map((w) => (
              <motion.div key={w.id} className="bg-card rounded-xl border border-border p-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-semibold text-foreground">{w.name}</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3" />{w.address}, {w.city}
                    </p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${w.is_active ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
                    {w.is_active ? "Active" : "Inactive"}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="bg-accent/50 rounded-lg p-2">
                    <Layers className="w-4 h-4 text-muted-foreground mx-auto mb-1" />
                    <p className="font-bold text-foreground">{w.available_slots}/{w.total_slots}</p>
                    <p className="text-muted-foreground">Slots</p>
                  </div>
                  <div className="bg-accent/50 rounded-lg p-2">
                    <Thermometer className="w-4 h-4 text-muted-foreground mx-auto mb-1" />
                    <p className="font-bold text-foreground">{w.temperature_min ?? 0}–{w.temperature_max ?? 10}°C</p>
                    <p className="text-muted-foreground">Temp</p>
                  </div>
                  <div className="bg-accent/50 rounded-lg p-2">
                    <Package className="w-4 h-4 text-muted-foreground mx-auto mb-1" />
                    <p className="font-bold text-foreground">₹{w.price_per_day}</p>
                    <p className="text-muted-foreground">/day</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Incoming Bookings */}
        <h2 className="text-xl font-display font-semibold text-foreground mb-4">Incoming Bookings</h2>
        {bookings.length === 0 ? (
          <div className="text-center py-10 bg-card rounded-xl border border-border">
            <Clock className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No bookings yet — they'll appear here when farmers book your cold storage</p>
          </div>
        ) : (
          <div className="space-y-3">
            {bookings.map((b) => (
              <motion.div key={b.id} className="bg-card rounded-xl border border-border p-4 flex items-center justify-between" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div>
                  <p className="font-medium text-foreground">{b.crop_type || "Booking"}{b.quantity_tons ? ` • ${b.quantity_tons}T` : ""}</p>
                  <p className="text-xs text-muted-foreground">{b.start_date}{b.end_date ? ` → ${b.end_date}` : ""} • ₹{b.total_amount ?? "—"}</p>
                </div>
                <div className="flex gap-2 items-center">
                  {b.status === "pending" && (
                    <>
                      <Button size="sm" onClick={() => updateBookingStatus(b.id, "confirmed")}>
                        <CheckCircle className="w-4 h-4 mr-1" /> Approve
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => updateBookingStatus(b.id, "cancelled")}>Reject</Button>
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

export default WarehouseDashboard;
