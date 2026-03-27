import type { TeamColor } from "./types";

export const FIELD_WIDTH = 900;
export const FIELD_HEIGHT = 500;
export const GOAL_WIDTH = 12;
export const GOAL_HEIGHT = 140;
export const MARBLE_RADIUS = 10;
export const BALL_RADIUS = 12;
export const MARBLES_PER_TEAM = 11;
export const MATCH_DURATION = 90;
export const FRICTION = 0.997;
export const BALL_FRICTION = 0.998;
export const MARBLE_SPEED = 3.5;
export const KICK_FORCE = 6;
export const WALL_BOUNCE = 1.0;
export const MARBLE_BOUNCE = 1.0;
export const BALL_MARBLE_BOUNCE = 1.0;
export const GOAL_FLASH_DURATION = 60;

export type TeamMode = "classic" | "marbles" | "countries" | "champions";

export interface TeamDef {
  name: string;
  fill: string;
  stroke: string;
  label?: string;
  flag?: string;
  countryCode?: string;
  designId?: string;
  players?: string[];
}

export const MARBLE_TEAMS: TeamDef[] = [
  { name: "Red", fill: "#EF4444", stroke: "#B91C1C", players: [
    "Blaze", "Ember", "Crimson", "Scarlet", "Ruby", "Flame", "Rowan", "Garnet", "Flare", "Rusty", "Brick",
  ]},
  { name: "Blue", fill: "#3B82F6", stroke: "#1D4ED8", players: [
    "Cobalt", "Azura", "Indigo", "Navy", "Storm", "Frost", "Denim", "Slate", "Lapis", "River", "Tide",
  ]},
  { name: "Green", fill: "#22C55E", stroke: "#15803D", players: [
    "Clover", "Sage", "Moss", "Fern", "Ivy", "Forest", "Jade", "Basil", "Olive", "Leaf", "Sprout",
  ]},
  { name: "Yellow", fill: "#EAB308", stroke: "#A16207", players: [
    "Sunny", "Goldie", "Honey", "Butter", "Lemon", "Topaz", "Maize", "Saffron", "Dandy", "Ray", "Flash",
  ]},
  { name: "Purple", fill: "#A855F7", stroke: "#7E22CE", players: [
    "Violet", "Plum", "Orchid", "Regal", "Grape", "Amethyst", "Thistle", "Mauve", "Iris", "Dusk", "Lilac",
  ]},
  { name: "Orange", fill: "#F97316", stroke: "#C2410C", players: [
    "Tangy", "Clementine", "Amber", "Sunset", "Peach", "Coral", "Blitz", "Papaya", "Tiger", "Apricot", "Sienna",
  ]},
  { name: "Pink", fill: "#EC4899", stroke: "#BE185D", players: [
    "Rose", "Blossom", "Candy", "Tulip", "Berry", "Maggie", "Petal", "Cherry", "Blush", "Peony", "Fifi",
  ]},
  { name: "Cyan", fill: "#06B6D4", stroke: "#0E7490", players: [
    "Splash", "Aqua", "Marina", "Reef", "Ripple", "Glacier", "Breeze", "Lagoon", "Mist", "Jet", "Surge",
  ]},
  { name: "Lime", fill: "#84CC16", stroke: "#4D7C0F", players: [
    "Zest", "Kiwi", "Pickle", "Citrus", "Minty", "Cactus", "Pip", "Fizz", "Gecko", "Celery", "Spritz",
  ]},
  { name: "Grey", fill: "#9CA3AF", stroke: "#6B7280", players: [
    "Ash", "Steel", "Shadow", "Smoke", "Pebble", "Graphite", "Flint", "Fog", "Cloud", "Stone", "Dust",
  ]},
  { name: "Teal", fill: "#14B8A6", stroke: "#0F766E", players: [
    "Cove", "Kelp", "Tide", "Neptune", "Oasis", "Gulf", "Bay", "Harbor", "Marlin", "Current", "Drake",
  ]},
  { name: "White", fill: "#F0F0F0", stroke: "#CCCCCC", players: [
    "Pearl", "Frost", "Ivory", "Snowflake", "Crystal", "Polar", "Ghost", "Dove", "Angel", "Arctic", "Blanc",
  ]},
  { name: "Brown", fill: "#A0522D", stroke: "#6B3410", players: [
    "Cocoa", "Hazel", "Mocha", "Truffle", "Walnut", "Chestnut", "Toffee", "Bark", "Cedar", "Mahogany", "Ginger",
  ]},
  { name: "Magenta", fill: "#FF00FF", stroke: "#CC00CC", players: [
    "Neon", "Pixel", "Glitch", "Nova", "Prism", "Dazzle", "Spark", "Rave", "Vibe", "Flash", "Electra",
  ]},
  { name: "Sky", fill: "#0EA5E9", stroke: "#0369A1", players: [
    "Nimbus", "Cirrus", "Drift", "Soar", "Zephyr", "Alto", "Wisp", "Aero", "Gust", "Stratos", "Vapor",
  ]},
  { name: "Black", fill: "#333333", stroke: "#111111", players: [
    "Onyx", "Raven", "Phantom", "Shade", "Void", "Eclipse", "Obsidian", "Midnight", "Jet", "Coal", "Panther",
  ]},
  { name: "Maroon", fill: "#800000", stroke: "#4D0000", players: [
    "Merlot", "Burgundy", "Claret", "Ox", "Plum", "Hearth", "Mahon", "Vino", "Rufus", "Bramble", "Ember",
  ]},
  { name: "Navy", fill: "#000080", stroke: "#000050", players: [
    "Admiral", "Anchor", "Fleet", "Depth", "Stern", "Helm", "Captain", "Skipper", "Voyage", "Compass", "Sailor",
  ]},
  { name: "Aqua", fill: "#00FFFF", stroke: "#00B3B3", players: [
    "Splash", "Ripple", "Coral", "Tropic", "Lagoon", "Wave", "Reef", "Pearl", "Surf", "Dew", "Marina",
  ]},
  { name: "Vermillion", fill: "#E34234", stroke: "#B3332A", players: [
    "Scorch", "Blaze", "Cinder", "Flicker", "Torch", "Ember", "Kindle", "Sizzle", "Ignite", "Spark", "Fury",
  ]},
  { name: "Lavender", fill: "#B57EDC", stroke: "#8B5FB3", players: [
    "Blossom", "Petal", "Wisteria", "Lilac", "Haze", "Bloom", "Flora", "Misty", "Silk", "Dainty", "Charm",
  ]},
  { name: "Dark Green", fill: "#006400", stroke: "#003200", players: [
    "Timber", "Thicket", "Fern", "Ranger", "Grove", "Briar", "Marsh", "Canopy", "Root", "Trunk", "Willow",
  ]},
  { name: "Indigo", fill: "#4B0082", stroke: "#2E004F", players: [
    "Cosmos", "Nebula", "Astral", "Lunar", "Eclipse", "Galaxy", "Zenith", "Orbit", "Quasar", "Pulsar", "Comet",
  ]},
  { name: "Tan", fill: "#D2B48C", stroke: "#A67B5B", players: [
    "Sandy", "Dune", "Sahara", "Camel", "Buff", "Wheat", "Flax", "Oat", "Straw", "Pebble", "Clay",
  ]},
];

export const COUNTRY_TEAMS: TeamDef[] = [
  { name: "Brazil", fill: "#FFDF00", stroke: "#C8B100", flag: "🇧🇷", countryCode: "br", players: [
    "Alisson", "Militão", "Marquinhos", "Gabriel", "Danilo", "Casemiro", "Paquetá", "Bruno G.", "Vinícius Jr", "Rodrygo", "Raphinha",
  ]},
  { name: "Germany", fill: "#1a1a1a", stroke: "#000000", flag: "🇩🇪", countryCode: "de", players: [
    "Neuer", "Kimmich", "Rüdiger", "Schlotterbeck", "Raum", "Kroos", "Gündoğan", "Musiala", "Sané", "Havertz", "Wirtz",
  ]},
  { name: "Argentina", fill: "#6CACE4", stroke: "#4A90D9", flag: "🇦🇷", countryCode: "ar", players: [
    "E. Martínez", "Molina", "Romero", "Otamendi", "Tagliafico", "De Paul", "E. Fernández", "Mac Allister", "Messi", "Álvarez", "Di María",
  ]},
  { name: "France", fill: "#002395", stroke: "#001860", flag: "🇫🇷", countryCode: "fr", players: [
    "Maignan", "Koundé", "Upamecano", "Saliba", "T. Hernández", "Tchouaméni", "Kanté", "Griezmann", "Dembélé", "Mbappé", "Thuram",
  ]},
  { name: "Spain", fill: "#C60B1E", stroke: "#9A0000", flag: "🇪🇸", countryCode: "es", players: [
    "Unai Simón", "Carvajal", "Le Normand", "Laporte", "Cucurella", "Rodri", "Pedri", "Olmo", "Yamal", "Morata", "Nico Williams",
  ]},
  { name: "England", fill: "#FFFFFF", stroke: "#CCCCCC", flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", countryCode: "gb-eng", players: [
    "Pickford", "Walker", "Stones", "Guehi", "Shaw", "Rice", "Bellingham", "Foden", "Saka", "Palmer", "Kane",
  ]},
  { name: "Italy", fill: "#0066B2", stroke: "#003D6B", flag: "🇮🇹", countryCode: "it", players: [
    "Donnarumma", "Di Lorenzo", "Bastoni", "Bonucci", "Dimarco", "Barella", "Jorginho", "Pellegrini", "Chiesa", "Raspadori", "Retegui",
  ]},
  { name: "Portugal", fill: "#E42518", stroke: "#B01C12", flag: "🇵🇹", countryCode: "pt", players: [
    "Diogo Costa", "Cancelo", "Pepe", "Rúben Dias", "Mendes", "Vitinha", "Bruno", "B. Silva", "Leão", "Ronaldo", "Félix",
  ]},
  { name: "Netherlands", fill: "#FF6600", stroke: "#CC5200", flag: "🇳🇱", countryCode: "nl", players: [
    "Verbruggen", "Dumfries", "De Vrij", "Van Dijk", "Aké", "Schouten", "Reijnders", "Simons", "Malen", "Depay", "Gakpo",
  ]},
  { name: "Belgium", fill: "#ED2939", stroke: "#B81D2C", flag: "🇧🇪", countryCode: "be", players: [
    "Casteels", "Castagne", "Faes", "Vertonghen", "Theate", "Tielemans", "Onana", "De Bruyne", "Doku", "Lukaku", "Trossard",
  ]},
  { name: "Croatia", fill: "#FF0000", stroke: "#CC0000", flag: "🇭🇷", countryCode: "hr", players: [
    "Livaković", "Juranović", "Lovren", "Gvardiol", "Sosa", "Modrić", "Brozović", "Kovačić", "Kramarić", "Perišić", "Budimir",
  ]},
  { name: "Uruguay", fill: "#5CACEE", stroke: "#3A8FD4", flag: "🇺🇾", countryCode: "uy", players: [
    "Rochet", "Nández", "Giménez", "Araújo", "Olivera", "Valverde", "Bentancur", "De Arrascaeta", "Pellistri", "Núñez", "Suárez",
  ]},
  { name: "Japan", fill: "#FFFFFF", stroke: "#CCCCCC", flag: "🇯🇵", countryCode: "jp", players: [
    "Suzuki", "Tomiyasu", "Itakura", "Togashi", "Mitoma", "Endo", "Tanaka", "Kamada", "Kubo", "Doan", "Ueda",
  ]},
  { name: "Mexico", fill: "#006847", stroke: "#004D33", flag: "🇲🇽", countryCode: "mx", players: [
    "Ochoa", "J. Sánchez", "Montes", "Vásquez", "Gallardo", "Álvarez", "Romo", "Chávez", "Lozano", "Giménez", "Vega",
  ]},
  { name: "South Korea", fill: "#FFFFFF", stroke: "#CCCCCC", flag: "🇰🇷", countryCode: "kr", players: [
    "Kim S.", "Kim M.", "Kim Y.", "Kim J.", "Lee J.", "Hwang I.", "Jung W.", "Lee K.", "Hwang H.", "Son", "Cho G.",
  ]},
  { name: "Nigeria", fill: "#008751", stroke: "#005C36", flag: "🇳🇬", countryCode: "ng", players: [
    "Nwabali", "Osayi-Samuel", "Troost-Ekong", "Bassey", "Collins", "Ndidi", "Iwobi", "Lookman", "Simon", "Osimhen", "Chukwueze",
  ]},
  { name: "USA", fill: "#002868", stroke: "#BF0A30", flag: "🇺🇸", countryCode: "us", players: [
    "Turner", "Dest", "McKennie", "Ream", "Robinson", "Adams", "Musah", "Reyna", "Pulisic", "Weah", "Balogun",
  ]},
  { name: "Canada", fill: "#FF0000", stroke: "#8B0000", flag: "🇨🇦", countryCode: "ca", players: [
    "Borjan", "Johnston", "Vitória", "Miller", "Davies", "Eustáquio", "Buchanan", "Osorio", "Larin", "David", "Hoilett",
  ]},
  { name: "Colombia", fill: "#FCD116", stroke: "#CE1126", flag: "🇨🇴", countryCode: "co", players: [
    "Ospina", "Arias", "Mina", "Sánchez", "Mojica", "Barrios", "James", "Cuadrado", "Díaz", "Falcao", "Zapata",
  ]},
  { name: "Chile", fill: "#D52B1E", stroke: "#8B0000", flag: "🇨🇱", countryCode: "cl", players: [
    "Bravo", "Isla", "Medel", "Maripán", "Mena", "Vidal", "Aránguiz", "Díaz", "Sánchez", "Vargas", "Valdés",
  ]},
  { name: "Peru", fill: "#D91023", stroke: "#FFFFFF", flag: "🇵🇪", countryCode: "pe", players: [
    "Gallese", "Advíncula", "Zambrano", "Callens", "López", "Yotún", "Tapia", "Carrillo", "Cueva", "Lapadula", "Guerrero",
  ]},
  { name: "Ecuador", fill: "#FFD100", stroke: "#034EA2", flag: "🇪🇨", countryCode: "ec", players: [
    "Domínguez", "Preciado", "Torres", "Hincapié", "Estupiñán", "Caicedo", "Franco", "Plata", "Enner", "Sarmiento", "Mena",
  ]},
  { name: "Poland", fill: "#FFFFFF", stroke: "#DC143C", flag: "🇵🇱", countryCode: "pl", players: [
    "Szczęsny", "Cash", "Glik", "Bednarek", "Bereszyński", "Zieliński", "Krychowiak", "Moder", "Szymański", "Milik", "Lewandowski",
  ]},
  { name: "Sweden", fill: "#006AA7", stroke: "#FECC02", flag: "🇸🇪", countryCode: "se", players: [
    "Olsen", "Krafth", "Lindelöf", "Danielson", "Augustinsson", "Kulusevski", "Ekdal", "Forsberg", "Claesson", "Isak", "Ibrahimović",
  ]},
  { name: "Denmark", fill: "#C8102E", stroke: "#FFFFFF", flag: "🇩🇰", countryCode: "dk", players: [
    "Schmeichel", "Christensen", "Kjær", "Andersen", "Mæhle", "Højbjerg", "Delaney", "Eriksen", "Skov Olsen", "Braithwaite", "Dolberg",
  ]},
  { name: "Switzerland", fill: "#FF0000", stroke: "#FFFFFF", flag: "🇨🇭", countryCode: "ch", players: [
    "Sommer", "Widmer", "Akanji", "Elvedi", "Rodriguez", "Xhaka", "Freuler", "Shaqiri", "Embolo", "Seferović", "Vargas",
  ]},
  { name: "Turkey", fill: "#E30A17", stroke: "#FFFFFF", flag: "🇹🇷", countryCode: "tr", players: [
    "Günok", "Çelik", "Demiral", "Söyüncü", "Kadıoğlu", "Çalhanoğlu", "Kökçü", "Ünder", "Aktürkoğlu", "Yılmaz", "Arda Güler",
  ]},
  { name: "Serbia", fill: "#C6363C", stroke: "#0C4076", flag: "🇷🇸", countryCode: "rs", players: [
    "Rajković", "Pavlović", "Milenković", "Veljković", "Kostić", "Milinković-Savić", "Gudelj", "Živković", "Tadić", "Mitrović", "Vlahović",
  ]},
  { name: "Ukraine", fill: "#005BBB", stroke: "#FFD500", flag: "🇺🇦", countryCode: "ua", players: [
    "Lunin", "Konoplia", "Zabarnyi", "Matviyenko", "Mykolenko", "Zinchenko", "Stepanenko", "Mudryk", "Tsygankov", "Yaremchuk", "Dovbyk",
  ]},
  { name: "Romania", fill: "#002B7F", stroke: "#FCD116", flag: "🇷🇴", countryCode: "ro", players: [
    "Niță", "Rațiu", "Drăgușin", "Burcă", "Bancu", "Stanciu", "Marin", "Man", "Hagi Jr", "Drăguș", "Mihăilă",
  ]},
  { name: "Norway", fill: "#EF2B2D", stroke: "#002868", flag: "🇳🇴", countryCode: "no", players: [
    "Nyland", "Pedersen", "Østigård", "Ajer", "Meling", "Ødegaard", "Berge", "Thorstvedt", "Sørloth", "Haaland", "Elyounoussi",
  ]},
  { name: "Austria", fill: "#ED2939", stroke: "#FFFFFF", flag: "🇦🇹", countryCode: "at", players: [
    "Pentz", "Posch", "Danso", "Wöber", "Alaba", "Laimer", "Seiwald", "Sabitzer", "Baumgartner", "Arnautović", "Gregoritsch",
  ]},
  { name: "Czech Republic", fill: "#11457E", stroke: "#D7141A", flag: "🇨🇿", countryCode: "cz", players: [
    "Staněk", "Coufal", "Holeš", "Krejčí", "Zelený", "Souček", "Provod", "Barák", "Černý", "Hložek", "Schick",
  ]},
  { name: "Hungary", fill: "#436F4D", stroke: "#CE2939", flag: "🇭🇺", countryCode: "hu", players: [
    "Gulácsi", "Fiola", "Orbán", "Szalai", "Kerkez", "Nego", "Schäfer", "Szoboszlai", "Sallai", "Ádám", "Varga",
  ]},
  { name: "Morocco", fill: "#006233", stroke: "#C1272D", flag: "🇲🇦", countryCode: "ma", players: [
    "Bounou", "Hakimi", "Saïss", "Aguerd", "Mazraoui", "Amrabat", "Ounahi", "Ziyech", "Boufal", "En-Nesyri", "Diaz",
  ]},
  { name: "Senegal", fill: "#009639", stroke: "#FDEF42", flag: "🇸🇳", countryCode: "sn", players: [
    "É. Mendy", "Sabaly", "Koulibaly", "Diallo", "Jakobs", "Gueye", "Kouyaté", "Sarr", "Mané", "Dia", "Diatta",
  ]},
  { name: "Ghana", fill: "#006B3F", stroke: "#FCD116", flag: "🇬🇭", countryCode: "gh", players: [
    "Ati-Zigi", "Lamptey", "Amartey", "Salisu", "Baba", "Partey", "Kudus", "Sulemana", "Ayew A.", "Ayew J.", "Williams",
  ]},
  { name: "Cameroon", fill: "#007A5E", stroke: "#CE1126", flag: "🇨🇲", countryCode: "cm", players: [
    "Onana", "Fai", "Castelletto", "Nkoulou", "Tolo", "Anguissa", "Hongla", "Mbeumo", "Choupo-Moting", "Ekambi", "Aboubakar",
  ]},
  { name: "Egypt", fill: "#CE1126", stroke: "#000000", flag: "🇪🇬", countryCode: "eg", players: [
    "El-Shenawy", "Ashraf", "Hegazi", "Abdelmonem", "Fatouh", "El Neny", "Fathi", "Trezeguet", "Marmoush", "Salah", "Mostafa",
  ]},
  { name: "South Africa", fill: "#007749", stroke: "#FFB81C", flag: "🇿🇦", countryCode: "za", players: [
    "Williams", "Mobbie", "De Reuck", "Mphahlele", "Modiba", "Mokoena", "Mokwena", "Tau", "Zwane", "Foster", "Hlongwane",
  ]},
  { name: "Saudi Arabia", fill: "#006C35", stroke: "#FFFFFF", flag: "🇸🇦", countryCode: "sa", players: [
    "Al-Owais", "Abdulhamid", "Al-Amri", "Al-Bulaihi", "Al-Shahrani", "Kanno", "Al-Malki", "Al-Dawsari", "Al-Shehri", "Al-Buraikan", "Al-Ghannam",
  ]},
  { name: "Iran", fill: "#239F40", stroke: "#DA0000", flag: "🇮🇷", countryCode: "ir", players: [
    "Beiranvand", "Moharrami", "Hosseini", "Pouraliganji", "Mohammadi", "Ezatolahi", "Noorollahi", "Jahanbakhsh", "Taremi", "Azmoun", "Ghoddos",
  ]},
  { name: "Australia", fill: "#00843D", stroke: "#FFCD00", flag: "🇦🇺", countryCode: "au", players: [
    "Ryan", "Atkinson", "Souttar", "Rowles", "Behich", "Mooy", "Irvine", "McGree", "Leckie", "Duke", "Maclaren",
  ]},
  { name: "China", fill: "#DE2910", stroke: "#FFDE00", flag: "🇨🇳", countryCode: "cn", players: [
    "Yan Junling", "Zhang Linpeng", "Jiang Guangtai", "Zhu Chenjie", "Li Lei", "Wu Xi", "Zheng Zhi", "Wei Shihao", "Wu Lei", "Zhang Yuning", "Ai Kesen",
  ]},
  { name: "India", fill: "#FF9933", stroke: "#138808", flag: "🇮🇳", countryCode: "in", players: [
    "Gurpreet", "Sandhu", "Jhingan", "Kotal", "Udanta", "Chhetri", "Sahal", "Ashique", "Manvir", "Liston", "Thapa",
  ]},
  { name: "Costa Rica", fill: "#002B7F", stroke: "#CE1126", flag: "🇨🇷", countryCode: "cr", players: [
    "Navas", "Fuller", "Duarte", "Calvo", "Oviedo", "Borges", "Tejeda", "Campbell", "Ruiz", "Venegas", "Contreras",
  ]},
  { name: "Algeria", fill: "#006233", stroke: "#FFFFFF", flag: "🇩🇿", countryCode: "dz", players: [
    "M'Bolhi", "Mandi", "Bedrane", "Benlamri", "Bensebaini", "Bennacer", "Zerrouki", "Mahrez", "Feghouli", "Brahimi", "Slimani",
  ]},
  { name: "Tunisia", fill: "#E70013", stroke: "#FFFFFF", flag: "🇹🇳", countryCode: "tn", players: [
    "Dahmen", "Drager", "Meriah", "Talbi", "Maaloul", "Skhiri", "Laidouni", "Msakni", "Khazri", "Sliti", "Jebali",
  ]},
];

export const CHAMPIONS_TEAMS: TeamDef[] = [
  { name: "Real Madrid", fill: "#FFFFFF", stroke: "#D4AF37", label: "RMA", players: [
    "Casillas", "Carlos", "Ramos", "Hierro", "R. Carlos", "Zidane", "Modrić", "Di Stéfano", "Cristiano", "Raúl", "Benzema",
  ]},
  { name: "Barcelona", fill: "#A50044", stroke: "#004D98", label: "BAR", players: [
    "Valdés", "Alves", "Puyol", "Koeman", "Alba", "Xavi", "Iniesta", "Busquets", "Messi", "Ronaldinho", "Cruyff",
  ]},
  { name: "Man City", fill: "#6CABDD", stroke: "#1C2C5B", label: "MCI", players: [
    "Ederson", "Zabaleta", "Kompany", "Dias", "Kolarov", "Silva", "De Bruyne", "Touré", "Agüero", "Haaland", "Foden",
  ]},
  { name: "Bayern Munich", fill: "#DC052D", stroke: "#8B0000", label: "BAY", players: [
    "Kahn", "Lahm", "Beckenbauer", "Schwarzenbeck", "Lizarazu", "Schweinsteiger", "Matthaus", "Müller G.", "Robben", "Rummenigge", "Lewandowski",
  ]},
  { name: "Liverpool", fill: "#C8102E", stroke: "#8B0000", label: "LIV", players: [
    "Clemence", "Alexander-Arnold", "Hansen", "V. van Dijk", "Robertson", "Gerrard", "Souness", "Dalglish", "Salah", "Rush", "Barnes",
  ]},
  { name: "PSG", fill: "#004170", stroke: "#002040", label: "PSG", players: [
    "Buffon", "Marquinhos", "T. Silva", "Ramos", "Maxwell", "Verratti", "Rai", "Ronaldinho", "Mbappé", "Neymar", "Ibrahimović",
  ]},
  { name: "Juventus", fill: "#1a1a1a", stroke: "#000000", label: "JUV", players: [
    "Buffon", "Thuram", "Cannavaro", "Scirea", "Cabrini", "Pirlo", "Zidane", "Platini", "Del Piero", "Baggio", "Nedvěd",
  ]},
  { name: "AC Milan", fill: "#FB090B", stroke: "#1A1A1A", label: "ACM", players: [
    "Dida", "Cafu", "Nesta", "Baresi", "Maldini", "Pirlo", "Rijkaard", "Seedorf", "Kaká", "Van Basten", "Shevchenko",
  ]},
  { name: "Inter Milan", fill: "#0068A8", stroke: "#1A1A1A", label: "INT", players: [
    "Zenga", "Zanetti", "Samuel", "Bergomi", "Facchetti", "Cambiasso", "Sneijder", "Matthaus", "Meazza", "Ronaldo", "Adriano",
  ]},
  { name: "Chelsea", fill: "#034694", stroke: "#001F3F", label: "CHE", players: [
    "Čech", "Ivanović", "Terry", "Carvalho", "A. Cole", "Lampard", "Essien", "Hazard", "Drogba", "Zola", "Osgood",
  ]},
  { name: "Arsenal", fill: "#EF0107", stroke: "#9C1B1F", label: "ARS", players: [
    "Seaman", "Lauren", "Adams", "Campbell", "A. Cole", "Vieira", "Bergkamp", "Pirès", "Henry", "Wright", "Brady",
  ]},
  { name: "Dortmund", fill: "#FDE100", stroke: "#1A1A1A", label: "BVB", players: [
    "Lehmann", "Piszczek", "Hummels", "Kohler", "Schmelzer", "Kehl", "Reus", "Götze", "Sammer", "Lewandowski", "Chapuisat",
  ]},
  { name: "Atlético", fill: "#CB3524", stroke: "#272E61", label: "ATM", players: [
    "Courtois", "Juanfran", "Godín", "Giménez", "Filipe Luís", "Gabi", "Koke", "Griezmann", "Torres", "Agüero", "Forlan",
  ]},
  { name: "Man United", fill: "#DA291C", stroke: "#8B0000", label: "MUN", players: [
    "Schmeichel", "G. Neville", "Ferdinand", "Vidić", "Irwin", "Keane", "Scholes", "Beckham", "Giggs", "Rooney", "Cantona",
  ]},
  { name: "Benfica", fill: "#FF0000", stroke: "#8B0000", label: "SLB", players: [
    "Costa Pereira", "Coluna", "Luisão", "Germano", "Nélson S.", "Rui Costa", "Aimar", "Chalana", "Di María", "Eusébio", "Nené",
  ]},
  { name: "Ajax", fill: "#FFFFFF", stroke: "#C8102E", label: "AJX", players: [
    "Van der Sar", "Suurbier", "F. de Boer", "Blind", "Krol", "Rijkaard", "Seedorf", "Cruyff", "Bergkamp", "Van Basten", "Litmanen",
  ]},
  { name: "Napoli", fill: "#12A0D7", stroke: "#0A6E94", label: "NAP", players: [
    "Zoff", "Ferrara", "Koulibaly", "Cannavaro", "Maggio", "Hamsík", "De Laurentiis", "Zielinski", "Insigne", "Maradona", "Cavani",
  ]},
  { name: "Roma", fill: "#8E1F2F", stroke: "#5C0D1A", label: "ROM", players: [
    "Tancredi", "Cafu", "Aldair", "Nesta", "Candela", "De Rossi", "Falcão", "Totti", "Conti", "Batistuta", "Montella",
  ]},
  { name: "Tottenham", fill: "#FFFFFF", stroke: "#132257", label: "TOT", players: [
    "Jennings", "Walker", "King", "Campbell", "Perryman", "Hoddle", "Gascoigne", "Modrić", "Bale", "Greaves", "Kane",
  ]},
  { name: "Lyon", fill: "#FFFFFF", stroke: "#1A3C7A", label: "OL", players: [
    "Coupet", "Réveillère", "Umtiti", "Abidal", "Berthod", "Juninho", "Essien", "Toulalan", "Benzema", "Lacazette", "Fekir",
  ]},
  { name: "Monaco", fill: "#E2001A", stroke: "#A80013", label: "ASM", players: [
    "Ettori", "Thuram", "Trésor", "Giresse", "Petit", "Bernardi", "Mbappé", "James", "Henry", "Falcao", "Weah",
  ]},
  { name: "Porto", fill: "#003893", stroke: "#001F4E", label: "FCP", players: [
    "Vítor Baía", "João Pinto", "Pepe", "Jorge Costa", "Alex Sandro", "Costinha", "Deco", "Futre", "Hulk", "Falcao", "Madjer",
  ]},
  { name: "Newcastle", fill: "#1A1A1A", stroke: "#000000", label: "NEW", players: [
    "Given", "Barton", "Woodgate", "Coloccini", "Beresford", "Speed", "Ginola", "Beardsley", "Shearer", "Ferdinand", "Owen",
  ]},
  { name: "Valencia", fill: "#FFFFFF", stroke: "#E84D0E", label: "VCF", players: [
    "Cañizares", "Camarasa", "Ayala", "Marchena", "Carboni", "Albelda", "Mendieta", "Aimar", "Silva", "Villa", "Kempes",
  ]},
];

export const CLASSIC_TEAMS: TeamDef[] = [
  { name: "Black Jacks", fill: "#1a1a1a", stroke: "#000000", designId: "blackjack", players: [
    "Ace", "Spade", "Dealer", "Joker", "Bluff", "Vegas", "Gambit", "Stack", "Double", "Wild", "Jackpot",
  ]},
  { name: "Blue Legends", fill: "#1E3A8A", stroke: "#0F1D45", designId: "bluelegend", players: [
    "Atlas", "Baron", "Noble", "Duke", "Regent", "Valor", "Titan", "Herald", "Crown", "Apex", "Sovereign",
  ]},
  { name: "Thunderbirds", fill: "#FACC15", stroke: "#A16207", designId: "thunderbird", players: [
    "Bolt", "Spark", "Zap", "Surge", "Flash", "Storm", "Crackle", "Volt", "Strike", "Jolt", "Thunder",
  ]},
  { name: "Golden Stars", fill: "#F59E0B", stroke: "#B45309", designId: "goldenstar", players: [
    "Nova", "Comet", "Shine", "Gleam", "Radiant", "Stellar", "Astro", "Blaze", "Luster", "Halo", "Glow",
  ]},
  { name: "Regular Joes", fill: "#F97316", stroke: "#9A3412", designId: "nacho", players: [
    "Joe Gardener", "Joe Jackson", "Joe Smith", "Joe Doe", "Joe Robson", "Joe Mama", "Joe Jones", "Joe Joe", "Joe Johnson", "Joe Hernandez", "Joe James",
  ]},
  { name: "Red Velvets", fill: "#991B1B", stroke: "#450A0A", designId: "redvelvet", players: [
    "Plush", "Cream", "Satin", "Drape", "Ruby", "Garnet", "Silk", "Merlot", "Luxe", "Riche", "Royal",
  ]},
  { name: "Knights", fill: "#9CA3AF", stroke: "#374151", designId: "knight", players: [
    "Galahad", "Lance", "Shield", "Helm", "Sword", "Armor", "Squire", "Crest", "Oath", "Guard", "Steel",
  ]},
  { name: "Quicksilvers", fill: "#D1D5DB", stroke: "#6B7280", designId: "quicksilver", players: [
    "Mercury", "Flash", "Dash", "Swift", "Blur", "Streak", "Whip", "Zip", "Dart", "Bolt", "Rush",
  ]},
  { name: "Galacticos", fill: "#F5F5F5", stroke: "#A78BFA", designId: "galacticos", players: [
    "Cosmos", "Nebula", "Orbit", "Pulsar", "Galaxy", "Starlight", "Luna", "Quasar", "Void", "Eclipse", "Zenith",
  ]},
  { name: "Shark Attacks", fill: "#64748B", stroke: "#1E293B", designId: "shark", players: [
    "Jaw", "Fin", "Reef", "Tide", "Chomp", "Razor", "Deep", "Frenzy", "Predator", "Torpedo", "Megalo",
  ]},
  { name: "Oceanics", fill: "#06B6D4", stroke: "#0E7490", designId: "oceanics", players: [
    "Splash", "Ripple", "Wave", "Coral", "Surf", "Lagoon", "Mist", "Cascade", "Brook", "Marina", "Tide",
  ]},
  { name: "Infernos", fill: "#DC2626", stroke: "#7F1D1D", designId: "inferno", players: [
    "Blaze", "Char", "Magma", "Scorch", "Sear", "Kindle", "Flare", "Ember", "Phoenix", "Furnace", "Cinder",
  ]},
  { name: "Frosty Freezers", fill: "#BAE6FD", stroke: "#7DD3FC", designId: "freezy", players: [
    "Frost", "Chill", "Icicle", "Sleet", "Blizzard", "Glacier", "Flurry", "Polar", "Hail", "Tundra", "Permafrost",
  ]},
  { name: "Crazy Canucks", fill: "#DC2626", stroke: "#991B1B", designId: "canucks", players: [
    "Maple", "Moose", "Puck", "Mountie", "Timber", "Goose", "Beaver", "Toque", "Igloo", "Yukon", "Hockey",
  ]},
  { name: "Crypto", fill: "#065F46", stroke: "#022C22", designId: "crypto", players: [
    "Hash", "Block", "Token", "Chain", "Node", "Ledger", "Miner", "Byte", "Cipher", "Algo", "Satoshi",
  ]},
  { name: "Venom", fill: "#581C87", stroke: "#3B0764", designId: "venom", players: [
    "Fang", "Toxin", "Cobra", "Mamba", "Slither", "Strike", "Toxic", "Hiss", "Scale", "Asp", "Serpent",
  ]},
  { name: "El Matador", fill: "#B91C1C", stroke: "#7F1D1D", designId: "matador", players: [
    "Toro", "Olé", "Capote", "Espada", "Picador", "Arena", "Bravo", "Rojo", "Fuego", "Paso", "Diablo",
  ]},
  { name: "Shadow Noir", fill: "#1F2937", stroke: "#111827", designId: "noir", players: [
    "Shade", "Phantom", "Ghost", "Dusk", "Raven", "Obsidian", "Void", "Midnight", "Eclipse", "Wraith", "Specter",
  ]},
  { name: "Rainbow", fill: "#EC4899", stroke: "#8B5CF6", designId: "rainbow", players: [
    "Prism", "Spectrum", "Arc", "Vivid", "Chroma", "Hue", "Iris", "Pixel", "Neon", "Kaleidoscope", "Aurora",
  ]},
  { name: "Chocolatiers", fill: "#78350F", stroke: "#451A03", designId: "chocolate", players: [
    "Truffle", "Cocoa", "Ganache", "Praline", "Mousse", "Fudge", "Bonbon", "Hazel", "Caramel", "Velvet", "Swiss",
  ]},
  { name: "Radioactive", fill: "#84CC16", stroke: "#3F6212", designId: "radioactive", players: [
    "Isotope", "Neutron", "Gamma", "Geiger", "Pluton", "Fusion", "Reactor", "Fallout", "Atom", "Nucleus", "Radium",
  ]},
  { name: "Lucky Clover", fill: "#16A34A", stroke: "#166534", designId: "clover", players: [
    "Shamrock", "Charm", "Fortune", "Leprechaun", "Emerald", "Lucky", "Celtic", "Paddy", "Clover", "Dublin", "Gaelic",
  ]},
  { name: "Archangels", fill: "#FBBF24", stroke: "#F5F5F5", designId: "archangel", players: [
    "Michael", "Gabriel", "Raphael", "Seraph", "Halo", "Wings", "Divine", "Cherub", "Grace", "Glory", "Nimbus",
  ]},
  { name: "Red Devils", fill: "#DC2626", stroke: "#450A0A", designId: "reddevils", players: [
    "Lucifer", "Pitchfork", "Brimstone", "Hellfire", "Imp", "Daemon", "Blaze", "Infernal", "Scorch", "Horns", "Diavolo",
  ]},
  { name: "Numeric Ninjas", fill: "#0EA5E9", stroke: "#0369A1", designId: "scousers", players: [
    "Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
  ]},
  { name: "Orange Rangers", fill: "#F97316", stroke: "#EA580C", designId: "orangerangers", players: [
    "Zest", "Peel", "Citrus", "Juicy", "Pulp", "Navel", "Tangy", "Squeeze", "Segment", "Clementine", "Marmalade",
  ]},
  { name: "Vampires", fill: "#7F1D1D", stroke: "#1C1917", designId: "vampires", players: [
    "Dracula", "Nosferatu", "Fang", "Bat", "Dusk", "Coffin", "Shadow", "Blood", "Crimson", "Count", "Nightshade",
  ]},
  { name: "Gemstones", fill: "#A78BFA", stroke: "#7C3AED", designId: "gemstones", players: [
    "Diamond", "Ruby", "Emerald", "Sapphire", "Amethyst", "Topaz", "Opal", "Garnet", "Pearl", "Jade", "Onyx",
  ]},
  { name: "Green Ducks", fill: "#22C55E", stroke: "#15803D", designId: "greenducks", players: [
    "Quack", "Waddle", "Drake", "Mallard", "Puddle", "Feather", "Bill", "Pond", "Webfoot", "Dabble", "Reed",
  ]},
  { name: "Fine Wines", fill: "#831843", stroke: "#500724", designId: "finewines", players: [
    "Merlot", "Cabernet", "Pinot", "Shiraz", "Vintage", "Barrel", "Cork", "Decant", "Sommelier", "Bordeaux", "Chianti",
  ]},
  { name: "AC Musician", fill: "#1a1a1a", stroke: "#000000", designId: "musician", players: [
    "Treble", "Bass", "Forte", "Allegro", "Staccato", "Crescendo", "Tempo", "Cadence", "Harmony", "Virtuoso", "Maestro",
  ]},
  { name: "Red Bulls", fill: "#DC2626", stroke: "#B91C1C", designId: "redbulls", players: [
    "Horns", "Charge", "Stampede", "Rodeo", "Matador", "Arena", "Hoof", "Taurus", "Bronco", "Thunder", "Rampage",
  ]},
];

export function getTeams(mode: TeamMode, format: "bracket" | "imperialism" = "bracket"): TeamDef[] {
  switch (mode) {
    case "classic":
      return CLASSIC_TEAMS;
    case "marbles":
      return format === "imperialism" ? MARBLE_TEAMS : MARBLE_TEAMS.slice(0, 16);
    case "countries":
      return format === "imperialism" ? COUNTRY_TEAMS : COUNTRY_TEAMS.slice(0, 16);
    case "champions":
      return format === "imperialism" ? CHAMPIONS_TEAMS : CHAMPIONS_TEAMS.slice(0, 16);
  }
}
