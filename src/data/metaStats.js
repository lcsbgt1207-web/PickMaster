/**
 * META_STATS — Statistiques méta réalistes pour la patch 14.1
 * Structure : { [championId]: { [role]: { winrate, pickrate, banrate, tier } } }
 *
 * Tiers basés sur les winrates :
 *   S  → winrate >= 53%
 *   A  → winrate 51–52.9%
 *   B  → winrate 49–50.9%
 *   C  → winrate 47–48.9%
 *   D  → winrate < 47%
 */

function tier(wr) {
  if (wr >= 53) return 'S'
  if (wr >= 51) return 'A'
  if (wr >= 49) return 'B'
  if (wr >= 47) return 'C'
  return 'D'
}

function s(wr, pr, br) {
  return { winrate: wr, pickrate: pr, banrate: br, tier: tier(wr) }
}

export const META_STATS = {
  Aatrox: {
    Top:    s(51.2,  8.3, 12.1),
    Jungle: s(47.1,  1.2,  2.0),
  },
  Ahri: {
    Mid:     s(52.4, 10.1,  6.3),
    Support: s(48.0,  0.8,  0.5),
  },
  Akali: {
    Mid:    s(49.8,  7.2, 18.0),
    Top:    s(48.5,  2.1,  4.5),
  },
  Akshan: {
    Mid:    s(50.1,  3.4,  2.2),
    ADC:    s(48.9,  1.5,  1.0),
  },
  Alistar: {
    Support: s(50.7,  4.2,  5.1),
  },
  Amumu: {
    Jungle:  s(53.1,  7.8,  8.0),
    Support: s(51.4,  2.3,  3.5),
  },
  Anivia: {
    Mid:     s(52.0,  2.8,  1.8),
  },
  Annie: {
    Mid:     s(51.5,  3.1,  2.0),
    Support: s(50.2,  1.4,  1.0),
  },
  Aphelios: {
    ADC:     s(50.3,  6.5,  7.2),
  },
  Ashe: {
    ADC:     s(51.8,  9.2,  4.5),
    Support: s(49.5,  1.2,  0.8),
  },
  AurelionSol: {
    Mid:     s(53.4,  5.6, 10.0),
  },
  Azir: {
    Mid:     s(47.9,  3.8,  5.5),
  },
  Bard: {
    Support: s(51.1,  3.9,  2.4),
  },
  Belveth: {
    Jungle:  s(49.7,  4.2,  5.8),
  },
  Blitzcrank: {
    Support: s(51.9,  7.4, 22.0),
  },
  Brand: {
    Support: s(51.2,  5.8,  6.0),
    Mid:     s(49.8,  1.5,  1.2),
    Jungle:  s(48.5,  0.7,  0.5),
  },
  Braum: {
    Support: s(51.5,  4.6,  4.8),
  },
  Briar: {
    Jungle:  s(51.0,  4.7,  8.5),
    Top:     s(48.2,  0.8,  0.5),
  },
  Caitlyn: {
    ADC:     s(51.7, 12.0,  9.5),
  },
  Camille: {
    Top:     s(51.4,  5.9,  6.2),
    Jungle:  s(48.7,  0.9,  0.6),
  },
  Cassiopeia: {
    Mid:     s(51.8,  3.2,  3.5),
    Top:     s(50.5,  0.8,  0.4),
  },
  ChoGath: {
    Top:     s(52.3,  5.4,  4.5),
    Jungle:  s(50.1,  1.2,  0.8),
    Mid:     s(49.6,  0.7,  0.4),
  },
  Corki: {
    Mid:     s(49.1,  2.8,  1.5),
  },
  Darius: {
    Top:     s(52.0, 11.2, 15.0),
  },
  Diana: {
    Jungle:  s(51.6,  5.3,  6.0),
    Mid:     s(50.8,  2.4,  2.2),
  },
  DrMundo: {
    Top:     s(52.5,  6.1,  5.5),
    Jungle:  s(50.9,  1.8,  1.2),
  },
  Draven: {
    ADC:     s(51.0,  5.2, 14.0),
  },
  Ekko: {
    Jungle:  s(50.4,  5.5,  7.0),
    Mid:     s(49.6,  2.8,  3.5),
  },
  Elise: {
    Jungle:  s(50.2,  3.8,  3.0),
  },
  Evelynn: {
    Jungle:  s(50.8,  4.1,  5.5),
  },
  Ezreal: {
    ADC:     s(49.5, 14.5,  5.0),
    Jungle:  s(47.2,  0.6,  0.3),
  },
  Fiddlesticks: {
    Jungle:  s(53.2,  4.9,  6.5),
    Support: s(50.1,  0.8,  0.5),
  },
  Fiora: {
    Top:     s(51.9,  7.8,  9.5),
  },
  Fizz: {
    Mid:     s(51.4,  5.2,  8.5),
    Jungle:  s(48.9,  0.8,  0.5),
  },
  Galio: {
    Mid:     s(51.0,  5.6,  5.8),
    Support: s(49.5,  1.4,  1.0),
  },
  Gangplank: {
    Top:     s(49.8,  4.2,  7.0),
  },
  Garen: {
    Top:     s(52.1,  9.5,  5.0),
    Mid:     s(50.3,  1.2,  0.8),
  },
  Gnar: {
    Top:     s(50.7,  4.8,  4.5),
  },
  Gragas: {
    Jungle:  s(50.5,  3.9,  3.5),
    Top:     s(49.4,  1.2,  0.8),
    Support: s(48.8,  0.7,  0.4),
  },
  Graves: {
    Jungle:  s(49.7,  4.9,  4.8),
    Top:     s(48.5,  0.7,  0.4),
  },
  Gwen: {
    Top:     s(51.3,  5.1,  6.5),
    Jungle:  s(49.2,  1.0,  0.7),
  },
  Hecarim: {
    Jungle:  s(51.8,  6.2,  9.0),
  },
  Heimerdinger: {
    Mid:     s(52.7,  2.1,  4.5),
    Top:     s(51.5,  1.2,  2.0),
    Support: s(50.8,  0.9,  1.5),
  },
  Hwei: {
    Mid:     s(50.6,  5.8,  4.5),
    Support: s(49.3,  1.5,  1.0),
  },
  Illaoi: {
    Top:     s(52.8,  5.9,  8.5),
  },
  Irelia: {
    Top:     s(49.2,  6.5, 18.0),
    Mid:     s(48.0,  2.1,  5.0),
  },
  Ivern: {
    Jungle:  s(52.4,  2.3,  2.0),
    Support: s(50.5,  0.8,  0.4),
  },
  Janna: {
    Support: s(52.9,  8.5,  7.5),
  },
  JarvanIV: {
    Jungle:  s(51.2,  5.5,  4.5),
    Top:     s(49.0,  0.8,  0.4),
  },
  Jax: {
    Top:     s(51.6,  8.2,  8.0),
    Jungle:  s(50.3,  2.5,  2.0),
  },
  Jayce: {
    Top:     s(49.5,  4.2,  5.0),
    Mid:     s(48.8,  1.5,  1.8),
  },
  Jhin: {
    ADC:     s(51.5, 13.5,  7.0),
  },
  Jinx: {
    ADC:     s(53.1, 15.2, 12.0),
  },
  KSante: {
    Top:     s(48.5,  5.8, 10.5),
  },
  KaiSa: {
    ADC:     s(50.8, 11.8,  7.5),
  },
  Kalista: {
    ADC:     s(49.3,  3.8, 12.0),
  },
  Karma: {
    Support: s(51.4,  6.8,  4.5),
    Mid:     s(49.5,  1.2,  0.8),
    Top:     s(48.8,  0.7,  0.4),
  },
  Karthus: {
    Jungle:  s(52.5,  4.5,  6.0),
    Mid:     s(51.0,  2.1,  2.5),
    ADC:     s(49.8,  0.8,  0.5),
  },
  Kassadin: {
    Mid:     s(53.0,  5.2,  9.5),
  },
  Katarina: {
    Mid:     s(50.5,  6.8, 10.0),
    Jungle:  s(48.5,  1.0,  1.5),
  },
  Kayle: {
    Top:     s(51.1,  4.5,  5.5),
    Mid:     s(49.8,  1.0,  0.8),
  },
  Kayn: {
    Jungle:  s(51.7,  8.5,  9.5),
  },
  Kennen: {
    Top:     s(50.9,  2.8,  2.5),
    Mid:     s(49.5,  0.8,  0.5),
  },
  KhaZix: {
    Jungle:  s(51.5,  7.2, 11.0),
  },
  Kindred: {
    Jungle:  s(50.3,  4.1,  5.5),
  },
  Kled: {
    Top:     s(51.8,  2.5,  2.0),
  },
  KogMaw: {
    ADC:     s(53.4,  4.8,  4.5),
    Support: s(49.5,  0.5,  0.3),
  },
  LeBlanc: {
    Mid:     s(50.7,  7.5, 14.0),
    Support: s(48.5,  1.2,  2.0),
  },
  LeeSin: {
    Jungle:  s(49.2, 11.5, 10.5),
  },
  Leona: {
    Support: s(51.8,  9.2,  9.5),
  },
  Lillia: {
    Jungle:  s(52.1,  5.4,  6.0),
  },
  Lissandra: {
    Mid:     s(52.3,  3.2,  3.5),
    Top:     s(50.5,  0.8,  0.5),
  },
  Lucian: {
    ADC:     s(49.8,  7.5,  6.0),
    Mid:     s(48.5,  1.8,  1.5),
  },
  Lulu: {
    Support: s(52.6,  9.8,  8.5),
    Top:     s(49.5,  0.8,  0.5),
  },
  Lux: {
    Support: s(51.3, 10.5,  7.0),
    Mid:     s(50.5,  3.8,  3.0),
  },
  Malphite: {
    Top:     s(52.7,  7.2,  6.5),
    Support: s(51.5,  2.5,  2.5),
    Jungle:  s(49.8,  0.8,  0.5),
  },
  Malzahar: {
    Mid:     s(52.5,  4.5,  9.0),
    Support: s(50.8,  1.2,  2.0),
  },
  Maokai: {
    Support: s(53.5,  7.5,  8.0),
    Top:     s(51.8,  2.8,  3.0),
    Jungle:  s(50.5,  1.5,  1.2),
  },
  MasterYi: {
    Jungle:  s(50.9,  6.8, 18.0),
  },
  Milio: {
    Support: s(52.2,  6.2,  5.5),
  },
  MissFortune: {
    ADC:     s(52.4, 10.8,  6.5),
    Support: s(50.5,  2.1,  1.5),
  },
  Mordekaiser: {
    Top:     s(52.0,  8.5,  9.5),
    Jungle:  s(49.8,  1.0,  0.8),
  },
  Morgana: {
    Support: s(51.7,  8.9,  8.0),
    Mid:     s(49.5,  1.2,  0.8),
    Jungle:  s(48.8,  0.6,  0.4),
  },
  Naafiri: {
    Mid:     s(51.5,  3.8,  4.5),
    Jungle:  s(49.7,  1.0,  0.8),
  },
  Nami: {
    Support: s(52.8,  8.5,  7.0),
  },
  Nasus: {
    Top:     s(52.3,  6.5,  5.0),
    Jungle:  s(49.5,  0.8,  0.4),
  },
  Nautilus: {
    Support: s(51.2,  9.5, 14.0),
    Jungle:  s(49.5,  1.0,  0.8),
  },
  Neeko: {
    Mid:     s(51.8,  3.5,  3.0),
    Support: s(50.5,  1.2,  0.8),
  },
  Nidalee: {
    Jungle:  s(49.0,  3.2,  3.0),
  },
  Nilah: {
    ADC:     s(51.5,  2.8,  3.0),
  },
  Nocturne: {
    Jungle:  s(51.9,  5.5,  7.5),
    Top:     s(49.5,  0.8,  0.5),
  },
  Nunu: {
    Jungle:  s(53.0,  5.8,  6.5),
    Support: s(50.2,  0.6,  0.4),
  },
  Olaf: {
    Jungle:  s(51.4,  4.5,  5.0),
    Top:     s(50.8,  2.5,  2.2),
  },
  Orianna: {
    Mid:     s(51.2,  5.8,  4.5),
  },
  Ornn: {
    Top:     s(51.7,  4.8,  4.0),
  },
  Pantheon: {
    Support: s(51.5,  5.2,  7.5),
    Top:     s(50.2,  2.8,  3.5),
    Mid:     s(49.8,  1.5,  2.0),
    Jungle:  s(48.5,  0.8,  0.5),
  },
  Poppy: {
    Jungle:  s(51.8,  3.8,  3.5),
    Top:     s(50.5,  2.2,  2.0),
    Support: s(50.0,  1.5,  1.2),
  },
  Pyke: {
    Support: s(49.8,  6.5, 15.0),
    Mid:     s(48.5,  1.2,  2.5),
  },
  Qiyana: {
    Mid:     s(49.5,  4.2,  7.0),
    Jungle:  s(47.8,  0.8,  1.0),
  },
  Quinn: {
    Top:     s(51.2,  2.5,  2.0),
    ADC:     s(49.5,  0.5,  0.3),
  },
  Rakan: {
    Support: s(51.9,  5.8,  7.5),
  },
  Rammus: {
    Jungle:  s(52.5,  3.8,  4.5),
  },
  RekSai: {
    Jungle:  s(51.0,  2.8,  2.5),
  },
  Rell: {
    Support: s(51.5,  4.2,  4.0),
    Jungle:  s(49.5,  0.7,  0.4),
  },
  RenataGlasc: {
    Support: s(51.2,  3.5,  3.0),
  },
  Renekton: {
    Top:     s(50.5,  7.2,  7.5),
    Jungle:  s(48.5,  0.8,  0.5),
  },
  Rengar: {
    Jungle:  s(50.8,  4.8,  9.5),
    Top:     s(49.2,  0.8,  1.5),
  },
  Riven: {
    Top:     s(49.5,  6.8, 10.0),
    Jungle:  s(47.5,  0.8,  1.2),
  },
  Rumble: {
    Top:     s(50.8,  2.8,  3.5),
    Jungle:  s(49.5,  0.8,  0.7),
    Mid:     s(49.0,  0.7,  0.5),
  },
  Ryze: {
    Mid:     s(48.5,  3.5,  6.0),
    Top:     s(47.8,  0.8,  1.0),
  },
  Samira: {
    ADC:     s(51.2,  6.5, 12.0),
  },
  Sejuani: {
    Jungle:  s(51.5,  3.8,  3.5),
    Top:     s(49.5,  0.6,  0.4),
    Support: s(49.0,  0.5,  0.3),
  },
  Senna: {
    Support: s(51.8,  7.8,  6.5),
    ADC:     s(50.2,  1.8,  1.0),
  },
  Seraphine: {
    Support: s(52.1,  5.5,  5.0),
    Mid:     s(50.5,  1.5,  1.0),
    ADC:     s(49.8,  0.8,  0.4),
  },
  Sett: {
    Top:     s(51.5,  7.5,  7.0),
    Jungle:  s(49.5,  1.0,  0.5),
    Support: s(49.0,  0.8,  0.5),
  },
  Shaco: {
    Jungle:  s(50.2,  4.5, 12.0),
    Support: s(48.5,  0.7,  1.5),
  },
  Shen: {
    Top:     s(51.8,  5.8,  5.0),
    Support: s(50.5,  1.5,  1.0),
  },
  Shyvana: {
    Jungle:  s(51.2,  3.5,  3.0),
    Top:     s(49.5,  0.5,  0.3),
  },
  Singed: {
    Top:     s(51.5,  2.2,  2.5),
    Support: s(49.8,  0.5,  0.5),
  },
  Sion: {
    Top:     s(51.9,  5.5,  5.0),
    Support: s(50.2,  0.8,  0.5),
    Jungle:  s(49.5,  0.5,  0.3),
  },
  Sivir: {
    ADC:     s(51.5,  5.2,  3.5),
  },
  Skarner: {
    Jungle:  s(52.0,  4.2,  5.0),
    Top:     s(50.5,  0.8,  0.5),
  },
  Sona: {
    Support: s(53.5,  4.5,  4.0),
  },
  Soraka: {
    Support: s(53.2,  6.8,  7.5),
  },
  Swain: {
    Support: s(51.8,  4.5,  5.0),
    Mid:     s(50.8,  2.2,  2.5),
    Top:     s(50.2,  1.2,  1.0),
  },
  Sylas: {
    Mid:     s(50.5,  6.8,  9.0),
    Jungle:  s(49.2,  1.5,  1.5),
  },
  Syndra: {
    Mid:     s(51.0,  5.5,  8.0),
  },
  TahmKench: {
    Support: s(52.0,  4.2,  7.0),
    Top:     s(51.2,  2.5,  3.5),
  },
  Taliyah: {
    Jungle:  s(51.5,  3.2,  4.0),
    Mid:     s(50.2,  1.2,  1.0),
  },
  Talon: {
    Mid:     s(50.8,  4.8,  7.0),
    Jungle:  s(49.5,  1.8,  2.0),
  },
  Taric: {
    Support: s(51.8,  2.5,  2.0),
  },
  Teemo: {
    Top:     s(51.5,  5.8, 18.0),
    Mid:     s(50.2,  0.8,  2.5),
  },
  Thresh: {
    Support: s(52.0, 12.5, 11.0),
  },
  Tristana: {
    ADC:     s(51.2,  5.8,  5.5),
    Mid:     s(50.5,  1.5,  1.2),
  },
  Trundle: {
    Jungle:  s(52.2,  3.5,  3.0),
    Top:     s(51.5,  2.2,  2.0),
    Support: s(50.0,  0.8,  0.5),
  },
  Tryndamere: {
    Top:     s(52.5,  4.8,  8.5),
    Jungle:  s(50.2,  0.8,  0.5),
  },
  TwistedFate: {
    Mid:     s(50.5,  4.2,  5.5),
    ADC:     s(48.5,  0.5,  0.3),
  },
  Twitch: {
    ADC:     s(51.0,  4.5,  5.0),
    Jungle:  s(49.5,  0.8,  0.5),
  },
  Udyr: {
    Jungle:  s(51.8,  4.2,  4.5),
    Top:     s(50.5,  1.2,  1.0),
  },
  Urgot: {
    Top:     s(52.1,  5.5,  6.5),
  },
  Varus: {
    ADC:     s(51.2,  6.5,  4.5),
    Mid:     s(49.8,  1.2,  0.8),
    Support: s(48.5,  0.5,  0.3),
  },
  Vayne: {
    ADC:     s(50.2,  7.5, 18.0),
    Top:     s(49.5,  2.5,  4.0),
  },
  Veigar: {
    Mid:     s(52.5,  6.2,  8.0),
    Support: s(51.0,  2.5,  3.0),
    ADC:     s(49.8,  0.5,  0.4),
  },
  VelKoz: {
    Support: s(52.8,  3.5,  3.0),
    Mid:     s(51.5,  1.5,  1.0),
  },
  Vex: {
    Mid:     s(52.5,  6.5,  7.0),
    Jungle:  s(49.5,  0.8,  0.5),
  },
  Vi: {
    Jungle:  s(51.5,  5.8,  5.5),
  },
  Viego: {
    Jungle:  s(50.5,  8.5, 13.0),
  },
  Viktor: {
    Mid:     s(51.2,  4.5,  5.5),
  },
  Vladimir: {
    Mid:     s(51.8,  5.2,  6.5),
    Top:     s(50.8,  2.8,  3.0),
  },
  Volibear: {
    Top:     s(52.0,  6.5,  8.0),
    Jungle:  s(51.2,  3.5,  4.5),
  },
  Warwick: {
    Jungle:  s(52.8,  7.2,  6.5),
    Top:     s(51.0,  1.5,  1.0),
  },
  Wukong: {
    Jungle:  s(51.5,  4.8,  5.0),
    Top:     s(50.5,  2.5,  2.5),
  },
  Xayah: {
    ADC:     s(51.0,  5.5,  7.0),
  },
  Xerath: {
    Support: s(52.2,  4.5,  4.0),
    Mid:     s(51.0,  1.8,  1.5),
  },
  XinZhao: {
    Jungle:  s(51.8,  5.2,  5.5),
  },
  Yasuo: {
    Mid:     s(50.2, 12.5, 22.0),
    Top:     s(49.5,  4.5,  8.0),
    ADC:     s(48.5,  0.8,  1.5),
  },
  Yone: {
    Mid:     s(50.8, 11.0, 19.0),
    Top:     s(50.2,  4.8,  8.0),
  },
  Yorick: {
    Top:     s(52.0,  4.2,  5.5),
  },
  Yuumi: {
    Support: s(46.5,  4.5, 30.0),
  },
  Zac: {
    Jungle:  s(52.5,  5.5,  6.0),
    Top:     s(50.8,  1.2,  0.8),
    Support: s(50.2,  0.7,  0.5),
  },
  Zed: {
    Mid:     s(50.5,  8.8, 25.0),
    Jungle:  s(49.0,  1.5,  3.5),
  },
  Zeri: {
    ADC:     s(50.2,  5.5,  8.5),
  },
  Ziggs: {
    Mid:     s(51.5,  3.8,  3.0),
    ADC:     s(50.8,  2.5,  1.5),
    Support: s(49.5,  0.5,  0.3),
  },
  Zilean: {
    Support: s(52.8,  3.2,  2.5),
    Mid:     s(50.5,  0.8,  0.4),
  },
  Zoe: {
    Mid:     s(51.2,  5.2,  7.0),
    Support: s(49.0,  0.8,  1.0),
  },
  Zyra: {
    Support: s(52.0,  5.5,  5.5),
    Mid:     s(50.5,  0.8,  0.5),
    Jungle:  s(49.5,  0.5,  0.3),
  },
}

/**
 * Returns the primary role of a champion (the role with highest pickrate).
 * @param {string} championId
 * @returns {string|null}
 */
export function getPrimaryRole(championId) {
  const roles = META_STATS[championId]
  if (!roles) return null
  let best = null
  let bestPr = -1
  for (const [role, stats] of Object.entries(roles)) {
    if (stats.pickrate > bestPr) {
      bestPr = stats.pickrate
      best = role
    }
  }
  return best
}

/**
 * Returns the stats for a champion in a specific role, or null.
 * @param {string} championId
 * @param {string} role
 * @returns {Object|null}
 */
export function getChampionStats(championId, role) {
  return META_STATS[championId]?.[role] ?? null
}
