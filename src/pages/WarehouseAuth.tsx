import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Warehouse, Loader2, MapPin, ArrowLeft } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { motion } from "framer-motion";

const WarehouseAuth = () => {
    const [searchParams] = useSearchParams();
    const [isSignup, setIsSignup] = useState(searchParams.get("mode") === "signup");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [fullName, setFullName] = useState("");
    const [loading, setLoading] = useState(false);
    const { toast } = useToast();
    const navigate = useNavigate();
    const { user } = useAuth();

    // Warehouse-specific fields
    const [warehouseName, setWarehouseName] = useState("");
    const [warehouseAddress, setWarehouseAddress] = useState("");
    const [warehouseCity, setWarehouseCity] = useState("");

    useEffect(() => {
        if (user) navigate("/warehouse-dashboard");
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
                        .update({ role: "warehouse_owner" as any, full_name: fullName })
                        .eq("user_id", newUser.id);

                    if (warehouseName && warehouseAddress && warehouseCity) {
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
                }
                toast({ title: "Account created!", description: "Please check your email to verify your account." });
            } else {
                const { error, data } = await supabase.auth.signInWithPassword({ email, password });
                if (error) throw error;
                if (data.user) {
                    navigate("/warehouse-dashboard");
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
            style={{ background: "linear-gradient(135deg, hsl(150, 30%, 10%) 0%, hsl(160, 40%, 15%) 50%, hsl(142, 54%, 25%) 100%)" }}>

            {/* Decorative floating shapes */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-20 -left-20 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl" />
                <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-teal-400/10 rounded-full blur-3xl" />
                <div className="absolute top-1/3 right-1/4 w-40 h-40 bg-emerald-300/5 rounded-full blur-2xl" />
            </div>

            <motion.div
                className="w-full max-w-md relative z-10"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
            >
                {/* Back link */}
                <Link to="/" className="inline-flex items-center gap-1.5 text-emerald-300/70 hover:text-emerald-200 text-sm mb-6 transition-colors">
                    <ArrowLeft className="w-4 h-4" /> Back to Home
                </Link>

                {/* Header */}
                <div className="text-center mb-8">
                    <motion.div
                        className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg"
                        style={{ background: "linear-gradient(135deg, hsl(152, 60%, 40%), hsl(142, 54%, 30%))" }}
                        initial={{ scale: 0.8 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                    >
                        <Warehouse className="w-8 h-8 text-white" />
                    </motion.div>
                    <h1 className="text-2xl font-display font-bold text-white">
                        {isSignup ? "Register Your Warehouse" : "Warehouse Owner Portal"}
                    </h1>
                    <p className="text-sm text-emerald-200/60 mt-1">
                        {isSignup ? "List your cold storage on AgriStore" : "Sign in to manage your warehouses"}
                    </p>
                </div>

                {/* Form card */}
                <motion.form
                    onSubmit={handleSubmit}
                    className="space-y-4 p-6 rounded-2xl border border-emerald-400/15 shadow-2xl"
                    style={{ background: "rgba(255,255,255,0.06)", backdropFilter: "blur(20px)" }}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15, duration: 0.5 }}
                >
                    {isSignup && (
                        <>
                            <div>
                                <Label htmlFor="name" className="text-emerald-100/80">Full Name</Label>
                                <Input
                                    id="name" value={fullName} onChange={(e) => setFullName(e.target.value)}
                                    placeholder="Your full name" required
                                    className="bg-white/10 border-emerald-400/20 text-white placeholder:text-emerald-200/30 focus:border-emerald-400/50"
                                />
                            </div>

                            {/* Warehouse details section */}
                            <div className="space-y-3 p-4 rounded-xl border border-emerald-400/15" style={{ background: "rgba(255,255,255,0.04)" }}>
                                <div className="flex items-center gap-2 text-sm font-medium text-emerald-300">
                                    <MapPin className="w-4 h-4" />
                                    Warehouse Location Details
                                </div>
                                <div>
                                    <Label htmlFor="warehouseName" className="text-emerald-100/80">Warehouse Name</Label>
                                    <Input
                                        id="warehouseName" value={warehouseName} onChange={(e) => setWarehouseName(e.target.value)}
                                        placeholder="e.g. FrostVault Cold Storage" required
                                        className="bg-white/10 border-emerald-400/20 text-white placeholder:text-emerald-200/30 focus:border-emerald-400/50"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="warehouseAddress" className="text-emerald-100/80">Address</Label>
                                    <Input
                                        id="warehouseAddress" value={warehouseAddress} onChange={(e) => setWarehouseAddress(e.target.value)}
                                        placeholder="e.g. 123 Industrial Area, Sector 5" required
                                        className="bg-white/10 border-emerald-400/20 text-white placeholder:text-emerald-200/30 focus:border-emerald-400/50"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="warehouseCity" className="text-emerald-100/80">City</Label>
                                    <Input
                                        id="warehouseCity" value={warehouseCity} onChange={(e) => setWarehouseCity(e.target.value)}
                                        placeholder="e.g. Bangalore" required
                                        className="bg-white/10 border-emerald-400/20 text-white placeholder:text-emerald-200/30 focus:border-emerald-400/50"
                                    />
                                </div>
                            </div>
                        </>
                    )}

                    <div>
                        <Label htmlFor="email" className="text-emerald-100/80">Email</Label>
                        <Input
                            id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com" required
                            className="bg-white/10 border-emerald-400/20 text-white placeholder:text-emerald-200/30 focus:border-emerald-400/50"
                        />
                    </div>
                    <div>
                        <Label htmlFor="password" className="text-emerald-100/80">Password</Label>
                        <Input
                            id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••" required minLength={6}
                            className="bg-white/10 border-emerald-400/20 text-white placeholder:text-emerald-200/30 focus:border-emerald-400/50"
                        />
                    </div>

                    <Button
                        type="submit" className="w-full font-semibold h-11 text-white"
                        disabled={loading}
                        style={{ background: "linear-gradient(135deg, hsl(152, 60%, 40%), hsl(142, 54%, 30%))" }}
                    >
                        {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                        {isSignup ? "Register Warehouse" : "Sign In"}
                    </Button>
                </motion.form>

                <p className="text-center text-sm text-emerald-200/50 mt-5">
                    {isSignup ? "Already registered?" : "Don't have an account?"}{" "}
                    <button className="text-emerald-300 font-medium hover:underline" onClick={() => setIsSignup(!isSignup)}>
                        {isSignup ? "Sign In" : "Register Now"}
                    </button>
                </p>

                <p className="text-center text-xs text-emerald-200/30 mt-3">
                    Not a warehouse owner?{" "}
                    <Link to="/auth" className="text-emerald-300/60 hover:text-emerald-200 hover:underline">General sign in</Link>
                </p>
            </motion.div>
        </div>
    );
};

export default WarehouseAuth;
