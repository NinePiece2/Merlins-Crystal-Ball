"use client";

import React, { useState, useEffect } from "react";
import { useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { AlertCircle, Shield, Zap, Heart, Eye, Download } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuGroup,
} from "@/components/ui/dropdown-menu";
import { CharacterSheetViewerDialog } from "@/components/character-sheet-viewer-dialog";

export default function CampaignDetailPage({
  params,
}: {
  params: Promise<{ campaignId: string }>;
}) {
  const { data: session } = useSession();
  const [campaignId, setCampaignId] = useState<string | null>(null);
  const [campaign, setCampaign] = useState<{
    campaign: { name: string; description?: string };
    party: Array<{
      characterId: string;
      character?: { name: string; race: string; class: string };
      levels: Array<{ level: number; extractedData?: Record<string, unknown> }>;
    }>;
  } | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<number>(1);
  const [loading, setLoading] = useState(true);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [selectedCharacterId, setSelectedCharacterId] = useState<string | null>(null);
  const [selectedCharacterName, setSelectedCharacterName] = useState<string>("");
  const [visibleSections, setVisibleSections] = useState<Set<string>>(
    new Set(["abilityScores", "resistances", "senses"]),
  );

  const availableSections = [
    { id: "abilityScores", label: "Ability Scores" },
    { id: "resistances", label: "Resistances/Immunities" },
    { id: "senses", label: "Senses & Special Abilities" },
  ];

  const toggleSection = (sectionId: string) => {
    const newSections = new Set(visibleSections);
    if (newSections.has(sectionId)) {
      newSections.delete(sectionId);
    } else {
      newSections.add(sectionId);
    }
    setVisibleSections(newSections);
  };

  const saveSectionPreference = async (sections: Set<string>) => {
    if (!campaignId) return;
    try {
      await fetch(`/api/campaigns/${campaignId}/preference`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visibleSections: Array.from(sections) }),
      });
    } catch (error) {
      console.error("Error saving section preference:", error);
    }
  };

  useEffect(() => {
    params.then((p) => setCampaignId(p.campaignId));
  }, [params]);

  useEffect(() => {
    if (!campaignId) return;

    const fetchCampaign = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/campaigns/${campaignId}`);
        if (!response.ok) throw new Error("Failed to fetch campaign");
        const data = await response.json();
        setCampaign(data);
      } catch (error) {
        console.error("Error fetching campaign:", error);
      } finally {
        setLoading(false);
      }
    };

    const fetchPreference = async () => {
      try {
        const response = await fetch(`/api/campaigns/${campaignId}/preference`);
        if (response.ok) {
          const data = await response.json();
          setSelectedLevel(data.selectedLevel || 1);
          if (data.visibleSections && Array.isArray(data.visibleSections)) {
            setVisibleSections(new Set(data.visibleSections));
          }
        }
      } catch (error) {
        console.error("Error fetching preference:", error);
      }
    };

    fetchCampaign();
    fetchPreference();
  }, [campaignId]);

  useEffect(() => {
    saveSectionPreference(visibleSections);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visibleSections, campaignId]);

  const handleLevelChange = async (newLevel: number) => {
    setSelectedLevel(newLevel);
    if (campaignId) {
      try {
        await fetch(`/api/campaigns/${campaignId}/preference`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ selectedLevel: newLevel }),
        });
      } catch (error) {
        console.error("Error saving preference:", error);
      }
    }
  };

  if (!session) {
    return (
      <div className="dot-grid-bg flex min-h-[calc(100vh-65px)] items-center justify-center">
        <Card className="p-8 text-center">
          <p className="mb-4">Loading campaign...</p>
          <Spinner className="w-8 h-8 mx-auto" />
        </Card>
      </div>
    );
  }

  if (loading || !campaign) {
    return (
      <div className="dot-grid-bg flex min-h-[calc(100vh-65px)] items-center justify-center">
        <Spinner className="w-8 h-8 mx-auto" />
      </div>
    );
  }

  // Get all unique levels from party members
  const allLevels = new Set<number>();
  campaign.party.forEach((member: { characterId: string; levels: Array<{ level: number }> }) => {
    member.levels.forEach((level: { level: number }) => {
      allLevels.add(level.level);
    });
  });
  // Always show levels 1-20, even if no characters have levels yet
  const levelArray = Array.from(
    allLevels.size > 0 ? allLevels : Array.from({ length: 20 }, (_, i) => i + 1),
  ).sort((a, b) => a - b);

  // Filter party members to only show those with the selected level
  const partAtLevel = campaign.party.filter(
    (member: { characterId: string; levels: Array<{ level: number }> }) =>
      member.levels.some((l: { level: number }) => l.level === selectedLevel),
  );

  const missingAtLevel = campaign.party.filter(
    (member: { characterId: string; levels: Array<{ level: number }> }) =>
      !member.levels.some((l: { level: number }) => l.level === selectedLevel),
  );

  return (
    <div className="dot-grid-bg min-h-[calc(100vh-65px)] bg-linear-to-b from-background via-background to-secondary/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-5xl font-bold tracking-tight">{campaign.campaign.name}</h1>
            <p className="text-lg text-muted-foreground mt-2">
              {campaign.party.length} character{campaign.party.length !== 1 ? "s" : ""} in party
            </p>
          </div>
        </div>

        {/* Level Selector and Section Filter */}
        <Card className="p-6 overflow-visible">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
              <div className="shrink-0">
                <h2 className="font-semibold text-base">Select Character Level</h2>
                <p className="text-sm text-muted-foreground">
                  View party members at a specific level
                </p>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger className="bg-muted hover:bg-muted/80 border border-border text-foreground hover:text-foreground whitespace-nowrap px-4 py-2 rounded-md text-sm transition-colors cursor-pointer w-full sm:w-45 font-medium">
                  Level {selectedLevel}
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>Select Character Level</DropdownMenuLabel>
                    {levelArray.map((level) => (
                      <DropdownMenuCheckboxItem
                        key={level}
                        checked={selectedLevel === level}
                        onCheckedChange={() => handleLevelChange(level)}
                        className="text-sm"
                      >
                        Level {level}
                      </DropdownMenuCheckboxItem>
                    ))}
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Section Visibility Toggle */}
            <div className="flex flex-col sm:flex-row sm:items-end gap-4 shrink-0">
              <div className="shrink-0">
                <h3 className="font-semibold text-base">Display Sections</h3>
                <p className="text-sm text-muted-foreground">Customize card content visibility</p>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger className="bg-muted hover:bg-muted/80 border border-border text-foreground hover:text-foreground whitespace-nowrap px-4 py-2 rounded-md text-sm transition-colors cursor-pointer w-full sm:w-45 font-medium">
                  {visibleSections.size} section{visibleSections.size !== 1 ? "s" : ""} selected
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>Customize Character Cards</DropdownMenuLabel>
                    {availableSections.map((section) => (
                      <DropdownMenuCheckboxItem
                        key={section.id}
                        checked={visibleSections.has(section.id)}
                        onCheckedChange={() => toggleSection(section.id)}
                        className="text-sm"
                      >
                        {section.label}
                      </DropdownMenuCheckboxItem>
                    ))}
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </Card>

        {/* Characters at selected level */}
        <div>
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                Level {selectedLevel} overview
              </p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight">Party members</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Character sheets available for this level.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary">{partAtLevel.length} ready</Badge>
              {missingAtLevel.length > 0 && (
                <Badge variant="outline">{missingAtLevel.length} missing a sheet</Badge>
              )}
            </div>
          </div>

          {partAtLevel.length === 0 && missingAtLevel.length === 0 ? (
            <Card className="border border-dashed border-border/80 bg-card/50 p-8 text-center">
              <p className="text-muted-foreground">No characters in this campaign yet</p>
            </Card>
          ) : (
            <>
              {partAtLevel.length > 0 && (
                <div
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6 auto-rows-max"
                  style={{ gridAutoRows: "1fr" }}
                >
                  {partAtLevel.map(
                    (member: {
                      characterId: string;
                      character?: { name: string; race: string; class: string };
                      levels: Array<{ level: number; extractedData?: Record<string, unknown> }>;
                    }) => {
                      const levelData = member.levels.find(
                        (l: { level: number }) => l.level === selectedLevel,
                      );
                      const extracted = (levelData?.extractedData || {}) as Record<string, unknown>;
                      const hasData = extracted && Object.keys(extracted).length > 0;

                      // Helper to safely convert to number
                      const toNum = (val: unknown): number => {
                        const n = Number(val);
                        return isNaN(n) ? 0 : n;
                      };

                      // Helper to calculate modifier
                      const getMod = (score: unknown): number =>
                        Math.floor((toNum(score) - 10) / 2);

                      return (
                        <Card
                          key={member.characterId}
                          className="flex h-full flex-col overflow-hidden rounded-2xl border border-border/70 bg-card p-5 text-card-foreground shadow-sm transition-all duration-200 hover:border-primary/30 hover:shadow-lg"
                        >
                          {/* Header with Avatar */}
                          <div className="mb-5 flex items-start justify-between gap-4 border-b border-border/80 pb-4">
                            <div className="flex min-w-0 flex-1 gap-3">
                              <Avatar className="size-12 shrink-0 ring-2 ring-background">
                                <AvatarImage
                                  src={
                                    (member.character as unknown as { profileImage?: string })
                                      ?.profileImage || undefined
                                  }
                                  alt={member.character?.name}
                                  className="object-cover"
                                />
                                <AvatarFallback className="bg-muted text-xs font-semibold text-foreground">
                                  {member.character?.name
                                    .split(" ")
                                    .map((n) => n[0])
                                    .join("")
                                    .toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <div className="min-w-0 flex-1">
                                <h3 className="truncate text-lg font-semibold tracking-tight">
                                  {member.character?.name}
                                </h3>
                                <p className="truncate text-sm text-muted-foreground">
                                  {member.character?.race} {member.character?.class}
                                </p>
                              </div>
                            </div>
                            <Badge variant="secondary" className="shrink-0 rounded-full">
                              Level {selectedLevel}
                            </Badge>
                          </div>

                          {hasData ? (
                            <div className="flex-1 space-y-4">
                              {/* Core Stats Row */}
                              <div className="grid grid-cols-3 gap-2.5">
                                {/* HP */}
                                <div className="min-w-0 rounded-xl border border-rose-500/20 bg-rose-500/5 p-3">
                                  <div className="mb-1.5 flex items-center gap-1.5">
                                    <Heart className="size-3.5 text-rose-600 dark:text-rose-400" />
                                    <span className="text-xs text-rose-700 dark:text-rose-300">
                                      HP
                                    </span>
                                  </div>
                                  <div className="text-lg font-semibold tabular-nums text-rose-700 dark:text-rose-300">
                                    {toNum(extracted.currentHP) || toNum(extracted.maxHP) || "—"}
                                    <span className="text-xs font-normal text-muted-foreground">
                                      {" "}
                                      / {toNum(extracted.maxHP) || "—"}
                                    </span>
                                  </div>
                                </div>

                                {/* AC */}
                                <div className="min-w-0 rounded-xl border border-blue-500/20 bg-blue-500/5 p-3">
                                  <div className="mb-1.5 flex items-center gap-1.5">
                                    <Shield className="size-3.5 text-blue-600 dark:text-blue-400" />
                                    <span className="text-xs text-blue-700 dark:text-blue-300">
                                      AC
                                    </span>
                                  </div>
                                  <div className="text-lg font-semibold tabular-nums text-blue-700 dark:text-blue-300">
                                    {toNum(extracted.ac) || "—"}
                                  </div>
                                </div>

                                {/* Initiative */}
                                <div className="min-w-0 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3">
                                  <div className="mb-1.5 flex items-center gap-1.5">
                                    <Zap className="size-3.5 text-amber-600 dark:text-amber-400" />
                                    <span className="text-xs text-amber-700 dark:text-amber-300">
                                      Init
                                    </span>
                                  </div>
                                  <div className="text-lg font-semibold tabular-nums text-amber-700 dark:text-amber-300">
                                    {extracted.initiative
                                      ? (toNum(extracted.initiative) >= 0 ? "+" : "") +
                                        toNum(extracted.initiative)
                                      : "—"}
                                  </div>
                                </div>
                              </div>

                              {/* Proficiency & Speed */}
                              <div className="grid grid-cols-2 gap-2.5 text-sm">
                                {extracted.proficiencyBonus ? (
                                  <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 px-3 py-2.5">
                                    <span className="text-xs text-violet-700 dark:text-violet-300">
                                      Prof bonus
                                    </span>
                                    <div className="font-semibold tabular-nums text-violet-700 dark:text-violet-300">
                                      {toNum(extracted.proficiencyBonus) >= 0 ? "+" : ""}
                                      {toNum(extracted.proficiencyBonus)}
                                    </div>
                                  </div>
                                ) : null}
                                {extracted.speed ? (
                                  <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-3 py-2.5">
                                    <span className="text-xs text-emerald-700 dark:text-emerald-300">
                                      Speed
                                    </span>
                                    <div className="font-semibold tabular-nums text-emerald-700 dark:text-emerald-300">
                                      {String(extracted.speed)} ft
                                    </div>
                                  </div>
                                ) : null}
                              </div>

                              {/* Ability Scores */}
                              {visibleSections.has("abilityScores") &&
                              typeof extracted.abilityScores === "object" &&
                              extracted.abilityScores !== null &&
                              Object.keys(extracted.abilityScores).length > 0 ? (
                                <div className="rounded-xl border border-border/70 bg-muted/25 p-3">
                                  <div className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                                    Ability scores
                                  </div>
                                  <div className="grid grid-cols-3 gap-2">
                                    {Object.entries(
                                      extracted.abilityScores as Record<string, unknown>,
                                    ).map(([ability, score]) => {
                                      const abbr =
                                        {
                                          strength: "STR",
                                          dexterity: "DEX",
                                          constitution: "CON",
                                          intelligence: "INT",
                                          wisdom: "WIS",
                                          charisma: "CHA",
                                        }[ability] || ability.toUpperCase().substring(0, 3);

                                      return score ? (
                                        <div
                                          key={ability}
                                          className="rounded-lg border border-border/60 bg-card/60 px-1.5 py-2 text-center"
                                        >
                                          <div className="text-[0.65rem] font-medium tracking-wide text-muted-foreground">
                                            {abbr}
                                          </div>
                                          <div className="mt-0.5 text-sm font-semibold tabular-nums">
                                            {toNum(score)}
                                          </div>
                                          <div className="text-xs tabular-nums text-muted-foreground">
                                            {getMod(score) >= 0 ? "+" : ""}
                                            {getMod(score)}
                                          </div>
                                        </div>
                                      ) : null;
                                    })}
                                  </div>
                                </div>
                              ) : null}

                              {/* Resistances/Immunities */}
                              {visibleSections.has("resistances") &&
                              (extracted.damageResistances || extracted.damageImmunities) ? (
                                <div className="space-y-3 rounded-xl border border-border/70 bg-muted/25 p-3 text-xs">
                                  {extracted.damageResistances ? (
                                    <div>
                                      <span className="font-semibold text-foreground">
                                        Resistances:
                                      </span>
                                      <div className="mt-1 text-muted-foreground">
                                        {String(extracted.damageResistances)}
                                      </div>
                                    </div>
                                  ) : null}
                                  {extracted.damageImmunities ? (
                                    <div>
                                      <span className="font-semibold text-foreground">
                                        Immunities:
                                      </span>
                                      <div className="mt-1 text-muted-foreground">
                                        {String(extracted.damageImmunities)}
                                      </div>
                                    </div>
                                  ) : null}
                                </div>
                              ) : null}

                              {/* Senses and Special Abilities */}
                              {visibleSections.has("senses") &&
                              (extracted.senses ||
                                extracted.languages ||
                                extracted.specialAbilities ||
                                extracted.damageResistances) ? (
                                <div className="space-y-3 rounded-xl border border-border/70 bg-muted/25 p-3 text-xs">
                                  {extracted.senses ? (
                                    <div>
                                      <span className="font-semibold text-foreground">Senses:</span>
                                      <div className="mt-1 text-muted-foreground">
                                        {typeof extracted.senses === "object"
                                          ? Object.values(
                                              extracted.senses as Record<string, unknown>,
                                            )
                                              .map((value) => String(value))
                                              .join(", ")
                                          : String(extracted.senses)}
                                      </div>
                                    </div>
                                  ) : null}
                                  {extracted.languages ? (
                                    <div>
                                      <span className="font-semibold text-foreground">
                                        Languages:
                                      </span>
                                      <div className="mt-1 text-muted-foreground">
                                        {String(extracted.languages)}
                                      </div>
                                    </div>
                                  ) : null}
                                  {extracted.specialAbilities ? (
                                    <div>
                                      <span className="font-semibold text-foreground">
                                        Special Abilities:
                                      </span>
                                      <div className="mt-1 line-clamp-2 text-muted-foreground">
                                        {String(extracted.specialAbilities).substring(0, 100)}
                                      </div>
                                    </div>
                                  ) : null}
                                </div>
                              ) : null}
                            </div>
                          ) : (
                            <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-border/80 bg-muted/20 p-5 text-center text-sm text-muted-foreground">
                              No character sheet uploaded for this level yet
                            </div>
                          )}
                          {/* View and Download Buttons */}
                          <div className="mt-5 flex gap-2 border-t border-border/80 pt-4">
                            <Button
                              variant="secondary"
                              size="sm"
                              className="flex-1"
                              onClick={() => {
                                setSelectedCharacterId(member.characterId);
                                setSelectedCharacterName(member.character?.name || "Character");
                                setViewerOpen(true);
                              }}
                            >
                              <Eye className="w-4 h-4 mr-2" />
                              View sheet
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              className="px-3"
                              onClick={() => {
                                window.open(
                                  `/api/characters/${member.characterId}/levels/${selectedLevel}/pdf`,
                                  "_blank",
                                );
                              }}
                              title="Download character sheet PDF"
                              aria-label={`Download ${member.character?.name || "character"} level ${selectedLevel} sheet PDF`}
                            >
                              <Download className="w-4 h-4" />
                            </Button>
                          </div>
                        </Card>
                      );
                    },
                  )}
                </div>
              )}

              {/* Show missing members */}
              {missingAtLevel.length > 0 && (
                <Card className="rounded-2xl border border-border/70 bg-card/70 p-6">
                  <div className="flex items-start gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-amber-500/10 text-amber-500">
                      <AlertCircle className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold tracking-tight">
                          Missing sheets for level {selectedLevel}
                        </h3>
                        <Badge variant="outline">{missingAtLevel.length}</Badge>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">
                        These party members don&apos;t have a character sheet for this level yet.
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {missingAtLevel.map(
                          (member: {
                            characterId: string;
                            character?: { name: string; race: string; class: string };
                          }) => (
                            <div
                              key={member.characterId}
                              className="rounded-lg border border-border/70 bg-muted/30 px-3 py-2"
                            >
                              <p className="text-sm font-medium">{member.character?.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {member.character?.race} {member.character?.class}
                              </p>
                            </div>
                          ),
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              )}
            </>
          )}
        </div>
      </div>

      {selectedCharacterId && (
        <CharacterSheetViewerDialog
          isOpen={viewerOpen}
          characterId={selectedCharacterId}
          level={selectedLevel}
          characterName={selectedCharacterName}
          onOpenChange={setViewerOpen}
        />
      )}
    </div>
  );
}
