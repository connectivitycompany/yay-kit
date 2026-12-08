/**
 * Colour data for the /colors page. Ramps and 2026 palettes are generated
 * (see @yaykit/tokens/colors.css and themes.css); trend swatches were read
 * from the 2026 S/S card, so their hex values are screen approximations.
 */
export interface RampStep { step: number; hex: string }
export interface Ramp { id: string; name: string; source: string; steps: RampStep[] }
export interface TrendColor { name: string; code: string; hex: string }

export const ramps: Ramp[] = [
  {
    "id": "rosewood",
    "name": "Rosewood",
    "source": "From the rose swatch card, First Blush to Italian Roast.",
    "steps": [
      {
        "step": 25,
        "hex": "#faf6f6"
      },
      {
        "step": 50,
        "hex": "#f4eded"
      },
      {
        "step": 100,
        "hex": "#ecddde"
      },
      {
        "step": 200,
        "hex": "#dcc2c5"
      },
      {
        "step": 300,
        "hex": "#c59a9f"
      },
      {
        "step": 400,
        "hex": "#b27578"
      },
      {
        "step": 500,
        "hex": "#a75d66"
      },
      {
        "step": 600,
        "hex": "#935058"
      },
      {
        "step": 700,
        "hex": "#7f494f"
      },
      {
        "step": 800,
        "hex": "#603339"
      },
      {
        "step": 900,
        "hex": "#462428"
      },
      {
        "step": 950,
        "hex": "#1f1012"
      }
    ]
  },
  {
    "id": "gold",
    "name": "Old Gold",
    "source": "From Old Gold 15-0955.",
    "steps": [
      {
        "step": 25,
        "hex": "#fff9f1"
      },
      {
        "step": 50,
        "hex": "#fff4e1"
      },
      {
        "step": 100,
        "hex": "#ffe8c2"
      },
      {
        "step": 200,
        "hex": "#f7d497"
      },
      {
        "step": 300,
        "hex": "#ebb85a"
      },
      {
        "step": 400,
        "hex": "#e0a41f"
      },
      {
        "step": 500,
        "hex": "#b17f05"
      },
      {
        "step": 600,
        "hex": "#936902"
      },
      {
        "step": 700,
        "hex": "#765401"
      },
      {
        "step": 800,
        "hex": "#5b4001"
      },
      {
        "step": 900,
        "hex": "#412c00"
      },
      {
        "step": 950,
        "hex": "#261800"
      }
    ]
  },
  {
    "id": "coral",
    "name": "Coral",
    "source": "From Coral Rose 16-1349.",
    "steps": [
      {
        "step": 25,
        "hex": "#fef9f7"
      },
      {
        "step": 50,
        "hex": "#fff2ed"
      },
      {
        "step": 100,
        "hex": "#fee5dc"
      },
      {
        "step": 200,
        "hex": "#feccbb"
      },
      {
        "step": 300,
        "hex": "#ffa88a"
      },
      {
        "step": 400,
        "hex": "#f67d52"
      },
      {
        "step": 500,
        "hex": "#e5683a"
      },
      {
        "step": 600,
        "hex": "#be440d"
      },
      {
        "step": 700,
        "hex": "#9b3300"
      },
      {
        "step": 800,
        "hex": "#782500"
      },
      {
        "step": 900,
        "hex": "#571800"
      },
      {
        "step": 950,
        "hex": "#350900"
      }
    ]
  },
  {
    "id": "orchid",
    "name": "Orchid",
    "source": "From Phlox Pink 17-2627.",
    "steps": [
      {
        "step": 25,
        "hex": "#fff8fd"
      },
      {
        "step": 50,
        "hex": "#fff0fa"
      },
      {
        "step": 100,
        "hex": "#ffe1f6"
      },
      {
        "step": 200,
        "hex": "#fdc5ee"
      },
      {
        "step": 300,
        "hex": "#f2a2de"
      },
      {
        "step": 400,
        "hex": "#dc7fc6"
      },
      {
        "step": 500,
        "hex": "#c061ab"
      },
      {
        "step": 600,
        "hex": "#9c4089"
      },
      {
        "step": 700,
        "hex": "#883678"
      },
      {
        "step": 800,
        "hex": "#6b255d"
      },
      {
        "step": 900,
        "hex": "#4d1843"
      },
      {
        "step": 950,
        "hex": "#2f0827"
      }
    ]
  },
  {
    "id": "veronica",
    "name": "Veronica",
    "source": "From Veronica 18-3834.",
    "steps": [
      {
        "step": 25,
        "hex": "#f9faff"
      },
      {
        "step": 50,
        "hex": "#f4f4fe"
      },
      {
        "step": 100,
        "hex": "#e9e9fe"
      },
      {
        "step": 200,
        "hex": "#d5d4ff"
      },
      {
        "step": 300,
        "hex": "#bbbaf6"
      },
      {
        "step": 400,
        "hex": "#9e9ce1"
      },
      {
        "step": 500,
        "hex": "#837fc6"
      },
      {
        "step": 600,
        "hex": "#6c67ad"
      },
      {
        "step": 700,
        "hex": "#56528f"
      },
      {
        "step": 800,
        "hex": "#423e71"
      },
      {
        "step": 900,
        "hex": "#2d2a51"
      },
      {
        "step": 950,
        "hex": "#191632"
      }
    ]
  },
  {
    "id": "matcha",
    "name": "Matcha",
    "source": "From Shadow Lime 13-0319.",
    "steps": [
      {
        "step": 25,
        "hex": "#f8fcf0"
      },
      {
        "step": 50,
        "hex": "#f2f9e4"
      },
      {
        "step": 100,
        "hex": "#e5f1cd"
      },
      {
        "step": 200,
        "hex": "#d0e2a9"
      },
      {
        "step": 300,
        "hex": "#bcd480"
      },
      {
        "step": 400,
        "hex": "#97b14b"
      },
      {
        "step": 500,
        "hex": "#7c9621"
      },
      {
        "step": 600,
        "hex": "#657d04"
      },
      {
        "step": 700,
        "hex": "#516402"
      },
      {
        "step": 800,
        "hex": "#3d4c01"
      },
      {
        "step": 900,
        "hex": "#2a3600"
      },
      {
        "step": 950,
        "hex": "#161e00"
      }
    ]
  },
  {
    "id": "aqua",
    "name": "Aqua",
    "source": "From Bachelor Button 14-4522.",
    "steps": [
      {
        "step": 25,
        "hex": "#f1fdfe"
      },
      {
        "step": 50,
        "hex": "#e7f9fc"
      },
      {
        "step": 100,
        "hex": "#d1f2f8"
      },
      {
        "step": 200,
        "hex": "#afe4ec"
      },
      {
        "step": 300,
        "hex": "#80d0dc"
      },
      {
        "step": 400,
        "hex": "#54b8c7"
      },
      {
        "step": 500,
        "hex": "#259aa9"
      },
      {
        "step": 600,
        "hex": "#04808f"
      },
      {
        "step": 700,
        "hex": "#046773"
      },
      {
        "step": 800,
        "hex": "#034e58"
      },
      {
        "step": 900,
        "hex": "#01373e"
      },
      {
        "step": 950,
        "hex": "#001f24"
      }
    ]
  },
  {
    "id": "mosaic",
    "name": "Mosaic",
    "source": "From Mosaic Blue 18-4528.",
    "steps": [
      {
        "step": 25,
        "hex": "#f4fcff"
      },
      {
        "step": 50,
        "hex": "#e8f8fe"
      },
      {
        "step": 100,
        "hex": "#d5f1fb"
      },
      {
        "step": 200,
        "hex": "#b5e1f2"
      },
      {
        "step": 300,
        "hex": "#8acce4"
      },
      {
        "step": 400,
        "hex": "#61b1cd"
      },
      {
        "step": 500,
        "hex": "#3e95b2"
      },
      {
        "step": 600,
        "hex": "#1f7d99"
      },
      {
        "step": 700,
        "hex": "#00627b"
      },
      {
        "step": 800,
        "hex": "#004d61"
      },
      {
        "step": 900,
        "hex": "#003646"
      },
      {
        "step": 950,
        "hex": "#001f29"
      }
    ]
  },
  {
    "id": "wine",
    "name": "Rose Wine",
    "source": "From Rose Wine 17-1623.",
    "steps": [
      {
        "step": 25,
        "hex": "#fff8fb"
      },
      {
        "step": 50,
        "hex": "#fef1f7"
      },
      {
        "step": 100,
        "hex": "#fbe4ef"
      },
      {
        "step": 200,
        "hex": "#f2cddf"
      },
      {
        "step": 300,
        "hex": "#e3b0c9"
      },
      {
        "step": 400,
        "hex": "#cb90ae"
      },
      {
        "step": 500,
        "hex": "#af7493"
      },
      {
        "step": 600,
        "hex": "#965d7b"
      },
      {
        "step": 700,
        "hex": "#74425d"
      },
      {
        "step": 800,
        "hex": "#5f354c"
      },
      {
        "step": 900,
        "hex": "#442436"
      },
      {
        "step": 950,
        "hex": "#29121e"
      }
    ]
  },
  {
    "id": "clearsky",
    "name": "Clear Sky",
    "source": "From Clear Sky 14-4123.",
    "steps": [
      {
        "step": 25,
        "hex": "#f6fbfe"
      },
      {
        "step": 50,
        "hex": "#ecf7fe"
      },
      {
        "step": 100,
        "hex": "#dbeffa"
      },
      {
        "step": 200,
        "hex": "#bfdff0"
      },
      {
        "step": 300,
        "hex": "#91bfd7"
      },
      {
        "step": 400,
        "hex": "#76adc9"
      },
      {
        "step": 500,
        "hex": "#5892ae"
      },
      {
        "step": 600,
        "hex": "#407995"
      },
      {
        "step": 700,
        "hex": "#2d627a"
      },
      {
        "step": 800,
        "hex": "#1e4b5f"
      },
      {
        "step": 900,
        "hex": "#123544"
      },
      {
        "step": 950,
        "hex": "#051e29"
      }
    ]
  },
  {
    "id": "navy",
    "name": "Navy",
    "source": "From Navy Peony 19-4029.",
    "steps": [
      {
        "step": 25,
        "hex": "#f8faff"
      },
      {
        "step": 50,
        "hex": "#f2f5fd"
      },
      {
        "step": 100,
        "hex": "#e6ebf9"
      },
      {
        "step": 200,
        "hex": "#d0d9ee"
      },
      {
        "step": 300,
        "hex": "#b5c0df"
      },
      {
        "step": 400,
        "hex": "#97a4c7"
      },
      {
        "step": 500,
        "hex": "#7b88ac"
      },
      {
        "step": 600,
        "hex": "#647193"
      },
      {
        "step": 700,
        "hex": "#4f5a78"
      },
      {
        "step": 800,
        "hex": "#3b445d"
      },
      {
        "step": 900,
        "hex": "#242b3e"
      },
      {
        "step": 950,
        "hex": "#151a28"
      }
    ]
  },
  {
    "id": "sand",
    "name": "Sand",
    "source": "From Birch 13-0905. A warm neutral for text, lines and backgrounds.",
    "steps": [
      {
        "step": 25,
        "hex": "#fbfaf9"
      },
      {
        "step": 50,
        "hex": "#f6f5f3"
      },
      {
        "step": 100,
        "hex": "#edebe8"
      },
      {
        "step": 200,
        "hex": "#dcd8d4"
      },
      {
        "step": 300,
        "hex": "#cdc8c2"
      },
      {
        "step": 400,
        "hex": "#a9a49d"
      },
      {
        "step": 500,
        "hex": "#8e8881"
      },
      {
        "step": 600,
        "hex": "#76716a"
      },
      {
        "step": 700,
        "hex": "#5f5a54"
      },
      {
        "step": 800,
        "hex": "#48443f"
      },
      {
        "step": 900,
        "hex": "#33302c"
      },
      {
        "step": 950,
        "hex": "#1c1a17"
      }
    ]
  },
  {
    "id": "lagoon",
    "name": "Lagoon",
    "source": "A teal close to WGSN \u00d7 Coloro's Transformative Teal (our approximation).",
    "steps": [
      {
        "step": 25,
        "hex": "#f3fcfc"
      },
      {
        "step": 50,
        "hex": "#e9f9f8"
      },
      {
        "step": 100,
        "hex": "#d7f2f0"
      },
      {
        "step": 200,
        "hex": "#b8e3e0"
      },
      {
        "step": 300,
        "hex": "#8fcfcb"
      },
      {
        "step": 400,
        "hex": "#67b4b0"
      },
      {
        "step": 500,
        "hex": "#459995"
      },
      {
        "step": 600,
        "hex": "#29817d"
      },
      {
        "step": 700,
        "hex": "#1f6f6c"
      },
      {
        "step": 800,
        "hex": "#06504e"
      },
      {
        "step": 900,
        "hex": "#013937"
      },
      {
        "step": 950,
        "hex": "#00201f"
      }
    ]
  }
];

export const trendGroups: { group: string; colors: TrendColor[] }[] = [
  {
    "group": "Pastel",
    "colors": [
      {
        "name": "Slightly Pink",
        "code": "11-0607",
        "hex": "#f2efea"
      },
      {
        "name": "Pale Banana",
        "code": "12-0824",
        "hex": "#fae48e"
      },
      {
        "name": "Cornsilk",
        "code": "13-0932",
        "hex": "#e0c37f"
      },
      {
        "name": "Tofu",
        "code": "11-4801",
        "hex": "#e9e0d7"
      },
      {
        "name": "Opal Blue",
        "code": "12-5406",
        "hex": "#b9ddcf"
      },
      {
        "name": "Clear Sky",
        "code": "14-4123",
        "hex": "#91bfd7"
      }
    ]
  },
  {
    "group": "Highly saturated",
    "colors": [
      {
        "name": "Old Gold",
        "code": "15-0955",
        "hex": "#e0a41f"
      },
      {
        "name": "Coral Rose",
        "code": "16-1349",
        "hex": "#e5683a"
      },
      {
        "name": "Phlox Pink",
        "code": "17-2627",
        "hex": "#9c4089"
      },
      {
        "name": "Veronica",
        "code": "18-3834",
        "hex": "#423e71"
      },
      {
        "name": "Shadow Lime",
        "code": "13-0319",
        "hex": "#bcd480"
      },
      {
        "name": "Bachelor Button",
        "code": "14-4522",
        "hex": "#54b8c7"
      },
      {
        "name": "Mosaic Blue",
        "code": "18-4528",
        "hex": "#00627b"
      },
      {
        "name": "Rose Wine",
        "code": "17-1623",
        "hex": "#74425d"
      }
    ]
  },
  {
    "group": "Neutral",
    "colors": [
      {
        "name": "Birch",
        "code": "13-0905",
        "hex": "#cdc8c2"
      },
      {
        "name": "Gray Flannel",
        "code": "17-4016",
        "hex": "#636363"
      },
      {
        "name": "Gargoyle",
        "code": "18-0503",
        "hex": "#454648"
      },
      {
        "name": "Pecan Pie",
        "code": "19-1125",
        "hex": "#543b36"
      },
      {
        "name": "Corsair",
        "code": "19-4329",
        "hex": "#062738"
      },
      {
        "name": "Navy Peony",
        "code": "19-4029",
        "hex": "#242b3e"
      }
    ]
  }
];

export const coloursOfTheYear = [
  { name: "Cloud Dancer", by: "Pantone Color of the Year 2026", code: "PANTONE 11-4201", hex: "#f0eee9", note: "A soft, airy white — the first white Pantone has picked." },
  { name: "Transformative Teal", by: "WGSN × Coloro Colour of the Year 2026", code: "Coloro 092-37-14", hex: "#1f6f6c", note: "A blue-green. The hex is our approximation; the official reference is the Coloro code." },
];

export type PaletteRoles = Record<"canvas" | "surface" | "sunken" | "line" | "fg" | "muted" | "primary" | "on_primary" | "accent" | "on_accent" | "success" | "on_success" | "danger" | "on_danger" | "focus", string>;

export const palettes2026: { id: string; name: string; blurb: string; light: PaletteRoles; dark: PaletteRoles }[] = [
  { id: "sage", name: "Sage", blurb: "Sage white, ink and olive with burgundy and teal. The site default.", light: {"canvas": "#f4f5f2", "surface": "#fffffd", "sunken": "#e9ece6", "line": "#d6dad4", "fg": "#121412", "muted": "#5e655e", "primary": "#4d6b00", "on_primary": "#ffffff", "accent": "#7b2d3b", "on_accent": "#ffffff", "success": "#1f6f6c", "on_success": "#ffffff", "danger": "#b3261e", "on_danger": "#ffffff", "focus": "#7b2d3b"}, dark: {"canvas": "#111312", "surface": "#1a1d1b", "sunken": "#0b0c0b", "line": "#2f3430", "fg": "#e9ece6", "muted": "#9aa19a", "primary": "#c6f432", "on_primary": "#141615", "accent": "#e8a0ae", "on_accent": "#141615", "success": "#8fcfcb", "on_success": "#141615", "danger": "#ff8a7a", "on_danger": "#141615", "focus": "#e8a0ae"} },
  { id: "rosewood", name: "Rosewood", blurb: "Blush and burgundy with old gold and teal.", light: {"canvas": "#faf6f6", "surface": "#ffffff", "sunken": "#f4eded", "line": "#e5d3d5", "fg": "#1f1012", "muted": "#6e4b50", "primary": "#935058", "on_primary": "#ffffff", "accent": "#e0a41f", "on_accent": "#1f1012", "success": "#1f6f6c", "on_success": "#ffffff", "danger": "#be440d", "on_danger": "#ffffff", "focus": "#6c67ad"}, dark: {"canvas": "#1f1012", "surface": "#2b181b", "sunken": "#160b0d", "line": "#4a2a2f", "fg": "#f4eded", "muted": "#c9a7ab", "primary": "#d4a3a8", "on_primary": "#1f1012", "accent": "#ebb85a", "on_accent": "#1f1012", "success": "#8fcfcb", "on_success": "#1f1012", "danger": "#ffa88a", "on_danger": "#1f1012", "focus": "#bbbaf6"} },
  { id: "spring", name: "Spring 26", blurb: "Cloud Dancer, pale banana and veronica on navy.", light: {"canvas": "#f0eee9", "surface": "#ffffff", "sunken": "#e9e0d7", "line": "#d6d0c8", "fg": "#242b3e", "muted": "#4f5a78", "primary": "#423e71", "on_primary": "#ffffff", "accent": "#fae48e", "on_accent": "#242b3e", "success": "#1f6f6c", "on_success": "#ffffff", "danger": "#be440d", "on_danger": "#ffffff", "focus": "#1f7d99"}, dark: {"canvas": "#151a28", "surface": "#1d2335", "sunken": "#0e121c", "line": "#3b445d", "fg": "#f0eee9", "muted": "#b5c0df", "primary": "#bbbaf6", "on_primary": "#151a28", "accent": "#fae48e", "on_accent": "#151a28", "success": "#8fcfcb", "on_success": "#151a28", "danger": "#ffa88a", "on_danger": "#151a28", "focus": "#91bfd7"} },
  { id: "vivid", name: "Vivid 26", blurb: "Phlox pink, old gold and lime on corsair.", light: {"canvas": "#f2efea", "surface": "#ffffff", "sunken": "#e9e0d7", "line": "#dcd4ca", "fg": "#062738", "muted": "#3f5866", "primary": "#9c4089", "on_primary": "#ffffff", "accent": "#e0a41f", "on_accent": "#062738", "success": "#516402", "on_success": "#ffffff", "danger": "#be440d", "on_danger": "#ffffff", "focus": "#046773"}, dark: {"canvas": "#071a24", "surface": "#0d2633", "sunken": "#04121a", "line": "#1e3d4b", "fg": "#f2efea", "muted": "#a7bfca", "primary": "#f2a2de", "on_primary": "#071a24", "accent": "#ebb85a", "on_accent": "#071a24", "success": "#bcd480", "on_success": "#071a24", "danger": "#ffa88a", "on_danger": "#071a24", "focus": "#80d0dc"} },
  { id: "earth", name: "Earth 26", blurb: "Tofu, birch and pecan pie with cornsilk.", light: {"canvas": "#f3eee8", "surface": "#fbfaf9", "sunken": "#e9e0d7", "line": "#d8d1c8", "fg": "#2b211e", "muted": "#6a5f58", "primary": "#543b36", "on_primary": "#ffffff", "accent": "#e0c37f", "on_accent": "#2b211e", "success": "#00627b", "on_success": "#ffffff", "danger": "#9b3300", "on_danger": "#ffffff", "focus": "#1f7d99"}, dark: {"canvas": "#1c1a17", "surface": "#26231f", "sunken": "#12110f", "line": "#48443f", "fg": "#f0eee9", "muted": "#b3ada6", "primary": "#e0c37f", "on_primary": "#1c1a17", "accent": "#ebb85a", "on_accent": "#1c1a17", "success": "#80d0dc", "on_success": "#1c1a17", "danger": "#ffa88a", "on_danger": "#1c1a17", "focus": "#91bfd7"} }
];

/** WCAG contrast ratio between two hex colours. */
export const contrast = (a: string, b: string): number => {
  const lum = (h: string) => {
    const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
  };
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m) as [number, number];
  return (x + 0.05) / (y + 0.05);
};

/** The text colour that reads best on a swatch, with its ratio and WCAG grade. */
export const bestText = (hex: string) => {
  const white = contrast(hex, "#ffffff");
  const ink = contrast(hex, "#1f1012");
  const on = white >= ink ? "#ffffff" : "#1f1012";
  const ratio = Math.max(white, ink);
  return { on, ratio, grade: ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : ratio >= 3 ? "AA large" : "" };
};
