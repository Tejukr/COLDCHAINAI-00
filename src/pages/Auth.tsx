import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Sprout, Loader2, MapPin, Truck } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const ROLE_DASHBOARD: Record<string, string> = {
  farmer: "/dashboard",
  warehouse_owner: "/warehouse-dashboard",
  vehicle_owner: "/vehicle-dashboard",
  admin: "/dashboard",
};

const Auth = () => {
  const [searchParams] = useSearchParams();
  const [isSignup, setIsSignup] = useState(searchParams.get("mode") === "signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<string>("farmer");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Warehouse location fields
  const [warehouseName, setWarehouseName] = useState("");
  const [warehouseAddress, setWarehouseAddress] = useState("");
  const [warehouseCity, setWarehouseCity] = useState("");

  // Vehicle fields
  const [vehicleType, setVehicleType] = useState("truck");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [capacityTons, setCapacityTons] = useState("5");
  const [isRefrigerated, setIsRefrigerated] = useState(false);

  useEffect(() => {
    if (user) navigate("/dashboard");
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isSignup) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName },
            emailRedirectTo: window.location.origin,
          },
        });
        if (error) throw error;

        const { data: { user: newUser } } = await supabase.auth.getUser();
        if (newUser) {
          await supabase.from("profiles").update({ role: role as any, full_name: fullName }).eq("user_id", newUser.id);

          // Warehouse owner → create warehouse row
          if (role === "warehouse_owner" && warehouseName && warehouseAddress && warehouseCity) {
            const { error: whError } = await supabase.from("warehouses").insert({
              owner_id: newUser.id,
              name: warehouseName,
              address: warehouseAddress,
              city: warehouseCity,
              lat: 0,
              lng: 0,
              total_slots: 10,
              available_slots: 10,
              price_per_day: 100,
            });
            if (whError) console.error("Warehouse insert error:", whError);
          }

          // Vehicle owner → create vehicle row
          if (role === "vehicle_owner" && registrationNumber) {
            const { error: vErr } = await supabase.from("vehicles").insert({
              owner_id: newUser.id,
              vehicle_type: vehicleType,
              registration_number: registrationNumber,
              capacity_tons: parseFloat(capacityTons) || 5,
              is_refrigerated: isRefrigerated,
              price_per_km: 15,
            });
            if (vErr) console.error("Vehicle insert error:", vErr);
          }
        }
        toast({ title: "Account created!", description: "Please check your email to verify your account." });

      } else {
        // Login: sign in then fetch role → redirect to correct dashboard
        const { error, data } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;

        if (data.user) {
          const { data: profileData } = await supabase
            .from("profiles")
            .select("role")
            .eq("user_id", data.user.id)
            .single();
          const userRole = profileData?.role ?? "farmer";
          navigate(ROLE_DASHBOARD[userRole] ?? "/dashboard");
        }
      }
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-hero flex items-center justify-center mx-auto mb-4">
            <Sprout className="w-7 h-7 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            {isSignup ? "Create your account" : "Welcome back"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isSignup ? "Join AgriBook Connect today" : "Log in to your AgriBook account"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 bg-card p-6 rounded-xl shadow-card border border-border">
          {isSignup && (
            <>
              <div>
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your full name" required />
              </div>
              <div>
                <Label htmlFor="role">I am a...</Label>
                <Select value={role} onValueChange={setRole}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="farmer">🌾 Farmer</SelectItem>
                    <SelectItem value="warehouse_owner">🏭 Warehouse Owner</SelectItem>
                    <SelectItem value="vehicle_owner">🚛 Vehicle Owner</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Warehouse owner extra fields */}
              {role === "warehouse_owner" && (
                <div className="space-y-3 p-4 rounded-lg bg-accent/50 border border-border">
                  <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <MapPin className="w-4 h-4 text-primary" />
                    Warehouse Location Details
                  </div>
                  <div>
                    <Label htmlFor="warehouseName">Warehouse Name</Label>
                    <Input id="warehouseName" value={warehouseName} onChange={(e) => setWarehouseName(e.target.value)} placeholder="e.g. FrostVault Cold Storage" required />
                  </div>
                  <div>
                    <Label htmlFor="warehouseAddress">Address</Label>
                    <Input id="warehouseAddress" value={warehouseAddress} onChange={(e) => setWarehouseAddress(e.target.value)} placeholder="e.g. 123 Industrial Area, Sector 5" required />
                  </div>
                  <div>
                    <Label htmlFor="warehouseCity">City</Label>
                    <Input id="warehouseCity" value={warehouseCity} onChange={(e) => setWarehouseCity(e.target.value)} placeholder="e.g. Bangalore" required />
                  </div>
                </div>
              )}

              {/* Vehicle owner extra fields */}
              {role === "vehicle_owner" && (
                <div className="space-y-3 p-4 rounded-lg bg-accent/50 border border-border">
                  <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <Truck className="w-4 h-4 text-primary" />
                    Vehicle Details
                  </div>
                  <div>
                    <Label htmlFor="vehicleType">Vehicle Type</Label>
                    <Select value={vehicleType} onValueChange={setVehicleType}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="truck">🚛 Truck</SelectItem>
                        <SelectItem value="mini_truck">🚐 Mini Truck</SelectItem>
                        <SelectItem value="pickup">🛻 Pickup</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="regNumber">Registration Number</Label>
                    <Input id="regNumber" value={registrationNumber} onChange={(e) => setRegistrationNumber(e.target.value)} placeholder="e.g. KA-01-AB-1234" required />
                  </div>
                  <div>
                    <Label htmlFor="capacity">Capacity (Tons)</Label>
                    <Input id="capacity" type="number" min="0.5" step="0.5" value={capacityTons} onChange={(e) => setCapacityTons(e.target.value)} placeholder="e.g. 5" required />
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      id="refrigerated"
                      type="checkbox"
                      checked={isRefrigerated}
                      onChange={(e) => setIsRefrigerated(e.target.checked)}
                      className="w-4 h-4 rounded accent-primary"
                    />
                    <Label htmlFor="refrigerated" className="cursor-pointer">Refrigerated vehicle</Label>
                  </div>
                </div>
              )}
            </>
          )}

          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required minLength={6} />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            {isSignup ? "Create Account" : "Sign In"}
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground mt-4">
          {isSignup ? "Already have an account?" : "Don't have an account?"}{" "}
          <button className="text-primary font-medium hover:underline" onClick={() => setIsSignup(!isSignup)}>
            {isSignup ? "Sign In" : "Sign Up"}
          </button>
        </p>
      </div>
    </div>
  );
};

export default Auth;
