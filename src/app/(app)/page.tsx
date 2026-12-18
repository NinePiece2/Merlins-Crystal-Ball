"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { CharacterFormDialog } from "@/components/character-form-dialog";
import { CharacterEditDialog } from "@/components/character-edit-dialog";
import { CharacterGrid, type CharacterWithLevels } from "@/components/character-grid";
import { FileUpload } from "@/components/file-upload";
import { Plus, Sparkles } from "lucide-react";
import { useReducedMotionPreference } from "@/components/theme-provider";

export default function HomePage() {
  const prefersReducedMotion = useReducedMotionPreference();
  const [characters, setCharacters] = useState<CharacterWithLevels[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [selectedCharacter, setSelectedCharacter] = useState<CharacterWithLevels | null>(null);
  const [showLevelUpload, setShowLevelUpload] = useState(false);
  const [selectedCharacterId, setSelectedCharacterId] = useState<string | null>(null);
  const [uploadingLevels, setUploadingLevels] = useState<Set<string>>(new Set());
  const totalSheets = characters.reduce((total, character) => total + character.levels.length, 0);

  const fetchCharacters = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/characters");
      if (!response.ok) throw new Error("Failed to fetch characters");
      const data = await response.json();
      setCharacters(data);
    } catch (error) {
      console.error("Error fetching characters:", error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch characters on mount
  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void fetchCharacters();
    }, 0);

    return () => window.clearTimeout(timeout);
  }, []);

  const handleCreateCharacter = async (formData: {
    name: string;
    profileImage?: File;
    campaignId?: string;
  }) => {
    try {
      const data = new FormData();
      data.append("name", formData.name);
      if (formData.profileImage) {
        data.append("profileImage", formData.profileImage);
      }
      if (formData.campaignId) {
        data.append("campaignId", formData.campaignId);
      }

      const response = await fetch("/api/characters", {
        method: "POST",
        body: data,
      });

      if (!response.ok) throw new Error("Failed to create character");

      await fetchCharacters();
      setShowForm(false);
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new Error(error.message || "Failed to create character");
      }
      throw new Error("Failed to create character");
    }
  };

  const handleDeleteCharacter = async (characterId: string) => {
    try {
      const response = await fetch(`/api/characters/${characterId}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete character");
      await fetchCharacters();
    } catch (error) {
      console.error("Error deleting character:", error);
    }
  };

  const handleUploadLevel = async (characterId: string, file: File, level: number) => {
    try {
      setUploadingLevels((prev) => new Set([...prev, characterId]));

      const formData = new FormData();
      formData.append("file", file);
      formData.append("level", level.toString());

      const response = await fetch(`/api/characters/${characterId}/levels`, {
        method: "POST",
        body: formData,
      } as RequestInit);

      if (!response.ok) throw new Error("Failed to upload level");

      // Close dialog first before fetching new data
      setShowLevelUpload(false);
      setSelectedCharacterId(null);

      // Fetch characters after dialog is closed
      await fetchCharacters();
    } catch (error: unknown) {
      const errorMsg = error instanceof Error ? error.message : "Failed to upload level";
      throw new Error(errorMsg);
    } finally {
      setUploadingLevels((prev) => {
        const newSet = new Set(prev);
        newSet.delete(characterId);
        return newSet;
      });
    }
  };

  const handleSelectLevel = (characterId: string, level: number) => {
    // Open the PDF in a new window with the browser's PDF viewer
    window.open(`/api/characters/${characterId}/levels/${level}/pdf`, "_blank");
  };

  const handleDeleteLevel = async (characterId: string, level: number) => {
    try {
      const response = await fetch(`/api/characters/${characterId}/levels/${level}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete level");

      await fetchCharacters();
    } catch (error: unknown) {
      const errorMsg = error instanceof Error ? error.message : "Failed to delete level";
      console.error("Error deleting level:", errorMsg);
    }
  };

  const getDefaultLevel = (chars: CharacterWithLevels[], characterId: string | null): number => {
    if (!characterId) return 1;
    const character = chars.find((c) => c.id === characterId);
    if (!character || !character.levels || character.levels.length === 0) return 1;

    // Find the highest level
    const maxLevel = Math.max(...character.levels.map((l: { level: number }) => l.level));

    // Return next level, capped at 20
    return Math.min(maxLevel + 1, 20);
  };

  return (
    <div className="dot-grid-bg relative min-h-[calc(100vh-60px)] overflow-hidden bg-background">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[34rem] bg-[radial-gradient(ellipse_at_top,color-mix(in_oklch,var(--color-primary)_12%,transparent),transparent_65%)]"
      />
      <div className="relative mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 md:space-y-10 md:py-12 lg:px-8">
        <motion.section
          initial={prefersReducedMotion ? false : { opacity: 0, y: 28, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.65, ease: "easeOut" }}
          className="relative overflow-hidden rounded-3xl border border-border/80 bg-card/65 px-6 py-8 shadow-2xl shadow-black/10 backdrop-blur-sm sm:px-8 md:px-10 md:py-10"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-32 size-80 rounded-full bg-primary/10 blur-3xl"
          />
          <div className="relative flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/8 px-3 py-1.5 text-xs font-medium tracking-wide text-primary">
                <Sparkles className="size-3.5" aria-hidden="true" />
                YOUR ADVENTURE, ORGANIZED
              </div>
              <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
                Your characters,
                <br className="hidden sm:block" /> ready for the next chapter.
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Keep every hero and character sheet close at hand, from the first session to the
                final encounter.
              </p>
              <div className="mt-7 flex items-center gap-8 border-t border-border/70 pt-5">
                <div>
                  <p className="text-2xl font-semibold tracking-tight">{characters.length}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">Characters</p>
                </div>
                <div className="h-8 w-px bg-border/80" />
                <div>
                  <p className="text-2xl font-semibold tracking-tight">{totalSheets}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">Level sheets</p>
                </div>
              </div>
            </div>
            <motion.div
              className="shrink-0"
              whileHover={prefersReducedMotion ? undefined : { y: -3, scale: 1.02 }}
              whileTap={prefersReducedMotion ? undefined : { y: 0, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 420, damping: 24 }}
            >
              <Button
                onClick={() => setShowForm(true)}
                size="lg"
                className="group/new-character h-11 gap-2 rounded-xl px-5 shadow-lg shadow-primary/15"
              >
                <motion.span
                  aria-hidden="true"
                  className="inline-flex"
                  whileHover={prefersReducedMotion ? undefined : { rotate: 90, scale: 1.08 }}
                  transition={{ type: "spring", stiffness: 500, damping: 22 }}
                >
                  <Plus className="size-4" />
                </motion.span>
                New character
              </Button>
            </motion.div>
          </div>
        </motion.section>

        <CharacterFormDialog
          open={showForm}
          onOpenChange={setShowForm}
          onSubmit={handleCreateCharacter}
        />

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Spinner className="w-8 h-8 mx-auto" />
          </div>
        ) : (
          <>
            <CharacterGrid
              characters={characters}
              onAddLevel={(characterId) => {
                setSelectedCharacterId(characterId);
                setShowLevelUpload(true);
              }}
              onDeleteCharacter={handleDeleteCharacter}
              onDeleteLevel={handleDeleteLevel}
              onSelectLevel={handleSelectLevel}
              onEditCharacter={(character) => {
                setSelectedCharacter(character);
                setShowEditDialog(true);
              }}
            />

            <FileUpload
              key={`${selectedCharacterId ?? "none"}-${showLevelUpload ? "open" : "closed"}-${getDefaultLevel(characters, selectedCharacterId)}`}
              open={showLevelUpload}
              onOpenChange={setShowLevelUpload}
              onUpload={(file, level) => handleUploadLevel(selectedCharacterId || "", file, level)}
              isLoading={selectedCharacterId ? uploadingLevels.has(selectedCharacterId) : false}
              defaultLevel={getDefaultLevel(characters, selectedCharacterId)}
              existingLevels={
                selectedCharacterId
                  ? characters
                      .find((c) => c.id === selectedCharacterId)
                      ?.levels.map((l) => l.level) || []
                  : []
              }
            />
          </>
        )}
      </div>

      <CharacterEditDialog
        key={`${selectedCharacter?.id ?? "none"}-${showEditDialog ? "open" : "closed"}`}
        open={showEditDialog}
        character={selectedCharacter}
        onOpenChange={setShowEditDialog}
        onSave={async (data) => {
          if (!selectedCharacter) return;

          try {
            const formData = new FormData();
            formData.append("name", data.name);
            if (data.profileImage) {
              formData.append("profileImage", data.profileImage);
            }

            const response = await fetch(`/api/characters/${selectedCharacter.id}`, {
              method: "PATCH",
              body: formData,
            });

            if (!response.ok) throw new Error("Failed to update character");

            await fetchCharacters();
            setShowEditDialog(false);
            setSelectedCharacter(null);
          } catch (error) {
            console.error("Error updating character:", error);
            throw error;
          }
        }}
      />
    </div>
  );
}
