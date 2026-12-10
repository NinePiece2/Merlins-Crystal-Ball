"use client";

import React, { useState } from "react";
import Image from "next/image";
import { motion, type Variants } from "framer-motion";
import { Character, CharacterLevel } from "@/lib/db/schema";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Trash2, ExternalLink, Plus, Edit, Eye, Sparkles } from "lucide-react";
import { CharacterSheetViewerDialog } from "@/components/character-sheet-viewer-dialog";
import { useReducedMotionPreference } from "@/components/theme-provider";

const gridVariants: Variants = {
  hidden: {},
  visible: {
    transition: { delayChildren: 0.1, staggerChildren: 0.12 },
  },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 24, scale: 0.96 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

export interface CharacterWithLevels extends Character {
  levels: CharacterLevel[];
}

interface CharacterGridProps {
  characters: CharacterWithLevels[];
  onAddLevel: (characterId: string) => void;
  onDeleteCharacter: (characterId: string) => void;
  onDeleteLevel?: (characterId: string, level: number) => void;
  onSelectLevel: (characterId: string, level: number) => void;
  onEditCharacter?: (character: CharacterWithLevels) => void;
}

export function CharacterGrid({
  characters,
  onAddLevel,
  onDeleteCharacter,
  onDeleteLevel,
  onSelectLevel,
  onEditCharacter,
}: CharacterGridProps) {
  const prefersReducedMotion = useReducedMotionPreference();
  const [viewerOpen, setViewerOpen] = useState(false);
  const [selectedCharacterId, setSelectedCharacterId] = useState<string | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<number | null>(null);
  const [selectedCharacterName, setSelectedCharacterName] = useState<string>("");

  const handleViewLevel = (characterId: string, level: number, characterName: string) => {
    setSelectedCharacterId(characterId);
    setSelectedLevel(level);
    setSelectedCharacterName(characterName);
    setViewerOpen(true);
  };

  if (characters.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border/90 bg-card/35 px-6 py-12 text-center sm:py-16">
        <div className="mx-auto mb-5 grid size-12 place-items-center rounded-2xl border border-primary/20 bg-primary/10 text-primary">
          <Sparkles className="size-5" aria-hidden="true" />
        </div>
        <h2 className="text-xl font-semibold tracking-tight">Your party is waiting</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          Create your first character to start collecting sheets, tracking levels, and getting ready
          for your next campaign.
        </p>
      </div>
    );
  }

  return (
    <>
      <motion.div
        variants={gridVariants}
        initial={prefersReducedMotion ? false : "hidden"}
        animate="visible"
        className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
      >
        {characters.map((character) => (
          <motion.div
            key={character.id}
            variants={cardVariants}
            whileHover={prefersReducedMotion ? undefined : { y: -8, scale: 1.015 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.975 }}
            transition={{ type: "spring", stiffness: 280, damping: 22 }}
            className="h-full"
          >
            <Card className="h-full overflow-hidden border border-border/70 bg-card/80 shadow-sm transition-all duration-200 hover:border-primary/30 hover:shadow-xl hover:shadow-black/10">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold tracking-tight">{character.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {character.race} {character.class}
                    </p>
                  </div>
                  <HoverCard>
                    <HoverCardTrigger>
                      <div className="cursor-pointer">
                        <Avatar className="w-16 h-16 ring-2 ring-background shadow-lg">
                          <AvatarImage
                            src={character.profileImage || undefined}
                            alt={character.name}
                            className="object-cover"
                          />
                          <AvatarFallback className="text-xs font-semibold">
                            {character.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")
                              .toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                      </div>
                    </HoverCardTrigger>
                    <HoverCardContent className="w-64">
                      <div className="space-y-2">
                        {character.profileImage && (
                          <div className="relative w-full h-40 rounded-md overflow-hidden">
                            <Image
                              src={character.profileImage}
                              alt={`${character.name} profile`}
                              fill
                              className="object-cover"
                            />
                          </div>
                        )}
                        <div>
                          <h4 className="font-semibold text-sm">{character.name}</h4>
                          <p className="text-xs text-muted-foreground">
                            {character.race} {character.class}
                          </p>
                        </div>
                      </div>
                    </HoverCardContent>
                  </HoverCard>
                </div>

                {character.background && (
                  <p className="text-sm text-muted-foreground mb-4">{character.background}</p>
                )}

                {/* Levels Section */}
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="text-sm font-semibold">Levels</h4>
                    <Badge variant="outline">{character.levels.length}</Badge>
                  </div>

                  {character.levels.length > 0 ? (
                    <ScrollArea className={character.levels.length > 4 ? "h-48" : "h-auto"}>
                      <div className={`space-y-2 ${character.levels.length > 4 ? "pr-4" : ""}`}>
                        {character.levels
                          .sort((a, b) => b.level - a.level)
                          .map((level) => (
                            <div
                              key={level.id}
                              className="flex justify-between items-center rounded-lg border border-border/50 bg-muted/35 p-2 text-sm transition-colors hover:bg-muted/70"
                            >
                              <span>Level {level.level}</span>
                              <div className="flex gap-1">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  title="View character sheet"
                                  onClick={() =>
                                    handleViewLevel(character.id, level.level, character.name)
                                  }
                                >
                                  <Eye className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => onSelectLevel(character.id, level.level)}
                                >
                                  <ExternalLink className="w-4 h-4" />
                                </Button>
                                {onDeleteLevel && (
                                  <AlertDialog>
                                    <AlertDialogTrigger
                                      render={
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          className="text-red-600"
                                          aria-label={`Delete level ${level.level}`}
                                        >
                                          <Trash2 className="w-4 h-4" />
                                        </Button>
                                      }
                                    />
                                    <AlertDialogContent>
                                      <AlertDialogHeader>
                                        <AlertDialogTitle>
                                          Delete Level {level.level}
                                        </AlertDialogTitle>
                                        <AlertDialogDescription>
                                          Are you sure you want to delete Level {level.level} for{" "}
                                          {character.name}? This action cannot be undone.
                                        </AlertDialogDescription>
                                      </AlertDialogHeader>
                                      <AlertDialogAction
                                        onClick={() => onDeleteLevel(character.id, level.level)}
                                      >
                                        Delete
                                      </AlertDialogAction>
                                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    </AlertDialogContent>
                                  </AlertDialog>
                                )}
                              </div>
                            </div>
                          ))}
                      </div>
                    </ScrollArea>
                  ) : (
                    <p className="text-sm text-muted-foreground">No levels uploaded yet</p>
                  )}

                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full mt-2"
                    onClick={() => onAddLevel(character.id)}
                  >
                    <Plus className="w-4 h-4 mr-1" /> Add Level
                  </Button>
                </div>

                <div className="flex gap-2">
                  {onEditCharacter && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => onEditCharacter(character)}
                    >
                      <Edit className="w-4 h-4 mr-2" /> Edit
                    </Button>
                  )}
                  <AlertDialog>
                    <AlertDialogTrigger
                      render={
                        <Button
                          variant="destructive"
                          size="sm"
                          className={onEditCharacter ? "flex-1" : "w-full"}
                        >
                          <Trash2 className="w-4 h-4 mr-2" /> Delete
                        </Button>
                      }
                    />
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Character</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete {character.name}? This action cannot be
                          undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogAction onClick={() => onDeleteCharacter(character.id)}>
                        Delete
                      </AlertDialogAction>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {selectedCharacterId && selectedLevel && (
        <CharacterSheetViewerDialog
          isOpen={viewerOpen}
          characterId={selectedCharacterId}
          level={selectedLevel}
          characterName={selectedCharacterName}
          onOpenChange={setViewerOpen}
        />
      )}
    </>
  );
}
