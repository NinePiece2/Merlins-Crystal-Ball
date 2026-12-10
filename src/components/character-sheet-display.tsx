"use client";

import React, { useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SpellHoverCard } from "@/components/spell-hover-card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Eye, ExternalLink, Footprints, Heart, Shield, Zap } from "lucide-react";

export interface CharacterSheetData {
  characterName?: string;
  playerName?: string;
  profileImage?: string;
  race?: string;
  background?: string;
  alignment?: string;
  classLevel?: string;
  maxHP?: string | number;
  currentHP?: string | number;
  temporaryHP?: string | number;
  ac?: string | number;
  initiative?: string | number;
  speed?: string | number;
  proficiencyBonus?: string | number;
  experiencePoints?: string | number;
  passivePerception?: string | number;
  hitDice?: string | number;
  abilityScores?: Record<string, unknown>;
  savingThrows?: Record<string, unknown>;
  skills?: Record<string, unknown>;
  damageResistances?: string[];
  damageImmunities?: string[];
  damageVulnerabilities?: string[];
  conditionImmunities?: string[];
  senses?: Record<string, unknown>;
  languages?: string[];
  equipment?: string[];
  classFeatures?: string[];
  spells?: string[];
  cantrips?: string[];
  weaponProficiencies?: string[];
  armorProficiencies?: string[];
  personalityTraits?: string;
  ideals?: string;
  bonds?: string;
  flaws?: string;
  backstory?: string;
  additionalNotesField?: string;
  features?: string;
  additionalFeatures?: string;
  alliesOrganizations?: string;
  defenses?: string;
}

interface CharacterSheetDisplayProps {
  data: CharacterSheetData;
  isLoading?: boolean;
  characterId?: string;
  level?: number;
  onDownload?: (characterId: string, level: number) => void;
}

const abilityAbbreviations: Record<string, string> = {
  strength: "STR",
  dexterity: "DEX",
  constitution: "CON",
  intelligence: "INT",
  wisdom: "WIS",
  charisma: "CHA",
};

const skillAbilityMap: Record<string, string> = {
  Acrobatics: "DEX",
  AnimalHandling: "WIS",
  Animal: "WIS",
  Arcana: "INT",
  Athletics: "STR",
  Deception: "CHA",
  History: "INT",
  Insight: "WIS",
  Intimidation: "CHA",
  Investigation: "INT",
  Medicine: "WIS",
  Nature: "INT",
  Perception: "WIS",
  Performance: "CHA",
  Persuasion: "CHA",
  Religion: "INT",
  SleightofHand: "DEX",
  Stealth: "DEX",
  Survival: "WIS",
};

const sectionCardClassName = "border-border/70 bg-card shadow-sm";
const sectionTitleClassName = "text-base font-semibold tracking-tight";

export function CharacterSheetDisplay({
  data,
  isLoading = false,
  characterId,
  level,
  onDownload,
}: CharacterSheetDisplayProps) {
  const characterInitials = useMemo(() => {
    if (!data.characterName) return "?";
    return data.characterName
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  }, [data.characterName]);

  const hpPercentage = useMemo(() => {
    const max = Number(data.maxHP) || 0;
    const current = Number(data.currentHP) || 0;
    return max > 0 ? (current / max) * 100 : 0;
  }, [data.maxHP, data.currentHP]);

  if (isLoading) {
    return (
      <Card className={`w-full ${sectionCardClassName}`}>
        <CardContent className="p-8">
          <div className="text-center text-muted-foreground">Loading character...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <TooltipProvider>
      <div className="w-full space-y-5">
        {/* Character Header */}
        <Card className="overflow-hidden rounded-2xl border-border/70 bg-gradient-to-br from-card via-card to-primary/5 shadow-sm">
          <CardHeader className="pb-4">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex min-w-0 flex-1 items-start gap-4">
                <Avatar className="size-16 shrink-0 border-2 border-primary/20 bg-muted">
                  {data.profileImage && (
                    <AvatarImage src={data.profileImage} alt={data.characterName || "Character"} />
                  )}
                  <AvatarFallback className="bg-primary/10 text-lg font-bold text-primary">
                    {characterInitials}
                  </AvatarFallback>
                </Avatar>

                <div className="min-w-0 flex-1">
                  <CardTitle className="text-2xl font-bold tracking-tight">
                    {data.characterName || "Unknown Character"}
                  </CardTitle>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {data.classLevel && (
                      <HoverCard>
                        <HoverCardTrigger>
                          <Badge
                            variant="outline"
                            className="cursor-help border-primary/20 bg-primary/5 text-primary"
                          >
                            {data.classLevel}
                          </Badge>
                        </HoverCardTrigger>
                        <HoverCardContent className="w-72">
                          <div className="space-y-2">
                            <p className="text-sm font-semibold">Class Details</p>
                            <Separator />
                            {data.experiencePoints && (
                              <p className="text-xs text-muted-foreground">
                                XP: <span className="font-semibold">{data.experiencePoints}</span>
                              </p>
                            )}
                            {data.proficiencyBonus && (
                              <p className="text-xs text-muted-foreground">
                                Prof. Bonus:{" "}
                                <span className="font-semibold">{data.proficiencyBonus}</span>
                              </p>
                            )}
                          </div>
                        </HoverCardContent>
                      </HoverCard>
                    )}

                    {data.race && <Badge variant="secondary">{data.race}</Badge>}

                    {data.background && <Badge variant="secondary">{data.background}</Badge>}

                    {data.alignment && <Badge variant="outline">{data.alignment}</Badge>}
                  </div>
                </div>
              </div>

              {/* HP Display */}
              <div className="w-full rounded-xl border border-rose-500/20 bg-rose-500/5 p-4 sm:w-44">
                <div className="mb-3">
                  <div className="mb-1 flex items-center justify-between gap-3 sm:justify-end">
                    <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-rose-700 dark:text-rose-300">
                      <Heart className="size-3.5" />
                      Hit points
                    </div>
                  </div>
                  <Tooltip>
                    <TooltipTrigger>
                      <div className="cursor-help text-3xl font-bold tabular-nums text-rose-700 dark:text-rose-300 sm:text-right">
                        {data.currentHP || 0}
                        <span className="text-base font-medium text-muted-foreground">
                          {" "}
                          / {data.maxHP || 0}
                        </span>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent side="left">
                      <div className="text-sm">
                        <p>
                          Current HP: {data.currentHP || 0} / {data.maxHP || 0}
                        </p>
                        {data.temporaryHP && <p>Temporary: +{data.temporaryHP}</p>}
                      </div>
                    </TooltipContent>
                  </Tooltip>
                </div>

                {/* HP Bar */}
                <div
                  className="h-2 overflow-hidden rounded-full bg-rose-500/15"
                  role="progressbar"
                  aria-label="Hit points"
                  aria-valuemin={0}
                  aria-valuemax={Number(data.maxHP) || 0}
                  aria-valuenow={Math.min(
                    Math.max(Number(data.currentHP) || 0, 0),
                    Number(data.maxHP) || 0,
                  )}
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-rose-600 to-red-500 transition-[width]"
                    style={{ width: `${Math.min(Math.max(hpPercentage, 0), 100)}%` }}
                  />
                </div>

                {/* Download Button */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    if (characterId && level && onDownload) {
                      onDownload(characterId, level);
                    }
                  }}
                  disabled={!characterId || !level || !onDownload}
                  className="mt-3 w-full"
                  title={
                    !characterId || !level || !onDownload
                      ? "Character data not available"
                      : "Download character sheet"
                  }
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  View Full Sheet
                </Button>
              </div>
            </div>

            {data.playerName && (
              <CardDescription className="mt-3">Played by {data.playerName}</CardDescription>
            )}
          </CardHeader>
        </Card>

        {/* Combat Stats Row */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {data.ac && (
            <Card className="h-full border-blue-500/20 bg-blue-500/5 shadow-none">
              <CardContent className="flex h-full flex-col justify-center p-3 sm:p-4">
                <Tooltip>
                  <TooltipTrigger>
                    <div className="cursor-help text-center">
                      <div className="mb-1 flex items-center justify-center gap-1.5 text-[10px] font-semibold uppercase leading-tight tracking-wider text-blue-700 dark:text-blue-300 sm:text-xs">
                        <Shield className="size-3.5" />
                        AC
                      </div>
                      <div className="text-lg font-bold leading-tight tabular-nums text-blue-700 dark:text-blue-300 sm:text-2xl">
                        {data.ac}
                      </div>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>Armor Class</TooltipContent>
                </Tooltip>
              </CardContent>
            </Card>
          )}

          {data.initiative !== undefined && (
            <Card className="h-full border-amber-500/20 bg-amber-500/5 shadow-none">
              <CardContent className="flex h-full flex-col justify-center p-3 sm:p-4">
                <Tooltip>
                  <TooltipTrigger>
                    <div className="cursor-help text-center">
                      <div className="mb-1 flex items-center justify-center gap-1.5 text-[10px] font-semibold uppercase leading-tight tracking-wider text-amber-700 dark:text-amber-300 sm:text-xs">
                        <Zap className="size-3.5" />
                        Init
                      </div>
                      <div className="text-lg font-bold leading-tight tabular-nums text-amber-700 dark:text-amber-300 sm:text-2xl">
                        {data.initiative}
                      </div>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>Initiative Modifier</TooltipContent>
                </Tooltip>
              </CardContent>
            </Card>
          )}

          {data.speed && (
            <Card className="h-full border-emerald-500/20 bg-emerald-500/5 shadow-none">
              <CardContent className="flex h-full flex-col justify-center p-3 sm:p-4">
                <Tooltip>
                  <TooltipTrigger>
                    <div className="cursor-help text-center">
                      <div className="mb-1 flex items-center justify-center gap-1.5 text-[10px] font-semibold uppercase leading-tight tracking-wider text-emerald-700 dark:text-emerald-300 sm:text-xs">
                        <Footprints className="size-3.5" />
                        Spd
                      </div>
                      <div className="text-lg font-bold leading-tight tabular-nums text-emerald-700 dark:text-emerald-300 sm:text-2xl">
                        {data.speed}
                      </div>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>Movement Speed</TooltipContent>
                </Tooltip>
              </CardContent>
            </Card>
          )}

          {data.passivePerception && (
            <Card className="h-full border-violet-500/20 bg-violet-500/5 shadow-none">
              <CardContent className="flex h-full flex-col justify-center p-3 sm:p-4">
                <Tooltip>
                  <TooltipTrigger>
                    <div className="cursor-help text-center">
                      <div className="mb-1 flex items-center justify-center gap-1.5 text-[10px] font-semibold uppercase leading-tight tracking-wider text-violet-700 dark:text-violet-300 sm:text-xs">
                        <Eye className="size-3.5" />
                        PP
                      </div>
                      <div className="text-lg font-bold leading-tight tabular-nums text-violet-700 dark:text-violet-300 sm:text-2xl">
                        {data.passivePerception}
                      </div>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>Passive Perception</TooltipContent>
                </Tooltip>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Ability Scores and Skills Tabs */}
        <Tabs defaultValue="abilities" className="w-full">
          <TabsList className="h-auto flex-wrap justify-start gap-1 rounded-xl border border-border/70 bg-muted/50 p-1">
            <TabsTrigger value="abilities">Abilities</TabsTrigger>
            <TabsTrigger value="skills">Skills</TabsTrigger>
            <TabsTrigger value="resistances">Defenses</TabsTrigger>
            {data.spells && data.spells.length > 0 && (
              <TabsTrigger value="spells">Spells</TabsTrigger>
            )}
            <TabsTrigger value="background">Background</TabsTrigger>
          </TabsList>

          {/* Abilities Tab */}
          <TabsContent value="abilities" className="min-h-96 space-y-4 pt-4">
            {data.abilityScores && Object.keys(data.abilityScores).length > 0 && (
              <Card className={sectionCardClassName}>
                <CardHeader>
                  <CardTitle className={sectionTitleClassName}>Ability Scores</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {Object.entries(data.abilityScores || {}).map(([ability, score]) => {
                      const scoreValue = String(score);
                      return (
                        <HoverCard key={ability}>
                          <HoverCardTrigger>
                            <div className="cursor-help rounded-xl border border-border/70 bg-muted/30 p-3 transition-colors hover:border-primary/30 hover:bg-muted/50">
                              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                {abilityAbbreviations[ability] || ability}
                              </div>
                              <div className="text-2xl font-bold tabular-nums">{scoreValue}</div>
                              <div className="mt-1 text-xs text-muted-foreground">
                                {ability.charAt(0).toUpperCase() + ability.slice(1)}
                              </div>
                            </div>
                          </HoverCardTrigger>
                          <HoverCardContent className="w-48">
                            <div className="space-y-2">
                              <p className="text-sm font-semibold">
                                {ability.charAt(0).toUpperCase() + ability.slice(1)}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                Score: <span className="font-semibold">{scoreValue}</span>
                              </p>
                              <p className="text-xs text-muted-foreground">
                                Modifier:{" "}
                                <span className="font-semibold">
                                  {Math.floor((Number(score) - 10) / 2) > 0 ? "+" : ""}
                                  {Math.floor((Number(score) - 10) / 2)}
                                </span>
                              </p>
                            </div>
                          </HoverCardContent>
                        </HoverCard>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}

            {data.savingThrows && Object.keys(data.savingThrows).length > 0 && (
              <Card className={sectionCardClassName}>
                <CardHeader>
                  <CardTitle className={sectionTitleClassName}>Saving Throws</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableBody>
                      {Object.entries(data.savingThrows).map(([ability, bonus]) => (
                        <TableRow key={ability} className="border-border/70 hover:bg-muted/50">
                          <TableCell className="font-semibold">
                            {abilityAbbreviations[ability] || ability}
                          </TableCell>
                          <TableCell className="text-right font-bold tabular-nums">
                            {String(bonus)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Skills Tab */}
          <TabsContent value="skills" className="min-h-96 space-y-4 pt-4">
            {data.skills && Object.keys(data.skills).length > 0 && (
              <Card className={sectionCardClassName}>
                <CardHeader>
                  <CardTitle className={sectionTitleClassName}>Skills</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow className="border-border/70">
                        <TableHead>Skill</TableHead>
                        <TableHead className="text-center">Ability</TableHead>
                        <TableHead className="text-right">Bonus</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {Object.entries(data.skills)
                        .sort(([a], [b]) => a.localeCompare(b))
                        .map(([skill, bonus]) => (
                          <TableRow key={skill} className="border-border/70 hover:bg-muted/50">
                            <TableCell className="font-semibold">{skill}</TableCell>
                            <TableCell className="text-center text-sm">
                              {skillAbilityMap[skill] || "—"}
                            </TableCell>
                            <TableCell className="text-right font-bold tabular-nums">
                              {String(bonus)}
                            </TableCell>
                          </TableRow>
                        ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            )}

            {data.languages && data.languages.length > 0 && (
              <Card className={sectionCardClassName}>
                <CardHeader>
                  <CardTitle className={sectionTitleClassName}>Languages</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {data.languages.map((lang) => (
                      <Badge key={lang} variant="secondary">
                        {lang}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {data.weaponProficiencies && data.weaponProficiencies.length > 0 && (
              <Card className={sectionCardClassName}>
                <CardHeader>
                  <CardTitle className={sectionTitleClassName}>Weapon Proficiencies</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {data.weaponProficiencies.map((weapon) => (
                      <Badge key={weapon} variant="outline">
                        {weapon}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {data.armorProficiencies && data.armorProficiencies.length > 0 && (
              <Card className={sectionCardClassName}>
                <CardHeader>
                  <CardTitle className={sectionTitleClassName}>Armor Proficiencies</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {data.armorProficiencies.map((armor) => (
                      <Badge key={armor} variant="outline">
                        {armor}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Resistances Tab */}
          <TabsContent value="resistances" className="min-h-96 space-y-4 pt-4">
            {(data.damageResistances?.length ||
              data.damageImmunities?.length ||
              data.damageVulnerabilities?.length ||
              data.conditionImmunities?.length) && (
              <Card className={sectionCardClassName}>
                <CardHeader>
                  <CardTitle className={sectionTitleClassName}>Damage & Condition</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {data.damageResistances && data.damageResistances.length > 0 && (
                    <div>
                      <h4 className="mb-2 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                        Resistances
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {data.damageResistances.map((resist) => (
                          <Badge
                            key={resist}
                            variant="outline"
                            className="border-emerald-500/25 bg-emerald-500/5 text-emerald-700 dark:text-emerald-300"
                          >
                            {resist}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {data.damageImmunities && data.damageImmunities.length > 0 && (
                    <div>
                      <h4 className="mb-2 text-sm font-semibold text-blue-700 dark:text-blue-300">
                        Immunities
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {data.damageImmunities.map((immunity) => (
                          <Badge
                            key={immunity}
                            variant="outline"
                            className="border-blue-500/25 bg-blue-500/5 text-blue-700 dark:text-blue-300"
                          >
                            {immunity}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {data.damageVulnerabilities && data.damageVulnerabilities.length > 0 && (
                    <div>
                      <h4 className="mb-2 text-sm font-semibold text-rose-700 dark:text-rose-300">
                        Vulnerabilities
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {data.damageVulnerabilities.map((vuln) => (
                          <Badge
                            key={vuln}
                            variant="outline"
                            className="border-rose-500/25 bg-rose-500/5 text-rose-700 dark:text-rose-300"
                          >
                            {vuln}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {data.conditionImmunities && data.conditionImmunities.length > 0 && (
                    <div>
                      <h4 className="mb-2 text-sm font-semibold text-violet-700 dark:text-violet-300">
                        Condition Immunities
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {data.conditionImmunities.map((condition) => (
                          <Badge
                            key={condition}
                            variant="outline"
                            className="border-violet-500/25 bg-violet-500/5 text-violet-700 dark:text-violet-300"
                          >
                            {condition}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {data.senses && Object.keys(data.senses).length > 0 && (
              <Card className={sectionCardClassName}>
                <CardHeader>
                  <CardTitle className={sectionTitleClassName}>Senses</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {Object.entries(data.senses).map(([sense, value]) => (
                    <div
                      key={sense}
                      className="flex items-center justify-between gap-4 border-b border-border/60 py-2 last:border-0"
                    >
                      <span className="capitalize text-foreground">{sense}</span>
                      <span className="font-semibold">{String(value)}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {data.equipment && data.equipment.length > 0 && (
              <Card className={sectionCardClassName}>
                <CardHeader>
                  <CardTitle className={sectionTitleClassName}>Equipment</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {data.equipment.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-sm">
                        <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary/70" />
                        <span className="text-foreground">{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Spells Tab */}
          {data.spells && data.spells.length > 0 && (
            <TabsContent value="spells" className="min-h-96 space-y-4 pt-4">
              <Card className={sectionCardClassName}>
                <CardHeader>
                  <CardTitle className={sectionTitleClassName}>Spells</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {data.spells.map((spell, idx) => (
                      <SpellHoverCard key={idx} spellName={spell}>
                        <Badge
                          variant="outline"
                          className="h-auto cursor-help justify-start border-violet-500/25 bg-violet-500/5 px-3 py-2 text-left text-violet-700 dark:text-violet-300"
                        >
                          {spell}
                        </Badge>
                      </SpellHoverCard>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          )}

          {/* Background Tab */}
          <TabsContent value="background" className="min-h-96 space-y-4 pt-4">
            {(data.personalityTraits || data.ideals || data.bonds || data.flaws) && (
              <Card className={sectionCardClassName}>
                <CardHeader>
                  <CardTitle className={sectionTitleClassName}>Personality & Traits</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {data.personalityTraits && (
                    <div>
                      <h4 className="mb-2 text-sm font-semibold text-primary">
                        Personality Traits
                      </h4>
                      <p className="text-sm text-foreground">{data.personalityTraits}</p>
                    </div>
                  )}

                  {data.ideals && (
                    <div>
                      <h4 className="mb-2 text-sm font-semibold text-primary">Ideals</h4>
                      <p className="text-sm text-foreground">{data.ideals}</p>
                    </div>
                  )}

                  {data.bonds && (
                    <div>
                      <h4 className="mb-2 text-sm font-semibold text-primary">Bonds</h4>
                      <p className="text-sm text-foreground">{data.bonds}</p>
                    </div>
                  )}

                  {data.flaws && (
                    <div>
                      <h4 className="mb-2 text-sm font-semibold text-primary">Flaws</h4>
                      <p className="text-sm text-foreground">{data.flaws}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {data.backstory && (
              <Card className={sectionCardClassName}>
                <CardHeader>
                  <CardTitle className={sectionTitleClassName}>Backstory</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                    {data.backstory}
                  </p>
                </CardContent>
              </Card>
            )}

            {data.classFeatures && data.classFeatures.length > 0 && (
              <Card className={sectionCardClassName}>
                <CardHeader>
                  <CardTitle className={sectionTitleClassName}>Class Features</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 whitespace-pre-wrap text-sm text-foreground">
                    {data.classFeatures.map((feature, idx) => (
                      <p key={idx}>{feature}</p>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {data.additionalNotesField && (
              <Card className={sectionCardClassName}>
                <CardHeader>
                  <CardTitle className={sectionTitleClassName}>Notes</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                    {data.additionalNotesField}
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </TooltipProvider>
  );
}
