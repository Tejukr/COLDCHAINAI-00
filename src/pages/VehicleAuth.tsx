import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Truck, Loader2, ArrowLeft } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { motion } from "framer-motion";

const VehicleAuth = () => {
    const [searchParams] = useSearchParams();
    const [isSignup, setIsSignup] = useState(searchParams.get("mode") === "signup");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [fullName, setFullName] = useState("");
    const [loading, setLoading] = useState(false);
    const { toast } = useToast();
    const navigate = useNavigate();
    const { user } = useAuth();

    // Vehicle-specific fields
    const [vehicleType, setVehicleType] = useState("truck");
    const [registrationNumber, setRegistrationNumber] = useState("");
    const [capacityTons, setCapacityTons] = useState("5");
    const [isRefrigerated, setIsRefrigerated] = useState(false);

    useEffect(() => {
        if (user) navigate("/vehicle-dashboard");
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
                    await supabase
                        .from("profiles")
                        .update({ role: "vehicle_owner" as any, full_name: fullName })
                        .eq("user_id", newUser.id);

                    if (registrationNumber) {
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
                const { error, data } = await supabase.auth.signInWithPassword({ email, password });
                if (error) throw error;
                if (data.user) {
                    navigate("/vehicle-dashboard");
                }
            }
        } catch (error: any) {
            toast({ title: "Error", description: error.message, variant: "destructive" });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4 py-8 relative overflow-hidden"
            style={{ background: "linear-gradient(135deg, hsl(25, 30%, 10%) 0%, hsl(30, 40%, 14%) 50%, hsl(36, 70%, 25%) 100%)" }}>

            {/* Decorative floating shapes */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-20 -left-20 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl" />
                <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-orange-400/10 rounded-full blur-3xl" />
                <div className="absolute top-1/3 right-1/4 w-40 h-40 bg-yellow-300/5 rounded-full blur-2xl" />
            </div>

            <motion.div
                className="w-full max-w-md relative z-10"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
            >
                {/* Back link */}
                <Link to="/" className="inline-flex items-center gap-1.5 text-amber-300/70 hover:text-amber-200 text-sm mb-6 transition-colors">
                    <ArrowLeft className="w-4 h-4" /> Back to Home
                </Link>

                {/* Header */}
                <div className="text-center mb-8">
                    <motion.div
                        className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg"
                        style={{ background: "linear-gradient(135deg, hsl(36, 90%, 55%), hsl(25, 80%, 45%))" }}
                        initial={{ scale: 0.8 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                    >
                        <Truck className="w-8 h-8 text-white" />
                    </motion.div>
                    <h1 className="text-2xl font-display font-bold text-white">
                        {isSignup ? "Register Your Vehicle" : "Vehicle Owner Portal"}
                    </h1>
                    <p className="text-sm text-amber-200/60 mt-1">
                        {isSignup ? "List your transport on AgriStore" : "Sign in to manage your vehicles"}
                    </p>
                </div>

                {/* Form card */}
                <motion.form
                    onSubmit={handleSubmit}
                    className="space-y-4 p-6 rounded-2xl border border-amber-400/15 shadow-2xl"
                    style={{ background: "rgba(255,255,255,0.06)", backdropFilter: "blur(20px)" }}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15, duration: 0.5 }}
                >
                    {isSignup && (
                        <>
                            <div>
                                <Label htmlFor="name" className="text-amber-100/80">Full Name</Label>
                                <Input
                                    id="name" value={fullName} onChange={(e) => setFullName(e.target.value)}
                                    placeholder="Your full name" required
                                    className="bg-white/10 border-amber-400/20 text-white placeholder:text-amber-200/30 focus:border-amber-400/50"
                                />
                            </div>

                            {/* Vehicle details section */}
                            <div className="space-y-3 p-4 rounded-xl border border-amber-400/15" style={{ background: "rgba(255,255,255,0.04)" }}>
                                <div className="flex items-center gap-2 text-sm font-medium text-amber-300">
                                    <Truck className="w-4 h-4" />
                                    Vehicle Details
                                </div>
                                <div>
                                    <Label htmlFor="vehicleType" className="text-amber-100/80">Vehicle Type</Label>
                                    <Select value={vehicleType} onValueChange={setVehicleType}>
                                        <SelectTrigger className="bg-white/10 border-amber-400/20 text-white">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="truck">🚛 Truck</SelectItem>
                                            <SelectItem value="mini_truck">🚐 Mini Truck</SelectItem>
                                            <SelectItem value="pickup">🛻 Pickup</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label htmlFor="regNumber" className="text-amber-100/80">Registration Number</Label>
                                    <Input
                                        id="regNumber" value={registrationNumber} onChange={(e) => setRegistrationNumber(e.target.value)}
                                        placeholder="e.g. KA-01-AB-1234" required
                                        className="bg-white/10 border-amber-400/20 text-white placeholder:text-amber-200/30 focus:border-amber-400/50"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="capacity" className="text-amber-100/80">Capacity (Tons)</Label>
                                    <Input
                                        id="capacity" type="number" min="0.5" step="0.5" value={capacityTons}
                                        onChange={(e) => setCapacityTons(e.target.value)}
                                        placeholder="e.g. 5" required
                                        className="bg-white/10 border-amber-400/20 text-white placeholder:text-amber-200/30 focus:border-amber-400/50"
                                    />
                                </div>
                                <div className="flex items-center gap-2">
                                    <input
                                        id="refrigerated" type="checkbox" checked={isRefrigerated}
                                        onChange={(e) => setIsRefrigerated(e.target.checked)}
                                        className="w-4 h-4 rounded accent-amber-500"
                                    />
                                    <Label htmlFor="refrigerated" className="cursor-pointer text-amber-100/80">Refrigerated vehicle</Label>
                                </div>
                            </div>
                        </>
                    )}

                    <div>
                        <Label htmlFor="email" className="text-amber-100/80">Email</Label>
                        <Input
                            id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com" required
                            className="bg-white/10 border-amber-400/20 text-white placeholder:text-amber-200/30 focus:border-amber-400/50"
                        />
                    </div>
                    <div>
                        <Label htmlFor="password" className="text-amber-100/80">Password</Label>
                        <Input
                            id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••" required minLength={6}
                            className="bg-white/10 border-amber-400/20 text-white placeholder:text-amber-200/30 focus:border-amber-400/50"
                        />
                    </div>

                    <Button
                        type="submit" className="w-full font-semibold h-11 text-white"
                        disabled={loading}
                        style={{ background: "linear-gradient(135deg, hsl(36, 90%, 55%), hsl(25, 80%, 45%))" }}
                    >
                        {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                        {isSignup ? "Register Vehicle" : "Sign In"}
                    </Button>
                </motion.form>

                <p className="text-center text-sm text-amber-200/50 mt-5">
                    {isSignup ? "Already registered?" : "Don't have an account?"}{" "}
                    <button className="text-amber-300 font-medium hover:underline" onClick={() => setIsSignup(!isSignup)}>
                        {isSignup ? "Sign In" : "Register Now"}
                    </button>
                </p>

                <p className="text-center text-xs text-amber-200/30 mt-3">
                    Not a vehicle owner?{" "}
                    <Link to="/auth" className="text-amber-300/60 hover:text-amber-200 hover:underline">General sign in</Link>
                </p>
            </motion.div>
        </div>
    );
};

export default VehicleAuth;
