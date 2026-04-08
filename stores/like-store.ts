"use client";

import { create } from "zustand";

type LikeState = {
  items: Record<string, { liked: boolean; likeCount: number }>;
  initialize: (postId: string, liked: boolean, likeCount: number) => void;
  toggleLocal: (postId: string) => { liked: boolean; likeCount: number } | null;
  setFromServer: (postId: string, liked: boolean, likeCount: number) => void;
};

export const useLikeStore = create<LikeState>((set, get) => ({
  items: {},
  initialize: (postId, liked, likeCount) => {
    const current = get().items[postId];
    if (current) {
      return;
    }

    set((state) => ({
      items: {
        ...state.items,
        [postId]: { liked, likeCount },
      },
    }));
  },
  toggleLocal: (postId) => {
    const current = get().items[postId];
    if (!current) {
      return null;
    }

    const next = {
      liked: !current.liked,
      likeCount: current.liked ? Math.max(current.likeCount - 1, 0) : current.likeCount + 1,
    };

    set((state) => ({
      items: {
        ...state.items,
        [postId]: next,
      },
    }));

    return next;
  },
  setFromServer: (postId, liked, likeCount) => {
    set((state) => ({
      items: {
        ...state.items,
        [postId]: { liked, likeCount },
      },
    }));
  },
}));
