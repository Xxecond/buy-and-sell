import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  heroSlideService,
  type HeroSlidePayload,
} from "@/features/hero/services/hero";

import { queryKeys } from "@/lib/react-query/queryKeys";

// Public homepage slides
export function usePublicHeroSlides() {
  return useQuery({
    queryKey: queryKeys.heroSlides.all,
    queryFn: heroSlideService.getAll,
    staleTime: 5 * 60 * 1000,
  });
}

// Admin slides
export function useHeroSlides() {
  return useQuery({
    queryKey: queryKeys.heroSlides.admin,
    queryFn: heroSlideService.getAdminSlides,
    staleTime: 5 * 60 * 1000,
  });
}

export function useCreateHeroSlide() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: HeroSlidePayload) => heroSlideService.create(payload),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.heroSlides.all,
      });
    },
  });
}

export function useUpdateHeroSlide() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: HeroSlidePayload }) =>
      heroSlideService.update(id, payload),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.heroSlides.all,
      });
    },
  });
}

export function useDeleteHeroSlide() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => heroSlideService.delete(id),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.heroSlides.all,
      });
    },
  });
}
