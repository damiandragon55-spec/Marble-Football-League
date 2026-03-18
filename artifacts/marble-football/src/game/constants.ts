import type { TeamColor } from "./types";

export const FIELD_WIDTH = 900;
export const FIELD_HEIGHT = 500;
export const GOAL_WIDTH = 12;
export const GOAL_HEIGHT = 140;
export const MARBLE_RADIUS = 10;
export const BALL_RADIUS = 12;
export const MARBLES_PER_TEAM = 11;
export const MATCH_DURATION = 90;
export const FRICTION = 0.992;
export const BALL_FRICTION = 0.995;
export const MARBLE_SPEED = 2.5;
export const KICK_FORCE = 6;
export const WALL_BOUNCE = 1.0;
export const MARBLE_BOUNCE = 1.0;
export const BALL_MARBLE_BOUNCE = 1.0;
export const GOAL_FLASH_DURATION = 60;

export type TeamMode = "marbles" | "countries" | "champions";

export interface TeamDef {
  name: string;
  fill: string;
  stroke: string;
  label?: string;
  flag?: string;
  players?: string[];
}

export const MARBLE_TEAMS: TeamDef[] = [
  { name: "Red", fill: "#EF4444", stroke: "#B91C1C" },
  { name: "Blue", fill: "#3B82F6", stroke: "#1D4ED8" },
  { name: "Green", fill: "#22C55E", stroke: "#15803D" },
  { name: "Yellow", fill: "#EAB308", stroke: "#A16207" },
  { name: "Purple", fill: "#A855F7", stroke: "#7E22CE" },
  { name: "Orange", fill: "#F97316", stroke: "#C2410C" },
  { name: "Pink", fill: "#EC4899", stroke: "#BE185D" },
  { name: "Cyan", fill: "#06B6D4", stroke: "#0E7490" },
  { name: "Lime", fill: "#84CC16", stroke: "#4D7C0F" },
  { name: "Grey", fill: "#9CA3AF", stroke: "#6B7280" },
  { name: "Teal", fill: "#14B8A6", stroke: "#0F766E" },
  { name: "White", fill: "#F0F0F0", stroke: "#CCCCCC" },
  { name: "Brown", fill: "#A0522D", stroke: "#6B3410" },
  { name: "Magenta", fill: "#FF00FF", stroke: "#CC00CC" },
  { name: "Sky", fill: "#0EA5E9", stroke: "#0369A1" },
  { name: "Black", fill: "#333333", stroke: "#111111" },
];

export const COUNTRY_TEAMS: TeamDef[] = [
  { name: "Brazil", fill: "#009739", stroke: "#006400", flag: "🇧🇷", players: [
    "Alisson", "Militão", "Marquinhos", "Gabriel", "Danilo", "Casemiro", "Paquetá", "Bruno G.", "Vinícius Jr", "Rodrygo", "Raphinha",
  ]},
  { name: "Germany", fill: "#1a1a1a", stroke: "#000000", flag: "🇩🇪", players: [
    "Neuer", "Kimmich", "Rüdiger", "Schlotterbeck", "Raum", "Kroos", "Gündoğan", "Musiala", "Sané", "Havertz", "Wirtz",
  ]},
  { name: "Argentina", fill: "#6CACE4", stroke: "#4A90D9", flag: "🇦🇷", players: [
    "E. Martínez", "Molina", "Romero", "Otamendi", "Tagliafico", "De Paul", "E. Fernández", "Mac Allister", "Messi", "Álvarez", "Di María",
  ]},
  { name: "France", fill: "#002395", stroke: "#001860", flag: "🇫🇷", players: [
    "Maignan", "Koundé", "Upamecano", "Saliba", "T. Hernández", "Tchouaméni", "Kanté", "Griezmann", "Dembélé", "Mbappé", "Thuram",
  ]},
  { name: "Spain", fill: "#C60B1E", stroke: "#9A0000", flag: "🇪🇸", players: [
    "Unai Simón", "Carvajal", "Le Normand", "Laporte", "Cucurella", "Rodri", "Pedri", "Olmo", "Yamal", "Morata", "Nico Williams",
  ]},
  { name: "England", fill: "#FFFFFF", stroke: "#CCCCCC", flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", players: [
    "Pickford", "Walker", "Stones", "Guehi", "Shaw", "Rice", "Bellingham", "Foden", "Saka", "Palmer", "Kane",
  ]},
  { name: "Italy", fill: "#0066B2", stroke: "#003D6B", flag: "🇮🇹", players: [
    "Donnarumma", "Di Lorenzo", "Bastoni", "Bonucci", "Dimarco", "Barella", "Jorginho", "Pellegrini", "Chiesa", "Raspadori", "Retegui",
  ]},
  { name: "Portugal", fill: "#E42518", stroke: "#B01C12", flag: "🇵🇹", players: [
    "Diogo Costa", "Cancelo", "Pepe", "Rúben Dias", "Mendes", "Vitinha", "Bruno", "B. Silva", "Leão", "Ronaldo", "Félix",
  ]},
  { name: "Netherlands", fill: "#FF6600", stroke: "#CC5200", flag: "🇳🇱", players: [
    "Verbruggen", "Dumfries", "De Vrij", "Van Dijk", "Aké", "Schouten", "Reijnders", "Simons", "Malen", "Depay", "Gakpo",
  ]},
  { name: "Belgium", fill: "#ED2939", stroke: "#B81D2C", flag: "🇧🇪", players: [
    "Casteels", "Castagne", "Faes", "Vertonghen", "Theate", "Tielemans", "Onana", "De Bruyne", "Doku", "Lukaku", "Trossard",
  ]},
  { name: "Croatia", fill: "#FF0000", stroke: "#CC0000", flag: "🇭🇷", players: [
    "Livaković", "Juranović", "Lovren", "Gvardiol", "Sosa", "Modrić", "Brozović", "Kovačić", "Kramarić", "Perišić", "Budimir",
  ]},
  { name: "Uruguay", fill: "#5CACEE", stroke: "#3A8FD4", flag: "🇺🇾", players: [
    "Rochet", "Nández", "Giménez", "Araújo", "Olivera", "Valverde", "Bentancur", "De Arrascaeta", "Pellistri", "Núñez", "Suárez",
  ]},
  { name: "Japan", fill: "#FFFFFF", stroke: "#CCCCCC", flag: "🇯🇵", players: [
    "Suzuki", "Tomiyasu", "Itakura", "Togashi", "Mitoma", "Endo", "Tanaka", "Kamada", "Kubo", "Doan", "Ueda",
  ]},
  { name: "Mexico", fill: "#006847", stroke: "#004D33", flag: "🇲🇽", players: [
    "Ochoa", "J. Sánchez", "Montes", "Vásquez", "Gallardo", "Álvarez", "Romo", "Chávez", "Lozano", "Giménez", "Vega",
  ]},
  { name: "South Korea", fill: "#FFFFFF", stroke: "#CCCCCC", flag: "🇰🇷", players: [
    "Kim S.", "Kim M.", "Kim Y.", "Kim J.", "Lee J.", "Hwang I.", "Jung W.", "Lee K.", "Hwang H.", "Son", "Cho G.",
  ]},
  { name: "Nigeria", fill: "#008751", stroke: "#005C36", flag: "🇳🇬", players: [
    "Nwabali", "Osayi-Samuel", "Troost-Ekong", "Bassey", "Collins", "Ndidi", "Iwobi", "Lookman", "Simon", "Osimhen", "Chukwueze",
  ]},
];

export const CHAMPIONS_TEAMS: TeamDef[] = [
  { name: "Real Madrid", fill: "#FFFFFF", stroke: "#D4AF37", label: "RMA", players: [
    "Courtois", "Alexander-Arnold", "Militão", "Rüdiger", "Mendy", "Valverde", "Camavinga", "Carvajal", "Bellingham", "Vinícius Jr", "Mbappé",
  ]},
  { name: "Barcelona", fill: "#A50044", stroke: "#004D98", label: "BAR", players: [
    "ter Stegen", "Koundé", "Araújo", "Cubarsí", "Cancelo", "Pedri", "de Jong", "Gavi", "Raphinha", "Yamal", "Rashford",
  ]},
  { name: "Man City", fill: "#6CABDD", stroke: "#1C2C5B", label: "MCI", players: [
    "Ederson", "Walker", "Dias", "Stones", "Gvardiol", "Rodri", "Silva", "Doku", "Foden", "Grealish", "Haaland",
  ]},
  { name: "Bayern Munich", fill: "#DC052D", stroke: "#8B0000", label: "BAY", players: [
    "Neuer", "Kimmich", "Upamecano", "Kim", "Davies", "Goretzka", "Müller", "Musiala", "Sané", "Díaz", "Kane",
  ]},
  { name: "Liverpool", fill: "#C8102E", stroke: "#8B0000", label: "LIV", players: [
    "Alisson", "Wirtz", "Van Dijk", "Konaté", "Robertson", "Mac Allister", "Szoboszlai", "Gravenberch", "Salah", "Isak", "Ekitike",
  ]},
  { name: "PSG", fill: "#004170", stroke: "#002040", label: "PSG", players: [
    "Donnarumma", "Hakimi", "Marquinhos", "Skriniar", "Mendes", "Vitinha", "Zaire-Emery", "Ruiz", "Dembélé", "Barcola", "Kolo Muani",
  ]},
  { name: "Juventus", fill: "#1a1a1a", stroke: "#000000", label: "JUV", players: [
    "Szczęsny", "Danilo", "Bremer", "Gatti", "Cambiaso", "Locatelli", "Rabiot", "Chiesa", "Yıldız", "Vlahović", "Milik",
  ]},
  { name: "AC Milan", fill: "#FB090B", stroke: "#1A1A1A", label: "ACM", players: [
    "Maignan", "Calabria", "Tomori", "Thiaw", "Hernández", "Bennacer", "Reijnders", "Modrić", "Pulisic", "Leão", "Morata",
  ]},
  { name: "Inter Milan", fill: "#0068A8", stroke: "#1A1A1A", label: "INT", players: [
    "Sommer", "Dumfries", "Bastoni", "Acerbi", "Dimarco", "Barella", "Çalhanoğlu", "Mkhitaryan", "Thuram", "Martínez", "Sánchez",
  ]},
  { name: "Chelsea", fill: "#034694", stroke: "#001F3F", label: "CHE", players: [
    "Sánchez", "James", "Silva", "Colwill", "Cucurella", "Enzo", "Caicedo", "Palmer", "Sterling", "Mudryk", "Jackson",
  ]},
  { name: "Arsenal", fill: "#EF0107", stroke: "#9C1B1F", label: "ARS", players: [
    "Raya", "White", "Saliba", "Hincapié", "Zinchenko", "Rice", "Ødegaard", "Eze", "Saka", "Havertz", "Gyökeres",
  ]},
  { name: "Dortmund", fill: "#FDE100", stroke: "#1A1A1A", label: "BVB", players: [
    "Kobel", "Ryerson", "Hummels", "Schlotterbeck", "Maatsen", "Can", "Sabitzer", "Brandt", "Sancho", "Adeyemi", "Füllkrug",
  ]},
  { name: "Atlético", fill: "#CB3524", stroke: "#272E61", label: "ATM", players: [
    "Oblak", "Savić", "Giménez", "Hermoso", "Llorente", "Koke", "De Paul", "Barrios", "Griezmann", "Correa", "Morata",
  ]},
  { name: "Man United", fill: "#DA291C", stroke: "#8B0000", label: "MUN", players: [
    "Onana", "Dalot", "De Ligt", "Martínez", "Shaw", "Ugarte", "Bruno", "Mount", "Garnacho", "Amad", "Zirkzee",
  ]},
  { name: "Benfica", fill: "#FF0000", stroke: "#8B0000", label: "SLB", players: [
    "Trubin", "Bah", "Araújo", "Otamendi", "Carreras", "Florentino", "João Mário", "Kökcü", "Di María", "Rafa", "Pavlidis",
  ]},
  { name: "Tottenham", fill: "#FFFFFF", stroke: "#132257", label: "TOT", players: [
    "Vicario", "Porro", "Romero", "Van de Ven", "Udogie", "Bissouma", "Maddison", "Kulusevski", "Simons", "Richarlison", "Johnson",
  ]},
];

export function getTeams(mode: TeamMode): TeamDef[] {
  switch (mode) {
    case "marbles": return MARBLE_TEAMS;
    case "countries": return COUNTRY_TEAMS;
    case "champions": return CHAMPIONS_TEAMS;
  }
}
