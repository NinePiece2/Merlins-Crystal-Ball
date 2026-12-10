"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff } from "lucide-react";
import { useReducedMotionPreference } from "@/components/theme-provider";

export default function LoginPage() {
  const prefersReducedMotion = useReducedMotionPreference();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Check if user already has a valid session
        const profileResponse = await fetch("/api/profile");
        if (profileResponse.ok) {
          window.location.href = "/";
          return;
        }

        // Check setup status
        const response = await fetch("/api/setup/status");
        const data = await response.json();

        if (data.needsSetup) {
          window.location.href = "/setup";
        }
      } catch (err) {
        console.error("Failed to check auth status:", err);
      } finally {
        setPageLoading(false);
      }
    };
    checkAuth();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/sign-in/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const data = await response.json();
        setError(data.message || "Login failed");
        return;
      }

      // Check if user needs to change password on first login
      const userResponse = await fetch("/api/profile");
      const userData = await userResponse.json();

      if (userData?.requiresPasswordChange) {
        window.location.href = "/change-password";
      } else {
        window.location.href = "/";
      }
    } catch (err) {
      setError("An error occurred during login");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dot-grid-bg min-h-screen flex items-center justify-center bg-linear-to-b from-background to-secondary/20">
      {pageLoading ? (
        <div>Loading...</div>
      ) : (
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 28, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.65, ease: "easeOut" }}
          className="w-full max-w-md"
        >
          <Card className="w-full space-y-6 p-6">
            <div className="space-y-2 text-center">
              <h1 className="text-2xl font-bold">Login</h1>
              <p className="text-sm text-muted-foreground">Sign in to your account</p>
            </div>

            {error && (
              <div className="rounded-md border border-destructive bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <InputGroup>
                  <InputGroupInput
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <InputGroupAddon align="inline-end">
                    <Button
                      onClick={() => setShowPassword(!showPassword)}
                      variant="ghost"
                      className="text-muted-foreground transition-colors hover:text-foreground"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </InputGroupAddon>
                </InputGroup>
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Signing in..." : "Sign In"}
              </Button>
            </form>

            <div className="text-center text-sm text-muted-foreground">
              <a href="/forgot-password" className="text-primary hover:underline">
                Forgot your password?
              </a>
            </div>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
