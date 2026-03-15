// ─────────────────────────────────────────────
// MOCK DATA – Horse Racing Analytics Platform
// ─────────────────────────────────────────────

export const TRACKS = [
  { id: "asc", name: "Ascot", country: "UK", surface: "Turf", handedness: "Right", straight: false },
  { id: "che", name: "Cheltenham", country: "UK", surface: "Turf", handedness: "Left", straight: false },
  { id: "new", name: "Newmarket", country: "UK", surface: "Turf", handedness: "Right", straight: true },
  { id: "goo", name: "Goodwood", country: "UK", surface: "Turf", handedness: "Right", straight: false },
  { id: "san", name: "Sandown", country: "UK", surface: "Turf", handedness: "Right", straight: false },
  { id: "kem", name: "Kempton", country: "UK", surface: "AW", handedness: "Right", straight: false },
  { id: "ling", name: "Lingfield", country: "UK", surface: "AW", handedness: "Left", straight: false },
  { id: "hai", name: "Haydock", country: "UK", surface: "Turf", handedness: "Left", straight: false },
  { id: "york", name: "York", country: "UK", surface: "Turf", handedness: "Left", straight: false },
  { id: "don", name: "Doncaster", country: "UK", surface: "Turf", handedness: "Left", straight: false },
];

export const JOCKEYS = [
  { id: "j1", name: "Frankie Dettori", shortName: "F. Dettori", strikeRate: 18.4, roi: 12.3, wins: 234, runs: 1271, champions: 9, weight: "8-7" },
  { id: "j2", name: "Ryan Moore", shortName: "R. Moore", strikeRate: 22.1, roi: 15.8, wins: 287, runs: 1298, champions: 7, weight: "9-0" },
  { id: "j3", name: "William Buick", shortName: "W. Buick", strikeRate: 20.5, roi: 11.2, wins: 198, runs: 966, champions: 3, weight: "9-0" },
  { id: "j4", name: "James Doyle", shortName: "J. Doyle", strikeRate: 17.8, roi: 8.4, wins: 156, runs: 876, champions: 2, weight: "8-10" },
  { id: "j5", name: "Oisin Murphy", shortName: "O. Murphy", strikeRate: 19.2, roi: 9.7, wins: 212, runs: 1104, champions: 4, weight: "8-12" },
  { id: "j6", name: "Tom Marquand", shortName: "T. Marquand", strikeRate: 14.3, roi: 5.2, wins: 142, runs: 993, champions: 1, weight: "8-9" },
  { id: "j7", name: "Harry Cobden", shortName: "H. Cobden", strikeRate: 23.8, roi: 18.6, wins: 167, runs: 701, champions: 2, weight: "10-0" },
  { id: "j8", name: "Paul Townend", shortName: "P. Townend", strikeRate: 26.4, roi: 22.1, wins: 198, runs: 750, champions: 5, weight: "10-2" },
];

export const TRAINERS = [
  { id: "t1", name: "Aidan O'Brien", shortName: "A. O'Brien", strikeRate: 28.4, roi: 18.6, wins: 445, runs: 1566, champions: 14 },
  { id: "t2", name: "John Gosden", shortName: "J. Gosden", strikeRate: 24.7, roi: 14.2, wins: 312, runs: 1263, champions: 11 },
  { id: "t3", name: "Charlie Appleby", shortName: "C. Appleby", strikeRate: 26.1, roi: 16.8, wins: 289, runs: 1107, champions: 8 },
  { id: "t4", name: "Willie Mullins", shortName: "W. Mullins", strikeRate: 32.1, roi: 24.5, wins: 534, runs: 1662, champions: 19 },
  { id: "t5", name: "Nicky Henderson", shortName: "N. Henderson", strikeRate: 24.3, roi: 15.7, wins: 234, runs: 963, champions: 8 },
  { id: "t6", name: "Mark Johnston", shortName: "M. Johnston", strikeRate: 19.8, roi: 8.4, wins: 389, runs: 1965, champions: 5 },
  { id: "t7", name: "Roger Varian", shortName: "R. Varian", strikeRate: 21.2, roi: 11.6, wins: 178, runs: 840, champions: 3 },
  { id: "t8", name: "Andrew Balding", shortName: "A. Balding", strikeRate: 18.6, roi: 9.2, wins: 156, runs: 839, champions: 2 },
];

export const HORSES = [
  {
    id: "h1", name: "Thunder Bolt", age: 4, sex: "G", sire: "Frankel", dam: "Lightning Queen",
    owner: "Godolphin", trainer: "Charlie Appleby", rating: 118, color: "Bay",
    wins: 8, runs: 14, places: 12, winRate: 57.1, roi: 34.2,
    lastTrackId: "new", preferredGoing: "Good", preferredDistance: "1m2f",
    modelScore: 87, marketPct: 28.5, fairOdds: 3.2, marketOdds: 3.8, edge: 18.7,
    form: "1-1-2-1-1", speedFigures: [112, 115, 118, 116, 121],
    pace: "Prominent", drawBias: 0.82, confidence: 88,
    recentRuns: [
      { date: "2024-03-01", track: "Newmarket", dist: "1m2f", going: "Good", pos: 1, or: 115, ts: 118, jockey: "W. Buick", class: "G2" },
      { date: "2024-01-20", track: "Kempton", dist: "1m2f", going: "Std", pos: 1, or: 112, ts: 115, jockey: "W. Buick", class: "G3" },
      { date: "2023-11-15", track: "Ascot", dist: "1m2f", going: "GS", pos: 2, or: 110, ts: 112, jockey: "F. Dettori", class: "G2" },
      { date: "2023-09-08", track: "Goodwood", dist: "1m2f", going: "Good", pos: 1, or: 108, ts: 110, jockey: "W. Buick", class: "G3" },
      { date: "2023-07-20", track: "York", dist: "1m2f", going: "Good", pos: 1, or: 105, ts: 108, jockey: "W. Buick", class: "Listed" },
    ],
  },
  {
    id: "h2", name: "Desert Rose", age: 5, sex: "M", sire: "Sea The Stars", dam: "Sahara Night",
    owner: "Juddmonte Farms", trainer: "John Gosden", rating: 114, color: "Chestnut",
    wins: 6, runs: 18, places: 13, winRate: 33.3, roi: 18.4,
    lastTrackId: "asc", preferredGoing: "GF", preferredDistance: "1m",
    modelScore: 74, marketPct: 22.0, fairOdds: 4.5, marketOdds: 5.5, edge: 22.2,
    form: "2-1-1-3-1", speedFigures: [108, 111, 114, 112, 116],
    pace: "Hold-up", drawBias: 0.71, confidence: 72,
    recentRuns: [
      { date: "2024-03-05", track: "Ascot", dist: "1m", going: "GF", pos: 2, or: 113, ts: 116, jockey: "R. Moore", class: "G1" },
      { date: "2024-01-28", track: "Sandown", dist: "1m", going: "Good", pos: 1, or: 111, ts: 114, jockey: "R. Moore", class: "G2" },
      { date: "2023-10-12", track: "Newmarket", dist: "1m", going: "GS", pos: 1, or: 109, ts: 111, jockey: "R. Moore", class: "G3" },
      { date: "2023-08-02", track: "Goodwood", dist: "1m", going: "GF", pos: 3, or: 107, ts: 108, jockey: "O. Murphy", class: "G2" },
      { date: "2023-06-17", track: "Ascot", dist: "1m", going: "GF", pos: 1, or: 105, ts: 109, jockey: "R. Moore", class: "G3" },
    ],
  },
  {
    id: "h3", name: "Iron Duke", age: 6, sex: "G", sire: "Galileo", dam: "Steel Beauty",
    owner: "Michael Tabor", trainer: "Aidan O'Brien", rating: 121, color: "Dark Bay",
    wins: 10, runs: 20, places: 16, winRate: 50.0, roi: 28.9,
    lastTrackId: "che", preferredGoing: "GS", preferredDistance: "2m",
    modelScore: 91, marketPct: 35.0, fairOdds: 2.8, marketOdds: 3.2, edge: 12.5,
    form: "1-1-1-2-1", speedFigures: [118, 120, 121, 119, 123],
    pace: "Leader", drawBias: 0.91, confidence: 92,
    recentRuns: [
      { date: "2024-03-10", track: "Cheltenham", dist: "2m", going: "GS", pos: 1, or: 121, ts: 123, jockey: "R. Moore", class: "G1" },
      { date: "2024-02-03", track: "Haydock", dist: "2m", going: "Soft", pos: 1, or: 118, ts: 120, jockey: "R. Moore", class: "G2" },
      { date: "2023-12-26", track: "Kempton", dist: "2m", going: "Std", pos: 1, or: 116, ts: 119, jockey: "F. Dettori", class: "G2" },
      { date: "2023-11-04", track: "Ascot", dist: "2m", going: "GS", pos: 2, or: 115, ts: 117, jockey: "R. Moore", class: "G1" },
      { date: "2023-09-14", track: "Doncaster", dist: "2m", going: "Good", pos: 1, or: 113, ts: 116, jockey: "R. Moore", class: "G2" },
    ],
  },
  {
    id: "h4", name: "Velocity Star", age: 3, sex: "C", sire: "Dubawi", dam: "Starlight",
    owner: "Sheikh Mohammed", trainer: "Charlie Appleby", rating: 108, color: "Bay",
    wins: 4, runs: 7, places: 6, winRate: 57.1, roi: 42.1,
    lastTrackId: "new", preferredGoing: "Good", preferredDistance: "7f",
    modelScore: 78, marketPct: 18.5, fairOdds: 5.2, marketOdds: 6.0, edge: 15.4,
    form: "1-1-2-1-3", speedFigures: [100, 104, 107, 105, 109],
    pace: "Prominent", drawBias: 0.77, confidence: 76,
    recentRuns: [
      { date: "2024-03-08", track: "Newmarket", dist: "7f", going: "Good", pos: 1, or: 107, ts: 109, jockey: "W. Buick", class: "G3" },
      { date: "2024-02-10", track: "Kempton", dist: "7f", going: "Std", pos: 1, or: 105, ts: 107, jockey: "W. Buick", class: "Listed" },
      { date: "2023-10-28", track: "Newmarket", dist: "7f", going: "GS", pos: 2, or: 103, ts: 105, jockey: "W. Buick", class: "G3" },
      { date: "2023-08-19", track: "Goodwood", dist: "7f", going: "GF", pos: 1, or: 100, ts: 103, jockey: "J. Doyle", class: "Listed" },
      { date: "2023-07-01", track: "Ascot", dist: "7f", going: "GF", pos: 3, or: 98, ts: 100, jockey: "J. Doyle", class: "G3" },
    ],
  },
  {
    id: "h5", name: "Midnight Express", age: 7, sex: "G", sire: "Camelot", dam: "Dark Princess",
    owner: "Chris Wall", trainer: "Roger Varian", rating: 97, color: "Black",
    wins: 5, runs: 28, places: 14, winRate: 17.9, roi: -8.2,
    lastTrackId: "ling", preferredGoing: "AW", preferredDistance: "1m1f",
    modelScore: 52, marketPct: 12.0, fairOdds: 8.0, marketOdds: 10.0, edge: 25.0,
    form: "4-6-3-2-1", speedFigures: [88, 90, 93, 95, 97],
    pace: "Hold-up", drawBias: 0.55, confidence: 54,
    recentRuns: [
      { date: "2024-03-02", track: "Lingfield", dist: "1m1f", going: "Std", pos: 1, or: 96, ts: 97, jockey: "J. Doyle", class: "Hcap" },
      { date: "2024-02-17", track: "Kempton", dist: "1m1f", going: "Std", pos: 2, or: 94, ts: 95, jockey: "J. Doyle", class: "Hcap" },
      { date: "2023-12-09", track: "Lingfield", dist: "1m1f", going: "Std", pos: 3, or: 93, ts: 93, jockey: "T. Marquand", class: "Hcap" },
      { date: "2023-10-22", track: "Kempton", dist: "1m2f", going: "Std", pos: 6, or: 93, ts: 90, jockey: "T. Marquand", class: "Hcap" },
      { date: "2023-09-02", track: "Lingfield", dist: "1m", going: "Std", pos: 4, or: 94, ts: 88, jockey: "T. Marquand", class: "Hcap" },
    ],
  },
  {
    id: "h6", name: "Stellar Wind", age: 4, sex: "F", sire: "Kingman", dam: "Northern Light",
    owner: "Godolphin", trainer: "Charlie Appleby", rating: 112, color: "Grey",
    wins: 7, runs: 13, places: 11, winRate: 53.8, roi: 31.2,
    lastTrackId: "san", preferredGoing: "GF", preferredDistance: "1m2f",
    modelScore: 83, marketPct: 26.0, fairOdds: 3.7, marketOdds: 4.2, edge: 13.5,
    form: "1-2-1-1-2", speedFigures: [105, 108, 112, 110, 114],
    pace: "Midfield", drawBias: 0.78, confidence: 82,
    recentRuns: [
      { date: "2024-03-06", track: "Sandown", dist: "1m2f", going: "GF", pos: 1, or: 111, ts: 114, jockey: "W. Buick", class: "G2" },
      { date: "2024-01-15", track: "Kempton", dist: "1m2f", going: "Std", pos: 2, or: 109, ts: 112, jockey: "W. Buick", class: "G3" },
      { date: "2023-11-25", track: "Newmarket", dist: "1m2f", going: "GS", pos: 1, or: 107, ts: 110, jockey: "W. Buick", class: "G3" },
      { date: "2023-09-22", track: "Ascot", dist: "1m2f", going: "GF", pos: 1, or: 105, ts: 108, jockey: "J. Doyle", class: "Listed" },
      { date: "2023-07-29", track: "Goodwood", dist: "1m2f", going: "GF", pos: 2, or: 103, ts: 105, jockey: "J. Doyle", class: "G3" },
    ],
  },
];

export const RACES_TODAY = [
  {
    id: "r1", time: "12:30", track: "Newmarket", trackId: "new", name: "Craven Stakes",
    class: "G3", purse: "£75,000", distance: "1m", going: "Good",
    weather: "Sunny 14°C", runners: 8, type: "Flat", code: "Flat",
    predictabilityScore: 72, historicFavStrikeRate: 34.2,
    runners_list: [
      { id: "h1", name: "Thunder Bolt", draw: 3, weight: "9-2", jockeyId: "j3", trainerId: "t3", or: 118, ts: 121, modelPct: 38.5, marketPct: 28.5, fairOdds: 2.6, marketOdds: 3.5, edge: 34.6, confidence: 88, pace: "Prominent", going: 0.92, track: 0.88, distance: 0.95, form: 0.91, class_: 0.85, jockeyFit: 0.89 },
      { id: "h2", name: "Desert Rose", draw: 6, weight: "9-0", jockeyId: "j2", trainerId: "t2", or: 114, ts: 116, modelPct: 24.0, marketPct: 22.0, fairOdds: 4.2, marketOdds: 4.5, edge: 7.1, confidence: 74, pace: "Hold-up", going: 0.85, track: 0.72, distance: 0.78, form: 0.82, class_: 0.74, jockeyFit: 0.91 },
      { id: "h4", name: "Velocity Star", draw: 1, weight: "8-11", jockeyId: "j3", trainerId: "t3", or: 108, ts: 109, modelPct: 18.5, marketPct: 18.5, fairOdds: 5.4, marketOdds: 5.4, edge: 0.0, confidence: 64, pace: "Leader", going: 0.88, track: 0.81, distance: 0.71, form: 0.76, class_: 0.62, jockeyFit: 0.85 },
      { id: "h6", name: "Stellar Wind", draw: 4, weight: "8-9", jockeyId: "j4", trainerId: "t3", or: 112, ts: 114, modelPct: 19.0, marketPct: 26.0, fairOdds: 5.3, marketOdds: 3.8, edge: -28.3, confidence: 58, pace: "Midfield", going: 0.81, track: 0.76, distance: 0.88, form: 0.83, class_: 0.79, jockeyFit: 0.74 },
    ],
  },
  {
    id: "r2", time: "13:05", track: "Cheltenham", trackId: "che", name: "Champion Hurdle",
    class: "G1", purse: "£300,000", distance: "2m", going: "GS",
    weather: "Cloudy 8°C", runners: 10, type: "NH", code: "Hurdle",
    predictabilityScore: 61, historicFavStrikeRate: 28.7,
    runners_list: [
      { id: "h3", name: "Iron Duke", draw: 5, weight: "11-10", jockeyId: "j2", trainerId: "t1", or: 121, ts: 123, modelPct: 42.0, marketPct: 35.0, fairOdds: 2.4, marketOdds: 2.9, edge: 20.8, confidence: 91, pace: "Leader", going: 0.94, track: 0.95, distance: 0.96, form: 0.97, class_: 0.93, jockeyFit: 0.96 },
      { id: "h5", name: "Midnight Express", draw: 2, weight: "11-10", jockeyId: "j7", trainerId: "t5", or: 115, ts: 117, modelPct: 22.0, marketPct: 19.0, fairOdds: 4.5, marketOdds: 5.3, edge: 17.8, confidence: 68, pace: "Hold-up", going: 0.77, track: 0.82, distance: 0.86, form: 0.71, class_: 0.72, jockeyFit: 0.83 },
    ],
  },
  {
    id: "r3", time: "14:20", track: "Ascot", trackId: "asc", name: "Windsor Forest Stakes",
    class: "G2", purse: "£120,000", distance: "1m", going: "GF",
    weather: "Sunny 16°C", runners: 7, type: "Flat", code: "Flat",
    predictabilityScore: 78, historicFavStrikeRate: 38.4,
    runners_list: [
      { id: "h2", name: "Desert Rose", draw: 4, weight: "9-0", jockeyId: "j2", trainerId: "t2", or: 114, ts: 116, modelPct: 31.0, marketPct: 22.0, fairOdds: 3.2, marketOdds: 4.5, edge: 40.6, confidence: 84, pace: "Hold-up", going: 0.96, track: 0.89, distance: 0.94, form: 0.88, class_: 0.81, jockeyFit: 0.94 },
    ],
  },
  {
    id: "r4", time: "15:00", track: "Goodwood", trackId: "goo", name: "Goodwood Cup",
    class: "G1", purse: "£200,000", distance: "2m", going: "GF",
    weather: "Sunny 17°C", runners: 9, type: "Flat", code: "Flat",
    predictabilityScore: 68, historicFavStrikeRate: 32.1,
    runners_list: [],
  },
  {
    id: "r5", time: "15:45", track: "Kempton", trackId: "kem", name: "Brigadier Gerard Stakes",
    class: "G3", purse: "£55,000", distance: "1m2f", going: "Std",
    weather: "Cloudy 12°C", runners: 6, type: "AW", code: "AW",
    predictabilityScore: 84, historicFavStrikeRate: 42.3,
    runners_list: [],
  },
  {
    id: "r6", time: "16:30", track: "York", trackId: "york", name: "Yorkshire Cup",
    class: "G2", purse: "£100,000", distance: "1m6f", going: "Good",
    weather: "Overcast 11°C", runners: 8, type: "Flat", code: "Flat",
    predictabilityScore: 71, historicFavStrikeRate: 35.8,
    runners_list: [],
  },
];

// KPI sparkline data
export const SPARKLINES = {
  winStrikeRate: [24.1, 25.3, 23.8, 26.0, 27.2, 26.8, 28.4],
  roi: [10.2, 11.8, 9.4, 12.1, 14.3, 15.1, 15.8],
  valueBets: [3, 5, 4, 6, 7, 5, 5],
  modelAccuracy: [82, 84, 83, 86, 87, 85, 87],
  bestEdge: [18.2, 20.1, 21.5, 22.8, 23.4, 24.0, 24.5],
  liveRaces: [1, 2, 1, 3, 2, 3, 3],
};

// Heatmap data: 7 tracks × 8 time slots
export const HEATMAP_DATA = Array.from({ length: 8 }, (_, timeIdx) =>
  Array.from({ length: 7 }, (_, trackIdx) => ({
    timeIdx,
    trackIdx,
    edge: Math.random() * 0.9 + 0.05,
    label: `${trackIdx}-${timeIdx}`,
  }))
);

export const HEATMAP_TIMES = ["11:00", "11:30", "12:00", "12:30", "13:00", "13:30", "14:00", "14:30"];
export const HEATMAP_TRACKS = ["Newmarket", "Cheltenham", "Ascot", "Goodwood", "Kempton", "York", "Haydock"];

// Performance chart data
export const PERFORMANCE_DATA = {
  daily: [
    { date: "Mar 1", roi: 0, cumRoi: 0 },
    { date: "Mar 3", roi: 3.2, cumRoi: 3.2 },
    { date: "Mar 5", roi: -1.4, cumRoi: 1.8 },
    { date: "Mar 7", roi: 5.6, cumRoi: 7.4 },
    { date: "Mar 9", roi: 2.1, cumRoi: 9.5 },
    { date: "Mar 11", roi: -0.8, cumRoi: 8.7 },
    { date: "Mar 13", roi: 4.3, cumRoi: 13.0 },
    { date: "Mar 15", roi: 2.8, cumRoi: 15.8 },
  ],
  weekly: [
    { date: "W1", roi: 8.4, cumRoi: 8.4 },
    { date: "W2", roi: -2.1, cumRoi: 6.3 },
    { date: "W3", roi: 12.8, cumRoi: 19.1 },
    { date: "W4", roi: 5.2, cumRoi: 24.3 },
    { date: "W5", roi: -3.4, cumRoi: 20.9 },
    { date: "W6", roi: 9.6, cumRoi: 30.5 },
  ],
  monthly: [
    { date: "Oct", roi: 12.3, cumRoi: 12.3 },
    { date: "Nov", roi: -4.2, cumRoi: 8.1 },
    { date: "Dec", roi: 18.6, cumRoi: 26.7 },
    { date: "Jan", roi: 8.4, cumRoi: 35.1 },
    { date: "Feb", roi: -2.8, cumRoi: 32.3 },
    { date: "Mar", roi: 15.8, cumRoi: 48.1 },
  ],
};

// Betting signals
export const BETTING_SIGNALS = [
  { id: "s1", time: "12:30", race: "Craven Stakes", track: "Newmarket", topPick: "Thunder Bolt", fairOdds: 2.6, marketOdds: 3.5, edge: 34.6, confidence: 88, signal: "Value", type: "Flat" },
  { id: "s2", time: "13:05", race: "Champion Hurdle", track: "Cheltenham", topPick: "Iron Duke", fairOdds: 2.4, marketOdds: 2.9, edge: 20.8, confidence: 91, signal: "Strong", type: "Hurdle" },
  { id: "s3", time: "14:20", race: "Windsor Forest", track: "Ascot", topPick: "Desert Rose", fairOdds: 3.2, marketOdds: 4.5, edge: 40.6, confidence: 84, signal: "Value", type: "Flat" },
  { id: "s4", time: "15:00", race: "Goodwood Cup", track: "Goodwood", topPick: "Night Rider", fairOdds: 5.0, marketOdds: 4.2, edge: -16.0, confidence: 48, signal: "Lay", type: "Flat" },
  { id: "s5", time: "15:45", race: "Brigadier Gerard", track: "Kempton", topPick: "Stellar Wind", fairOdds: 3.7, marketOdds: 5.0, edge: 35.1, confidence: 79, signal: "Value", type: "AW" },
  { id: "s6", time: "16:30", race: "Yorkshire Cup", track: "York", topPick: "Monsoon Fury", fairOdds: 4.8, marketOdds: 6.0, edge: 25.0, confidence: 72, signal: "Each-Way", type: "Flat" },
];

// Track bias data
export const TRACK_BIAS = [
  { track: "Newmarket", drawBias: 0.82, paceBias: 0.68, favSR: 34.2, upsetFreq: 0.28, going: "Good" },
  { track: "Cheltenham", drawBias: 0.45, paceBias: 0.78, favSR: 28.7, upsetFreq: 0.41, going: "GS" },
  { track: "Ascot", drawBias: 0.71, paceBias: 0.62, favSR: 38.4, upsetFreq: 0.22, going: "GF" },
  { track: "Goodwood", drawBias: 0.58, paceBias: 0.72, favSR: 32.1, upsetFreq: 0.35, going: "GF" },
  { track: "Kempton", drawBias: 0.64, paceBias: 0.55, favSR: 42.3, upsetFreq: 0.18, going: "Std" },
];

// Portfolio data
export const PORTFOLIO = {
  bankroll: 10000,
  startBankroll: 8200,
  exposure: 840,
  openBets: 4,
  settledBets: 127,
  roi: 21.9,
  winRate: 34.6,
  avgStake: 82,
  clv: 8.4,
  maxDrawdown: -12.4,
  currentDrawdown: -2.8,
};

export const EQUITY_CURVE = [
  { date: "Oct 1", value: 8200 },
  { date: "Oct 15", value: 8640 },
  { date: "Nov 1", value: 8380 },
  { date: "Nov 15", value: 9120 },
  { date: "Dec 1", value: 9480 },
  { date: "Dec 15", value: 8740 },
  { date: "Jan 1", value: 9280 },
  { date: "Jan 15", value: 9680 },
  { date: "Feb 1", value: 10120 },
  { date: "Feb 15", value: 9840 },
  { date: "Mar 1", value: 10280 },
  { date: "Mar 15", value: 10000 },
];

export const BET_HISTORY = [
  { id: "b1", date: "2024-03-14", race: "Craven Trial", track: "Newmarket", horse: "Thunder Bolt", stake: 120, odds: 3.5, status: "Won", pnl: 300, clv: 12.4, strategy: "Value" },
  { id: "b2", date: "2024-03-13", race: "Weatherby's", track: "Doncaster", horse: "Desert Storm", stake: 80, odds: 5.0, status: "Lost", pnl: -80, clv: -4.2, strategy: "Model" },
  { id: "b3", date: "2024-03-12", race: "Greenham", track: "Newbury", horse: "Velocity Star", stake: 60, odds: 6.0, status: "Won", pnl: 300, clv: 18.6, strategy: "Value" },
  { id: "b4", date: "2024-03-11", race: "Lincoln Hcap", track: "Doncaster", horse: "Night Hawk", stake: 100, odds: 4.2, status: "Place", pnl: 56, clv: 8.2, strategy: "E/W" },
  { id: "b5", date: "2024-03-10", race: "Champion Hurdle", track: "Cheltenham", horse: "Iron Duke", stake: 200, odds: 2.9, status: "Won", pnl: 380, clv: 22.1, strategy: "Strong" },
  { id: "b6", date: "2024-03-09", race: "Triumph Hurdle", track: "Cheltenham", horse: "Apollo Star", stake: 80, odds: 7.0, status: "Lost", pnl: -80, clv: 3.4, strategy: "Model" },
  { id: "b7", date: "2024-03-08", race: "Queen Mother", track: "Cheltenham", horse: "Steel Force", stake: 150, odds: 3.8, status: "Won", pnl: 420, clv: 15.8, strategy: "Value" },
  { id: "b8", date: "2024-03-07", race: "Mares Hurdle", track: "Cheltenham", horse: "Lady Luck", stake: 60, odds: 4.5, status: "Lost", pnl: -60, clv: -2.1, strategy: "Model" },
];

// Odds movement data per horse
export const ODDS_MOVEMENT = {
  h1: [
    { time: "09:00", odds: 4.2 }, { time: "10:00", odds: 4.0 }, { time: "11:00", odds: 3.8 },
    { time: "12:00", odds: 3.6 }, { time: "12:15", odds: 3.5 }, { time: "12:25", odds: 3.5 },
  ],
  h2: [
    { time: "09:00", odds: 5.0 }, { time: "10:00", odds: 5.2 }, { time: "11:00", odds: 5.5 },
    { time: "12:00", odds: 5.4 }, { time: "12:15", odds: 5.5 }, { time: "12:25", odds: 5.5 },
  ],
  h3: [
    { time: "09:00", odds: 3.4 }, { time: "10:00", odds: 3.2 }, { time: "11:00", odds: 3.0 },
    { time: "12:00", odds: 2.9 }, { time: "12:15", odds: 2.9 }, { time: "12:25", odds: 2.9 },
  ],
};

// Jockey stats by track
export const JOCKEY_TRACK_STATS = [
  { jockeyId: "j1", trackId: "asc", wins: 28, runs: 112, strikeRate: 25.0, roi: 18.4 },
  { jockeyId: "j1", trackId: "new", wins: 34, runs: 124, strikeRate: 27.4, roi: 22.1 },
  { jockeyId: "j2", trackId: "asc", wins: 41, runs: 156, strikeRate: 26.3, roi: 20.8 },
  { jockeyId: "j2", trackId: "che", wins: 18, runs: 72, strikeRate: 25.0, roi: 16.4 },
  { jockeyId: "j3", trackId: "new", wins: 52, runs: 198, strikeRate: 26.3, roi: 19.6 },
  { jockeyId: "j7", trackId: "che", wins: 29, runs: 88, strikeRate: 33.0, roi: 28.4 },
  { jockeyId: "j8", trackId: "che", wins: 38, runs: 112, strikeRate: 33.9, roi: 31.2 },
];

// News/stable intel
export const STABLE_INTEL = [
  { id: "n1", type: "NR", text: "Golden Arrow - withdrawn Newmarket (going)", time: "09:42", sentiment: "negative" },
  { id: "n2", type: "going", text: "Cheltenham going changed to Soft, Good-to-Soft in places", time: "08:15", sentiment: "warning" },
  { id: "n3", type: "trainer", text: "Appleby reports Thunder Bolt in excellent form, step up in trip", time: "07:30", sentiment: "positive" },
  { id: "n4", type: "jockey", text: "R. Moore booked for Iron Duke – positive booking", time: "10:05", sentiment: "positive" },
  { id: "n5", type: "market", text: "Desert Rose steamer – 6.0 → 4.5 in last 30 mins", time: "11:28", sentiment: "positive" },
  { id: "n6", type: "NR", text: "Night Hawk declared non-runner York 14:45", time: "11:55", sentiment: "negative" },
];

// Calendar heatmap data
export const CALENDAR_PNL: Record<string, number> = {
  "2024-03-01": 85, "2024-03-02": -40, "2024-03-03": 120, "2024-03-04": 60,
  "2024-03-05": -20, "2024-03-06": 200, "2024-03-07": -60, "2024-03-08": 420,
  "2024-03-09": -80, "2024-03-10": 380, "2024-03-11": 56, "2024-03-12": 300,
  "2024-03-13": -80, "2024-03-14": 300, "2024-03-15": 0,
};

// Monte Carlo sim data
export const MONTE_CARLO_DATA = Array.from({ length: 30 }, (_, i) => ({
  day: i + 1,
  median: 10000 + i * 45 + Math.sin(i * 0.8) * 120,
  p10: 10000 + i * 20 - i * 8,
  p90: 10000 + i * 70 + i * 12,
  p5: 10000 + i * 10 - i * 16,
  p95: 10000 + i * 85 + i * 18,
}));

// Strategy performance
export const STRATEGY_PERF = [
  { name: "Value", bets: 48, wins: 19, roi: 24.3, profit: 1168 },
  { name: "Model", bets: 42, wins: 15, roi: 12.8, profit: 538 },
  { name: "Strong Signal", bets: 22, wins: 11, roi: 38.2, profit: 840 },
  { name: "Each-Way", bets: 15, wins: 8, roi: 18.6, profit: 279 },
];
