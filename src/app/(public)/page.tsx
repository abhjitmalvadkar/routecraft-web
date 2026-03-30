"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Sparkles, Shield, FileText, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuthStore } from "@/stores/authStore";
import { useMounted } from "@/components/providers";
import { ROLE_ROUTES } from "@/lib/constants";

const features = [
  {
    icon: Sparkles,
    title: "AI-Powered",
    description:
      "Type a trip idea. Get a complete itinerary with real pricing in seconds.",
  },
  {
    icon: Shield,
    title: "Markup Control",
    description:
      "Set governance rules. Approve discounts. Protect your margins.",
  },
  {
    icon: FileText,
    title: "Professional Output",
    description:
      "Branded PDFs and emails. Full package or itemized. One click to send.",
  },
];

const steps = [
  { step: "01", title: "DMC sets up services and rates" },
  { step: "02", title: "Agents create quotes using AI" },
  { step: "03", title: "Professional quotes sent to clients" },
];

export default function LandingPage() {
  const router = useRouter();
  const mounted = useMounted();
  const { isAuthenticated, user } = useAuthStore();

  useEffect(() => {
    if (!mounted) return; // wait for store to initialize from localStorage
    if (isAuthenticated && user) {
      router.replace(ROLE_ROUTES[user.role]);
    } else {
      router.replace("/login");
    }
  }, [mounted, isAuthenticated, user, router]);

  return (
    <div className="overflow-hidden">
      {/* Hero */}
      <section className="relative px-4 py-20 md:py-32">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-4xl md:text-6xl font-bold leading-tight"
          >
            Every Quote,{" "}
            <span className="text-lavender-500">Crafted in Seconds</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto"
          >
            AI-powered travel quotes for DMCs. No spreadsheets. No ops team.
            Just type and send.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Link href="/login">
              <Button size="lg" className="text-base px-8">
                Get Started <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="px-4 py-16 bg-card">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 * i }}
              >
                <Card className="h-full">
                  <CardContent className="p-6 text-center space-y-4">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-lavender-50 dark:bg-lavender-900/30">
                      <feature.icon className="h-7 w-7 text-lavender-500" />
                    </div>
                    <h3 className="text-lg font-semibold">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="px-4 py-16">
        <div className="max-w-3xl mx-auto text-center space-y-10">
          <h2 className="text-2xl md:text-3xl font-semibold">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((step, i) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 * i }}
                className="space-y-2"
              >
                <span className="text-4xl font-bold text-lavender-200 dark:text-lavender-800">
                  {step.step}
                </span>
                <p className="text-sm font-medium">{step.title}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 py-16 bg-lavender-50 dark:bg-lavender-900/20">
        <div className="max-w-2xl mx-auto text-center space-y-4">
          <h2 className="text-2xl font-semibold">
            Ready to transform your quote process?
          </h2>
          <Link href="/login">
            <Button size="lg">
              Start Now <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
