"use client";

import React, { useState, useEffect } from "react";
import { motion, type Variants } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import {
  Avatar,
  AvatarImage,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
} from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import Link from "next/link";
import { useReducedMotionPreference } from "@/components/theme-provider";

const campaignGridVariants: Variants = {
  hidden: {},
  visible: {
    transition: { delayChildren: 0.1, staggerChildren: 0.12 },
  },
};

const campaignCardVariants: Variants = {
  hidden: { opacity: 0, y: 24, scale: 0.96 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

export default function CampaignsPage() {
  const prefersReducedMotion = useReducedMotionPreference();
  const [campaigns, setCampaigns] = useState<
    Array<{
      id: string;
      name: string;
      description?: string;
      party?: Array<{ id: string; name: string; profileImage?: string }>;
    }>
  >([]);
  const [loading, setLoading] = useState(true);

  const fetchCampaigns = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/campaigns");
      if (!response.ok) throw new Error("Failed to fetch campaigns");
      const data = await response.json();
      setCampaigns(data);
    } catch (error) {
      console.error("Error fetching campaigns:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void fetchCampaigns();
    }, 0);

    return () => window.clearTimeout(timeout);
  }, []);

  return (
    <div className="dot-grid-bg min-h-[calc(100vh-65px)] bg-linear-to-b from-background via-background to-secondary/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 28, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.65, ease: "easeOut" }}
          className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center"
        >
          <div>
            <h1 className="text-5xl font-bold tracking-tight text-wrap-balance">Campaigns</h1>
            <p className="text-lg text-muted-foreground mt-2 text-pretty">
              Select a campaign to view details and manage your party.
            </p>
          </div>
        </motion.div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="text-center space-y-4">
              <Spinner className="w-8 h-8 mx-auto" />
              <p className="text-muted-foreground">Loading campaigns...</p>
            </div>
          </div>
        ) : campaigns.length === 0 ? (
          <Card className="p-12 text-center">
            <p className="text-lg text-muted-foreground mb-4">
              No campaigns yet. Create your first campaign!
            </p>
          </Card>
        ) : (
          <motion.div
            variants={campaignGridVariants}
            initial={prefersReducedMotion ? false : "hidden"}
            animate="visible"
            className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            {campaigns.map((campaign) => (
              <motion.div
                key={campaign.id}
                variants={campaignCardVariants}
                whileHover={prefersReducedMotion ? undefined : { y: -8, scale: 1.015 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.975 }}
                transition={{ type: "spring", stiffness: 280, damping: 22 }}
                className="h-full"
              >
                <Link
                  href={`/campaigns/${campaign.id}`}
                  className="block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <Card className="group h-full cursor-pointer p-6 transition-shadow hover:shadow-lg">
                    <div className="mb-4 flex items-start justify-between">
                      <h3 className="text-lg font-semibold">{campaign.name}</h3>
                      <Badge variant="outline">{campaign.party?.length || 0} characters</Badge>
                    </div>

                    {campaign.description && (
                      <p className="mb-4 text-sm text-muted-foreground">{campaign.description}</p>
                    )}

                    {campaign.party && campaign.party.length > 0 && (
                      <div className="mb-4">
                        <AvatarGroup>
                          {campaign.party.slice(0, 4).map((member) => (
                            <Tooltip key={member.id}>
                              <TooltipTrigger>
                                <Avatar size="lg">
                                  <AvatarImage
                                    src={member.profileImage || undefined}
                                    alt={member.name}
                                    className="object-cover"
                                  />
                                  <AvatarFallback className="text-xs font-semibold">
                                    {member.name
                                      .split(" ")
                                      .map((n) => n[0])
                                      .join("")
                                      .toUpperCase()}
                                  </AvatarFallback>
                                </Avatar>
                              </TooltipTrigger>
                              <TooltipContent>{member.name}</TooltipContent>
                            </Tooltip>
                          ))}
                          {campaign.party.length > 4 && (
                            <AvatarGroupCount>+{campaign.party.length - 4}</AvatarGroupCount>
                          )}
                        </AvatarGroup>
                      </div>
                    )}

                    <div className="flex gap-2 border-t pt-4">
                      <Button variant="outline" size="sm" className="flex-1">
                        View
                      </Button>
                    </div>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
