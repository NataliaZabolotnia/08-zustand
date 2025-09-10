import axios from "axios";
import type { Note, NewNote, NoteTag } from "@/types/note";

interface FetchNotesResponse {
  notes: Note[];
  totalPages: number;
}
const myKey = process.env.NEXT_PUBLIC_NOTEHUB_TOKEN;

const fetchNotesCache = new Map<string, FetchNotesResponse>();

export const fetchNotes = async (
  page: number,
  searchText: string,
  tag?: string
): Promise<FetchNotesResponse> => {
  const params: Record<string, string | number> = {
    page: page < 1 ? 1 : page,
    perPage: 12,
  };

  if (searchText.trim()) {
    params.search = searchText.trim();
  }

  if (tag && tag !== "All") {
    params.tag = tag;
  }

  const cacheKey = JSON.stringify(params);

  if (fetchNotesCache.has(cacheKey)) {
    return fetchNotesCache.get(cacheKey)!;
  }

  try {
    const res = await axios.get<FetchNotesResponse>(
      `https://notehub-public.goit.study/api/notes`,
      {
        params,
        headers: {
          Authorization: `Bearer ${myKey}`,
        },
      }
    );
    fetchNotesCache.set(cacheKey, res.data);
    return res.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response?.status === 429) {
      await new Promise((r) => setTimeout(r, 1500));
      const res = await axios.get<FetchNotesResponse>(
        `https://notehub-public.goit.study/api/notes`,
        {
          params,
          headers: {
            Authorization: `Bearer ${myKey}`,
          },
        }
      );
      fetchNotesCache.set(cacheKey, res.data);
      return res.data;
    }
    throw error;
  }
};

export const deleteNote = async (noteId: string): Promise<Note> => {
  const res = await axios.delete<Note>(
    `https://notehub-public.goit.study/api/notes/${noteId}`,
    {
      headers: {
        Authorization: `Bearer ${myKey}`,
      },
    }
  );
  return res.data;
};

export const fetchNoteById = async (noteId: Note["id"]) => {
  const res = await axios.get<Note>(
    `https://notehub-public.goit.study/api/notes/${noteId}`,
    {
      headers: {
        Authorization: `Bearer ${myKey}`,
      },
    }
  );
  return res.data;
};
let tagsCache: string[] | null = null;

export const getTags = async (): Promise<string[]> => {
  if (tagsCache) return tagsCache;

  const notesRes = await fetchNotes(1, "");
  const uniqueTags = new Set(
    notesRes.notes
      .map((note) => note.tag)
      .filter((tag): tag is NoteTag => typeof tag === "string")
  );
  tagsCache = Array.from(uniqueTags);
  return tagsCache;
};

export type NewNoteData = {
  title: string;
  content: string;
  tag: string;
};
export const createNote = async (data: NewNoteData) => {
  const res = await axios.post<Note>(
    "https://notehub-public.goit.study/api/notes",
    data,
    {
      headers: {
        Authorization: `Bearer ${myKey}`,
      },
    }
  );
  return res.data;
};
