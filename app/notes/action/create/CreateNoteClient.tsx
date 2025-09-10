"use client";

import { useEffect } from "react";
import { useNoteDraftStore } from "@/lib/store/noteStore";
import NoteForm from "@/components/NoteForm/NoteForm";

export default function CreateNoteClient() {
  const clearDraft = useNoteDraftStore((state) => state.clearDraft);

  useEffect(() => {
    clearDraft();
  }, []);

  return <NoteForm />;
}
