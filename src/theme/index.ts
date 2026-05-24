export const appTheme = {
  title: "CSS values",
  colors: {
    canvas: "#000408",
    surface: "#111113",
    surfaceRaised: "#202023",
    surfaceCard: "#232524",
    borderSubtle: "#313132",
    muted: "#787882",
    strong: "#FFFFFF",
    accent: "#FF6871",
    highlight: "#FFC22B",
  },
  typography: {
    family: '"Helvetica Neue", Helvetica, Arial, sans-serif',
    pageHeader: {
      fontSize: "48px",
      fontWeight: 700,
      color: "#FFFFFF",
    },
    cardTitle: {
      fontSize: "24px",
      fontWeight: 700,
      color: "#FFFFFF",
    },
    body: {
      fontSize: "18px",
      fontWeight: 400,
      color: "#FFFFFF",
    },
    mutedBody: {
      fontSize: "18px",
      fontWeight: 400,
      color: "#787882",
    },
    button: {
      fontSize: "18px",
      fontWeight: 400,
      color: "#FF6871",
      textAlign: "center",
    },
    pagination: {
      fontSize: "18px",
      fontWeight: 400,
      color: "#FFFFFF",
    },
  },
  radius: {
    card: "12px",
    pill: "360px",
    pagination: "8px",
  },
  referenceCopy: {
    pageHeader: "Page Header",
    featuredStarship: "CR90 Corvette",
    manufacturer: "Corellian Engineering Corporation",
    passengers: "Passengers: 600",
    note: "I love the design on this one!",
    viewFavorites: "View Favorites",
    pagination: "< Previous 1 2 3 ... Next >",
  },
} as const;

export type AppTheme = typeof appTheme;
