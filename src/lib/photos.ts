// Photos Unsplash (licence Unsplash) choisies pour le site.
// Chaque photo a été vérifiée visuellement avant d'être retenue.
function unsplash(id: string, width: number) {
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=80`;
}

export const photos = {
  academy: {
    src: unsplash("1655720348590-c739c860beed", 1200),
    alt: "Des étudiants assis ensemble en plein air, ordinateurs portables ouverts, échangent en souriant",
  },
  build: {
    src: unsplash("1739298061707-cefee19941b7", 1400),
    alt: "Une équipe travaille autour d’une table de réunion avec des ordinateurs portables",
  },
  opportunities: {
    src: unsplash("1653566031535-bcf33e1c2893", 1200),
    alt: "Trois professionnels échangent autour d’ordinateurs lors d’une réunion de travail",
  },
  community: {
    src: unsplash("1739302750702-e26a61113758", 1200),
    alt: "Trois personnes regardent ensemble un ordinateur portable et discutent d’un projet",
  },
  coding: {
    src: unsplash("1604933762021-54a5858c9832", 1100),
    alt: "Une jeune femme concentrée travaille sur son ordinateur portable",
  },
} as const;
