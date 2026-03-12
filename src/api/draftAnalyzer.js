// ============================================================
// draftAnalyzer.js — Moteur d'analyse de draft local (sans API)
// ============================================================

import { META_STATS, getPrimaryRole, getChampionStats } from '../data/metaStats.js'

// ─── Base de synergies (50+) ────────────────────────────────
const SYNERGIES = [
  // Yasuo / Yone combos
  { champs: ['Yasuo', 'Malphite'], score: 95, label: 'Combo ultime dévastateur', desc: 'Le R de Malphite lance toute une équipe en l\'air pour Yasuo.' },
  { champs: ['Yasuo', 'Orianna'], score: 90, label: 'Combo ultime classique', desc: 'La balle d\'Orianna regroupe, Yasuo exécute.' },
  { champs: ['Yasuo', 'Gragas'], score: 85, label: 'Set-up de knock-up', desc: 'Gragas projette les ennemis en l\'air pour Yasuo.' },
  { champs: ['Yasuo', 'Jarvan IV'], score: 85, label: 'Arène + knock-up', desc: 'L\'arène de Jarvan piège, le R de Yasuo dévaste.' },
  { champs: ['Yone', 'Orianna'], score: 88, label: 'Combo ultime massif', desc: 'Le R de Yone ramène les ennemis, la balle les concentre.' },
  { champs: ['Yone', 'Malphite'], score: 90, label: 'Double ultime dévastateur', desc: 'Combo knock-up garantissant des teamfights gagnés.' },

  // Jinx / ADC combos
  { champs: ['Jinx', 'Lulu'], score: 92, label: 'Hyper-carry protégé', desc: 'Lulu polimorphe, agrandit Jinx et la soigne — impossible à tuer.' },
  { champs: ['Jinx', 'Thresh'], score: 80, label: 'Engage + snowball', desc: 'Le crochet de Thresh crée des opportunités de kills pour Jinx.' },
  { champs: ['Samira', 'Nautilus'], score: 93, label: 'Engage-execute parfait', desc: 'Les CC chaînés de Nautilus alimentent le style S de Samira.' },
  { champs: ['Samira', 'Leona'], score: 90, label: 'Combo CC massif', desc: 'Les CC de Leona sont parfaits pour maximiser le style de Samira.' },
  { champs: ['Samira', 'Alistar'], score: 88, label: 'CC + protection', desc: 'Alistar CC puis protège Samira avec son ultime.' },
  { champs: ['Draven', 'Thresh'], score: 82, label: 'Pression niveau 2', desc: 'Thresh crochet, Draven one-shot — kill au niveau 2 assuré.' },
  { champs: ['KogMaw', 'Lulu'], score: 94, label: 'Machine de dégâts protégée', desc: 'La portée de Kog\'Maw combinée à la protection de Lulu est insurmontable.' },
  { champs: ['Caitlyn', 'Lux'], score: 78, label: 'Cage + headshot', desc: 'La cage de Lux force les headshots critiques de Caitlyn.' },
  { champs: ['Tristana', 'Lulu'], score: 88, label: 'Dive + protection', desc: 'Tristana dive, Lulu la protège et la booste.' },

  // Engage combos
  { champs: ['Amumu', 'Katarina'], score: 88, label: 'Engage-reset parfait', desc: 'Le R d\'Amumu multi-CC, Katarina reset ses compétences.' },
  { champs: ['Amumu', 'Miss Fortune'], score: 91, label: 'CC + AoE ultime', desc: 'Les ennemis immobilisés par Amumu prennent tout le R de MF.' },
  { champs: ['Zac', 'Orianna'], score: 87, label: 'Regroupement forcé', desc: 'Zac saute dans le groupe, la balle d\'Orianna assure le suivi.' },
  { champs: ['Engage combo: Leona', 'Jinx'], score: 85, label: 'Peel et engage', desc: 'Leona engage, Jinx finit les cibles basses.' },

  // Poke combos
  { champs: ['Jayce', 'Ezreal'], score: 80, label: 'Composition poke', desc: 'Les deux harceleurs à distance dominent la phase de lane et le mid-game.' },
  { champs: ['Nidalee', 'Graves'], score: 77, label: 'Poke jungler', desc: 'Les deux jouent l\'early agressif et la vision.' },
  { champs: ['Ezreal', 'Karma'], score: 82, label: 'Poke lane', desc: 'Combo poke exceptionnel en lane phase.' },
  { champs: ['Varus', 'Yasuo'], score: 83, label: 'Poke + engage', desc: 'Le R de Varus chaîne, Yasuo finit.' },

  // Support combos
  { champs: ['Thresh', 'Blitzcrank'], score: 0, label: '', desc: '' }, // Anti-synergie — même rôle
  { champs: ['Senna', 'Tahm Kench'], score: 85, label: 'Support bot invincible', desc: 'Tahm dévore Senna pour la protéger, synergie thématique forte.' },
  { champs: ['Bard', 'Karthus'], score: 78, label: 'Portal kills', desc: 'Bard portal, Karthus R global finit les cibles en retraite.' },
  { champs: ['Zilean', 'Kog\'Maw'], score: 86, label: 'Hyper-carry immortel', desc: 'Zilean ressuscite Kog\'Maw, le rendant invulnérable.' },
  { champs: ['Zilean', 'Jinx'], score: 84, label: 'Carry ressuscité', desc: 'Zilean donne une deuxième vie à Jinx pour ses resets.' },

  // Splitpush combos
  { champs: ['Twisted Fate', 'Nocturne'], score: 85, label: 'Global split pressure', desc: 'TF et Nocturne ult globalement — pression sur toute la carte.' },
  { champs: ['Twisted Fate', 'Pantheon'], score: 82, label: 'Roam combo', desc: 'Deux ultes globaux créent une pression constante.' },
  { champs: ['Fiora', 'Tahm Kench'], score: 88, label: 'Splitpush invincible', desc: 'Tahm dévore Fiora pour la sauver lors du 1v2.' },
  { champs: ['Tryndamere', 'Zilean'], score: 87, label: 'Splitpush immortel', desc: 'Zilean empêche Tryndamere de mourir même après son ulte.' },

  // Hard engage comps
  { champs: ['Malphite', 'Amumu'], score: 86, label: 'Double engage massif', desc: 'Deux ultes AoE pour contrôler la teamfight entière.' },
  { champs: ['Leona', 'Jarvan IV'], score: 85, label: 'Engage en profondeur', desc: 'Les deux engagent sur les carries adverses.' },
  { champs: ['Vi', 'Misfortune'], score: 89, label: 'Suppression + ulte', desc: 'Vi lock une cible, MF ulte dans le groupe.' },
  { champs: ['Warwick', 'Gangplank'], score: 0, label: '', desc: '' }, // neutre

  // Peel combos
  { champs: ['Janna', 'Jinx'], score: 86, label: 'ADC ultra-protégé', desc: 'Janna repousse toutes les menaces de Jinx.' },
  { champs: ['Janna', 'Kog\'Maw'], score: 91, label: 'Peel parfait pour immobile', desc: 'Janna comble la faiblesse de mobilité de Kog\'Maw.' },
  { champs: ['Soraka', 'Kog\'Maw'], score: 88, label: 'Soin infiné', desc: 'Soraka maintient Kog\'Maw en vie indéfiniment.' },
  { champs: ['Lulu', 'Tristana'], score: 88, label: 'Dive protégée', desc: 'Tristana dive, Lulu la protège.' },
  { champs: ['Yuumi', 'Jinx'], score: 84, label: 'Carry inséparable', desc: 'Yuumi est collée sur Jinx, impossible à stopper.' },
  { champs: ['Yuumi', 'Garen'], score: 82, label: 'Garen immortel', desc: 'Yuumi soigne en permanence, Garen engage sans crainte.' },

  // AP combos
  { champs: ['Viktor', 'Orianna'], score: 83, label: 'Zone de contrôle AP', desc: 'Les deux créent des zones d\'AoE impossibles à traverser.' },
  { champs: ['Syndra', 'Thresh'], score: 79, label: 'CC + burst', desc: 'Thresh crochet, Syndra burst la cible CC.' },
  { champs: ['Cassiopeia', 'Malphite'], score: 85, label: 'Flash AoE', desc: 'Malphite engage, Cass empoisonne et stun en AoE.' },
  { champs: ['Lissandra', 'Zac'], score: 84, label: 'Double CC massif', desc: 'Les CC multiples de Lissandra et Zac paralysent une équipe.' },

  // Misc synergies
  { champs: ['Nunu', 'Sion'], score: 76, label: 'Snowball express', desc: 'La boule de Nunu et la charge de Sion arrivent en même temps.' },
  { champs: ['Hecarim', 'Orianna'], score: 86, label: 'Charge + regroupement', desc: 'Orianna tire l\'équipe dans Hecarim qui charge.' },
  { champs: ['Rengar', 'Shen'], score: 82, label: 'Dive sécurisée', desc: 'Shen ulte sur Rengar pendant son saut pour le protéger.' },
  { champs: ['Sejuani', 'Syndra'], score: 81, label: 'Gel + burst', desc: 'Sejuani gèle, Syndra élimine la cible.' },
  { champs: ['Galio', 'Twisted Fate'], score: 87, label: 'Roam global', desc: 'Deux ultes à portée globale submergent la carte.' },
  { champs: ['Taric', 'Ezreal'], score: 83, label: 'Invincibilité programmée', desc: 'Taric rend Ezreal invincible au moment critique.' },
  { champs: ['Kai\'Sa', 'Rell'], score: 84, label: 'Engage + Q reset', desc: 'Rell engage, Kai\'Sa plonge pour achever.' },
]

// ─── Base de counters (100+) ────────────────────────────────
const COUNTERS = [
  // Tanks vs squishies
  { counter: 'Malphite', loses_to: 'Vayne', reason: 'Vayne perce les résistances avec Condamnation.' },
  { counter: 'Malphite', loses_to: 'Fiora', reason: 'Fiora perce l\'armure et esquive le R.' },
  { counter: 'Malphite', beats: 'Yasuo', reason: 'Le R de Malphite rend Yasuo indispensable au combo.' },
  { counter: 'Malphite', beats: 'Master Yi', reason: 'Malphite tank tous les dégâts physiques de Yi.' },

  // Yasuo/Yone
  { counter: 'Yasuo', loses_to: 'Pantheon', reason: 'Pantheon bloque le dash et engage en continu.' },
  { counter: 'Yasuo', loses_to: 'Renekton', reason: 'Renekton dépasse Yasuo en stats brutes au early.' },
  { counter: 'Yasuo', beats: 'Malzahar', reason: 'Yasuo a de l\'immunité aux CC (Bouclier de flux).' },
  { counter: 'Yone', loses_to: 'Garen', reason: 'Garen ignore le poke de Yone avec son passif.' },

  // Carry ADC
  { counter: 'Vayne', loses_to: 'Draven', reason: 'Draven domine Vayne en early avant qu\'elle scale.' },
  { counter: 'Vayne', loses_to: 'Caitlyn', reason: 'Caitlyn outrange Vayne massivement en early.' },
  { counter: 'Vayne', beats: 'Malphite', reason: 'Vayne perce les armures avec Condamnation.' },
  { counter: 'Vayne', beats: 'Rammus', reason: 'Vayne perce les armures de Rammus.' },
  { counter: 'Jinx', loses_to: 'Draven', reason: 'Draven écrase Jinx en early game.' },
  { counter: 'Jinx', loses_to: 'Lucian', reason: 'Lucian impose sa mobilité contre Jinx.' },
  { counter: 'Lucian', loses_to: 'Caitlyn', reason: 'Caitlyn outrange Lucian en lane.' },
  { counter: 'Lucian', beats: 'Jinx', reason: 'Lucian impose sa mobilité face à Jinx.' },
  { counter: 'Ezreal', loses_to: 'Draven', reason: 'Draven détruit Ezreal en early avant ses items.' },
  { counter: 'Ezreal', beats: 'Kalista', reason: 'Ezreal peut kite Kalista à distance.' },

  // Assassins
  { counter: 'Zed', loses_to: 'Lissandra', reason: 'Lissandra se gèle quand Zed R, annulant l\'assassinat.' },
  { counter: 'Zed', loses_to: 'Zhonyas', reason: 'L\'horloge de Zhonya contre directement Zed R.' },
  { counter: 'Zed', loses_to: 'Malzahar', reason: 'Malzahar supprime Zed avant qu\'il agisse.' },
  { counter: 'Zed', beats: 'Orianna', reason: 'Zed burst Orianna avant qu\'elle réagisse.' },
  { counter: 'Zed', beats: 'Viktor', reason: 'Zed peut isoler et éliminer Viktor.' },
  { counter: 'Katarina', loses_to: 'Kassadin', reason: 'Kassadin sort-scale Katarina et la domine mid-late.' },
  { counter: 'Katarina', loses_to: 'Diana', reason: 'Diana peut CC Katarina pendant ses resets.' },
  { counter: 'Katarina', beats: 'Orianna', reason: 'Katarina reset et burst Orianna.' },
  { counter: 'Talon', loses_to: 'Galio', reason: 'Galio bloque le burst de Talon avec son passif.' },
  { counter: 'LeBlanc', loses_to: 'Galio', reason: 'Galio résiste au burst AP de LeBlanc.' },
  { counter: 'LeBlanc', loses_to: 'Kassadin', reason: 'Kassadin acquiert la résistance magique et outscale LeBlanc.' },
  { counter: 'LeBlanc', beats: 'Syndra', reason: 'LeBlanc peut jump sur Syndra et la burst.' },
  { counter: 'Fizz', loses_to: 'Lissandra', reason: 'Lissandra gèle Fizz pendant son dash.' },
  { counter: 'Fizz', beats: 'Syndra', reason: 'Fizz peut passer les boules de Syndra.' },

  // Mages
  { counter: 'Syndra', loses_to: 'Zed', reason: 'Zed peut burst Syndra avant qu\'elle empile les boules.' },
  { counter: 'Syndra', loses_to: 'Fizz', reason: 'Fizz esquive les boules de Syndra.' },
  { counter: 'Viktor', loses_to: 'Kassadin', reason: 'Kassadin accumule les dégâts AP de Viktor.' },
  { counter: 'Orianna', loses_to: 'Zed', reason: 'Zed one-shots Orianna avant réaction.' },
  { counter: 'Orianna', beats: 'Yasuo', reason: 'Le combo Orianna+Yasuo est une synergie, pas un counter.' },
  { counter: 'Lux', loses_to: 'Yasuo', reason: 'Yasuo bloque les projectiles de Lux.' },
  { counter: 'Xerath', loses_to: 'Yasuo', reason: 'Yasuo bloque les projectiles de Xerath.' },
  { counter: 'Veigar', loses_to: 'Yasuo', reason: 'Yasuo bloque les projectiles de Veigar.' },
  { counter: 'Veigar', beats: 'Vladimir', reason: 'La cage de Veigar est parfaite contre les poolers.' },
  { counter: 'Cassiopeia', loses_to: 'Yasuo', reason: 'Yasuo bloque les projectiles de Cassiopeia.' },

  // Tanks top
  { counter: 'Renekton', loses_to: 'Vayne', reason: 'En teamfight, Vayne perce les résistances de Renekton.' },
  { counter: 'Renekton', beats: 'Garen', reason: 'Renekton domine Garen en early game.' },
  { counter: 'Renekton', beats: 'Yorick', reason: 'Renekton burst les goules de Yorick.' },
  { counter: 'Darius', loses_to: 'Fiora', reason: 'Fiora esquive le saignement de Darius et riposte.' },
  { counter: 'Darius', loses_to: 'Vayne', reason: 'Vayne kite Darius hors de portée.' },
  { counter: 'Darius', beats: 'Garen', reason: 'Darius domine Garen dans le 1v1 direct.' },
  { counter: 'Garen', loses_to: 'Teemo', reason: 'Teemo aveugle Garen et empoisonne à distance.' },
  { counter: 'Garen', loses_to: 'Quinn', reason: 'Quinn aveugle Garen et le kite.' },
  { counter: 'Fiora', loses_to: 'Malphite', reason: 'Malphite interrompt le rythme de Fiora avec l\'AoE.' },
  { counter: 'Fiora', beats: 'Darius', reason: 'Fiora esquive le saignement et perce l\'armure.' },
  { counter: 'Fiora', beats: 'Malphite', reason: 'Fiora perce l\'armure de Malphite.' },

  // Jungle
  { counter: 'Warwick', loses_to: 'Kha\'Zix', reason: 'Kha\'Zix peut isoler et éliminer Warwick.' },
  { counter: 'Warwick', beats: 'Dr. Mundo', reason: 'Warwick domine Dr. Mundo en combat direct.' },
  { counter: 'Lee Sin', loses_to: 'Warwick', reason: 'Warwick peut suivre Lee Sin dans ses dives.' },
  { counter: 'Master Yi', loses_to: 'Rammus', reason: 'Rammus retourne les dégâts AD de Yi.' },
  { counter: 'Master Yi', loses_to: 'Jax', reason: 'Jax contre-attaque les autos de Yi.' },
  { counter: 'Master Yi', loses_to: 'Maokai', reason: 'Le CC de Maokai empêche Yi de reset.' },
  { counter: 'Kha\'Zix', loses_to: 'Rengar', reason: 'Rengar et Kha\'Zix se chassent mutuellement — Rengar a l\'avantage.' },
  { counter: 'Amumu', loses_to: 'Kha\'Zix', reason: 'Kha\'Zix peut isoler et burst Amumu.' },

  // Supports
  { counter: 'Blitzcrank', loses_to: 'Janna', reason: 'Janna repousse les cibles hors de portée de Blitz.' },
  { counter: 'Blitzcrank', loses_to: 'Thresh', reason: 'Thresh a plus d\'outils qu\'un Blitz en late.' },
  { counter: 'Thresh', loses_to: 'Zyra', reason: 'Zyra peut zoner Thresh et ses alliés.' },
  { counter: 'Leona', loses_to: 'Janna', reason: 'Janna annule l\'engage de Leona avec son Q et ulte.' },
  { counter: 'Leona', loses_to: 'Morgana', reason: 'Morgana absorbe tous les CC de Leona.' },
  { counter: 'Soraka', loses_to: 'Grievous Wounds', reason: 'Les blessures intenses annulent toute la valeur de Soraka.' },
  { counter: 'Yuumi', loses_to: 'Poke lane', reason: 'Yuumi ne peut pas soigner si le carry ne peut pas revenir.' },
  { counter: 'Nautilus', loses_to: 'Morgana', reason: 'Morgana bloque tous les CC de Nautilus.' },

  // Misc
  { counter: 'Tryndamere', loses_to: 'Teemo', reason: 'Les champignons de Teemo rendent Tryndamere fou.' },
  { counter: 'Tryndamere', beats: 'Kled', reason: 'Tryndamere outscale Kled en late game.' },
  { counter: 'Nasus', loses_to: 'Renekton', reason: 'Renekton empêche Nasus de stacker.' },
  { counter: 'Nasus', loses_to: 'Teemo', reason: 'Teemo aveugle Nasus et l\'empêche de farmer.' },
  { counter: 'Vladimir', loses_to: 'Veigar', reason: 'La cage de Veigar contre le pool de Vladimir.' },
  { counter: 'Swain', loses_to: 'Draven', reason: 'Draven domine Swain en early avant son spike.' },
  { counter: 'Morgana', loses_to: 'Zed', reason: 'Zed n\'utilise pas de skillshots contre Morgana.' },
  { counter: 'Morgana', beats: 'Nautilus', reason: 'Morgana absorbe tous les CC de Nautilus avec son E.' },
  { counter: 'Jax', loses_to: 'Urgot', reason: 'Urgot peut kite Jax hors de portée.' },
  { counter: 'Irelia', loses_to: 'Renekton', reason: 'Renekton domine Irelia en early avant ses stacks.' },
  { counter: 'Irelia', loses_to: 'Malphite', reason: 'Malphite réduit l\'AS d\'Irelia et la ralentit.' },
  { counter: 'Akali', loses_to: 'Galio', reason: 'Galio résiste au burst d\'Akali.' },
  { counter: 'Akali', loses_to: 'Diana', reason: 'Diana peut CC Akali et lui faire face.' },
  { counter: 'Gangplank', loses_to: 'Renekton', reason: 'Renekton domine GP avant ses items.' },
  { counter: 'Twitch', loses_to: 'Caitlyn', reason: 'Caitlyn poke et range Twitch hors de portée.' },
  { counter: 'Kalista', loses_to: 'Caitlyn', reason: 'Caitlyn outrange Kalista en lane.' },
  { counter: 'Draven', loses_to: 'Miss Fortune', reason: 'MF peut poke Draven en lane et l\'outscale en AoE.' },
]

// ─── Rôles par champion ─────────────────────────────────────
const CHAMPION_ROLES = {
  Aatrox: 'Top', Ahri: 'Mid', Akali: 'Mid', Akshan: 'Mid', Alistar: 'Support',
  Amumu: 'Jungle', Anivia: 'Mid', Annie: 'Mid', Aphelios: 'ADC', Ashe: 'ADC',
  AurelionSol: 'Mid', Azir: 'Mid', Bard: 'Support', Blitzcrank: 'Support',
  Brand: 'Support', Braum: 'Support', Caitlyn: 'ADC', Camille: 'Top', Cassiopeia: 'Mid',
  ChoGath: 'Top', Corki: 'Mid', Darius: 'Top', Diana: 'Jungle', DrMundo: 'Top',
  Draven: 'ADC', Ekko: 'Jungle', Elise: 'Jungle', Evelynn: 'Jungle', Ezreal: 'ADC',
  Fiddlesticks: 'Jungle', Fiora: 'Top', Fizz: 'Mid', Galio: 'Mid', Gangplank: 'Top',
  Garen: 'Top', Gnar: 'Top', Gragas: 'Jungle', Graves: 'Jungle', Hecarim: 'Jungle',
  Heimerdinger: 'Mid', Illaoi: 'Top', Irelia: 'Top', Ivern: 'Jungle', Janna: 'Support',
  JarvanIV: 'Jungle', Jax: 'Top', Jayce: 'Top', Jhin: 'ADC', Jinx: 'ADC',
  KaiSa: 'ADC', Kalista: 'ADC', Karma: 'Support', Karthus: 'Jungle', Kassadin: 'Mid',
  Katarina: 'Mid', Kayle: 'Top', Kayn: 'Jungle', Kennen: 'Top', KhaZix: 'Jungle',
  Kindred: 'Jungle', Kled: 'Top', KogMaw: 'ADC', LeBlanc: 'Mid', LeeSin: 'Jungle',
  Leona: 'Support', Lillia: 'Jungle', Lissandra: 'Mid', Lucian: 'ADC', Lulu: 'Support',
  Lux: 'Support', Malphite: 'Top', Malzahar: 'Mid', Maokai: 'Support', MasterYi: 'Jungle',
  MissFortune: 'ADC', Mordekaiser: 'Top', Morgana: 'Support', Nami: 'Support', Nasus: 'Top',
  Nautilus: 'Support', Neeko: 'Mid', Nidalee: 'Jungle', Nocturne: 'Jungle', Nunu: 'Jungle',
  Olaf: 'Jungle', Orianna: 'Mid', Ornn: 'Top', Pantheon: 'Support', Poppy: 'Jungle',
  Pyke: 'Support', Qiyana: 'Mid', Quinn: 'Top', Rakan: 'Support', Rammus: 'Jungle',
  RekSai: 'Jungle', Rell: 'Support', Renekton: 'Top', Rengar: 'Jungle', Riven: 'Top',
  Rumble: 'Top', Ryze: 'Mid', Samira: 'ADC', Sejuani: 'Jungle', Senna: 'Support',
  Seraphine: 'Support', Shaco: 'Jungle', Shen: 'Top', Shyvana: 'Jungle', Singed: 'Top',
  Sion: 'Top', Sivir: 'ADC', Skarner: 'Jungle', Sona: 'Support', Soraka: 'Support',
  Swain: 'Support', Sylas: 'Jungle', Syndra: 'Mid', TahmKench: 'Support', Taliyah: 'Jungle',
  Talon: 'Mid', Taric: 'Support', Teemo: 'Top', Thresh: 'Support', Tristana: 'ADC',
  Trundle: 'Jungle', Tryndamere: 'Top', TwistedFate: 'Mid', Twitch: 'ADC', Udyr: 'Jungle',
  Urgot: 'Top', Varus: 'ADC', Vayne: 'ADC', Veigar: 'Mid', VelKoz: 'Support',
  Vi: 'Jungle', Viktor: 'Mid', Vladimir: 'Mid', Volibear: 'Jungle', Warwick: 'Jungle',
  Wukong: 'Jungle', Xayah: 'ADC', Xerath: 'Support', XinZhao: 'Jungle', Yasuo: 'Mid',
  Yone: 'Mid', Yorick: 'Top', Yuumi: 'Support', Zac: 'Jungle', Zed: 'Mid',
  Ziggs: 'ADC', Zilean: 'Support', Zoe: 'Mid', Zyra: 'Support',
}

// ─── Archétypes de composition ───────────────────────────────
const COMP_ARCHETYPES = {
  engage: ['Malphite', 'Amumu', 'Leona', 'Nautilus', 'Vi', 'Sejuani', 'Zac', 'JarvanIV', 'Rell', 'Galio', 'Hecarim', 'Sion', 'Alistar', 'Maokai'],
  poke: ['Jayce', 'Ezreal', 'Karma', 'Nidalee', 'Lux', 'Xerath', 'Varus', 'Ziggs', 'VelKoz', 'Gangplank', 'Hwei'],
  teamfight: ['Orianna', 'Kennen', 'Rumble', 'AurelionSol', 'Karthus', 'MissFortune', 'Amumu', 'Malphite', 'Seraphine', 'Fiddlesticks'],
  splitpush: ['Fiora', 'Tryndamere', 'Yorick', 'Shen', 'Camille', 'Jax', 'Renekton', 'Nasus', 'Illaoi', 'TwistedFate'],
  earlyGame: ['Draven', 'Lucian', 'Renekton', 'Lee Sin', 'Caitlyn', 'Blitzcrank', 'Leona', 'Graves', 'Kha\'Zix', 'Elise', 'Nidalee', 'Talon', 'Pantheon'],
  lateGame: ['Jinx', 'Vayne', 'KogMaw', 'Nasus', 'Kassadin', 'Kayle', 'Vladimir', 'Veigar', 'Tristana', 'Twitch'],
  assassin: ['Zed', 'Talon', 'Katarina', 'Akali', 'LeBlanc', 'Fizz', 'Khazix', 'Rengar', 'Qiyana', 'Shaco'],
  tank: ['Malphite', 'Amumu', 'Maokai', 'Sion', 'Ornn', 'Sejuani', 'Leona', 'Nautilus', 'Rell', 'ChoGath', 'Galio'],
  healer: ['Soraka', 'Nami', 'Sona', 'Lulu', 'Janna', 'Yuumi', 'Seraphine', 'Zilean', 'Bard'],
}

// ─── Champions recommandés par rôle ─────────────────────────
const TOP_PICKS_BY_ROLE = {
  Top: ['Malphite', 'Darius', 'Garen', 'Fiora', 'Irelia', 'Renekton', 'Camille', 'Jax', 'Sion', 'Ornn'],
  Jungle: ['Amumu', 'Lee Sin', 'Hecarim', 'Vi', 'Zac', 'Sejuani', 'Graves', 'Kha\'Zix', 'Warwick', 'Nidalee'],
  Mid: ['Orianna', 'Viktor', 'Syndra', 'Yasuo', 'Zed', 'Katarina', 'Lissandra', 'Galio', 'Twisted Fate', 'Ahri'],
  ADC: ['Caitlyn', 'Jinx', 'Jhin', 'Ezreal', 'Kai\'Sa', 'Miss Fortune', 'Lucian', 'Vayne', 'Tristana', 'Draven'],
  Support: ['Thresh', 'Nautilus', 'Leona', 'Lulu', 'Janna', 'Soraka', 'Nami', 'Braum', 'Alistar', 'Morgana'],
}

// ─── Utilitaires ─────────────────────────────────────────────
function normalize(name) {
  return (name || '').replace(/['\s.]/g, '').toLowerCase()
}

function champMatch(a, b) {
  return normalize(a) === normalize(b)
}

function countArchetype(champions, archetype) {
  const list = COMP_ARCHETYPES[archetype] || []
  return champions.filter(c => c && list.some(a => champMatch(a, c))).length
}

// ─── Calcul des scores de composition ────────────────────────
function calcCompositionScores(team) {
  const champs = team.filter(Boolean)
  if (champs.length === 0) return { engage: 0, poke: 0, teamfight: 0, splitpush: 0, earlyGame: 0, lateGame: 0 }

  const n = champs.length
  return {
    engage:     Math.min(100, Math.round((countArchetype(champs, 'engage') / n) * 120)),
    poke:       Math.min(100, Math.round((countArchetype(champs, 'poke') / n) * 120)),
    teamfight:  Math.min(100, Math.round(((countArchetype(champs, 'teamfight') + countArchetype(champs, 'engage') * 0.5) / n) * 100)),
    splitpush:  Math.min(100, Math.round((countArchetype(champs, 'splitpush') / n) * 150)),
    earlyGame:  Math.min(100, Math.round((countArchetype(champs, 'earlyGame') / n) * 120)),
    lateGame:   Math.min(100, Math.round((countArchetype(champs, 'lateGame') / n) * 150)),
  }
}

// ─── Détection des synergies ──────────────────────────────────
function detectSynergies(team) {
  const champs = team.filter(Boolean)
  const found = []
  for (const syn of SYNERGIES) {
    if (!syn.score) continue
    if (syn.champs.every(c => champs.some(t => champMatch(t, c)))) {
      found.push(syn)
    }
  }
  return found
}

// ─── Détection des counters ───────────────────────────────────
function detectCounters(allies, enemies) {
  const alliesList = allies.filter(Boolean)
  const enemiesList = enemies.filter(Boolean)
  const threats = [] // ennemis qui counter nos alliés
  const advantages = [] // nos alliés qui counter des ennemis

  for (const rel of COUNTERS) {
    // Un ennemi counter un allié
    if (alliesList.some(a => champMatch(a, rel.counter)) &&
        enemiesList.some(e => champMatch(e, rel.loses_to))) {
      threats.push({
        ally: rel.counter,
        enemy: rel.loses_to,
        reason: rel.reason,
      })
    }
    // Un allié counter un ennemi
    if (alliesList.some(a => champMatch(a, rel.counter)) &&
        enemiesList.some(e => champMatch(e, rel.beats))) {
      advantages.push({
        ally: rel.counter,
        enemy: rel.beats,
        reason: rel.reason,
      })
    }
  }
  return { threats, advantages }
}

// ─── Calcul du winrate moyen ──────────────────────────────────
function avgWinrate(team) {
  const champs = team.filter(Boolean)
  if (champs.length === 0) return 50
  let total = 0, count = 0
  for (const c of champs) {
    const stats = getChampionStats(c, null)
    if (stats) {
      total += parseFloat(stats.winrate) || 50
      count++
    }
  }
  return count > 0 ? Math.round((total / count) * 10) / 10 : 50
}

// ─── Recommandations pour slots vides ────────────────────────
function getRecommendations(allies, enemies, emptySlotIndex) {
  const allyChamps = allies.filter(Boolean)
  const enemyChamps = enemies.filter(Boolean)
  const allPicked = [...allyChamps, ...enemyChamps]

  // Détecter quel rôle est manquant selon le slot
  const roles = ['Top', 'Jungle', 'Mid', 'ADC', 'Support']
  const targetRole = roles[emptySlotIndex] || 'Mid'

  // Candidats = picks du rôle non encore utilisés
  const candidates = (TOP_PICKS_BY_ROLE[targetRole] || [])
    .filter(c => !allPicked.some(p => champMatch(p, c)))

  // Score chaque candidat
  const scored = candidates.map(cand => {
    let score = 0

    // +30 si counter un ennemi
    for (const rel of COUNTERS) {
      if (champMatch(rel.counter, cand) && enemyChamps.some(e => champMatch(e, rel.beats))) score += 30
      if (champMatch(rel.counter, cand) && !enemyChamps.some(e => champMatch(e, rel.loses_to))) score += 10
    }

    // +25 si synergie avec un allié
    for (const syn of SYNERGIES) {
      if (!syn.score) continue
      if (syn.champs.some(c => champMatch(c, cand)) &&
          syn.champs.some(c => allyChamps.some(a => champMatch(a, c)))) {
        score += 25
      }
    }

    // +winrate bonus
    const stats = getChampionStats(cand, null)
    if (stats) score += (parseFloat(stats.winrate) - 50) * 2

    return { champion: cand, score }
  })

  scored.sort((a, b) => b.score - a.score)
  return scored.slice(0, 3).map(s => s.champion)
}

// ─── Génération du texte d'analyse ───────────────────────────
function buildAnalysisText(allies, enemies) {
  const allyChamps = allies.filter(Boolean)
  const enemyChamps = enemies.filter(Boolean)

  const allyScores = calcCompositionScores(allyChamps)
  const enemyScores = calcCompositionScores(enemyChamps)
  const allySynergies = detectSynergies(allyChamps)
  const enemySynergies = detectSynergies(enemyChamps)
  const { threats, advantages } = detectCounters(allyChamps, enemyChamps)
  const allyWR = avgWinrate(allyChamps)
  const enemyWR = avgWinrate(enemyChamps)

  const lines = []

  // En-tête
  lines.push('## 📊 Analyse du Draft\n')

  // Statistiques méta
  if (allyChamps.length > 0) {
    lines.push(`**Winrate moyen (Alliés):** ${allyWR}%   |   **Winrate moyen (Ennemis):** ${enemyWR}%\n`)
  }

  // ── Composition alliée
  if (allyChamps.length > 0) {
    lines.push('## 🔵 Composition Alliée\n')

    // Type de composition
    const allyType = getCompType(allyScores)
    lines.push(`**Style de jeu :** ${allyType}\n`)

    // Scores de composition
    lines.push('**Forces de la composition :**')
    const allyStrengths = getStrengthsList(allyScores)
    if (allyStrengths.length > 0) {
      allyStrengths.forEach(s => lines.push(`- ✅ ${s}`))
    } else {
      lines.push('- La composition est encore incomplète.')
    }

    // Faiblesses
    const allyWeaknesses = getWeaknessesList(allyScores, allyChamps)
    if (allyWeaknesses.length > 0) {
      lines.push('\n**Faiblesses :**')
      allyWeaknesses.forEach(w => lines.push(`- ⚠️ ${w}`))
    }

    // Synergies
    if (allySynergies.length > 0) {
      lines.push('\n**Synergies détectées :**')
      allySynergies.forEach(s => lines.push(`- 🔗 **${s.champs.join(' + ')}** — ${s.label} : ${s.desc}`))
    }

    // Avantages de counter
    if (advantages.length > 0) {
      lines.push('\n**Avantages de matchup :**')
      advantages.forEach(a => lines.push(`- 💪 **${a.ally}** > **${a.enemy}** : ${a.reason}`))
    }
  }

  // ── Composition ennemie
  if (enemyChamps.length > 0) {
    lines.push('\n## 🔴 Composition Ennemie\n')

    const enemyType = getCompType(enemyScores)
    lines.push(`**Style de jeu :** ${enemyType}\n`)

    const enemyStrengths = getStrengthsList(enemyScores)
    if (enemyStrengths.length > 0) {
      lines.push('**Points forts ennemis :**')
      enemyStrengths.forEach(s => lines.push(`- ⚡ ${s}`))
    }

    if (enemySynergies.length > 0) {
      lines.push('\n**Synergies ennemies :**')
      enemySynergies.forEach(s => lines.push(`- ⚔️ **${s.champs.join(' + ')}** — ${s.label}`))
    }

    // Menaces
    if (threats.length > 0) {
      lines.push('\n**⚠️ Menaces identifiées :**')
      threats.forEach(t => lines.push(`- 🚨 **${t.enemy}** contre **${t.ally}** : ${t.reason}`))
    }
  }

  // ── Win condition
  lines.push('\n## 🎯 Win Condition\n')
  const winCond = buildWinCondition(allyScores, allyChamps, allyWR, enemyScores)
  lines.push(winCond)

  // ── Plan de jeu phase par phase
  lines.push('\n## 📋 Plan de Jeu\n')
  const earlyAdvantage = allyScores.earlyGame > enemyScores.earlyGame
  const lateAdvantage = allyScores.lateGame > enemyScores.lateGame

  if (earlyAdvantage) {
    lines.push('- **Early game** : Votre équipe est forte tôt — cherchez des kills et dragon dès le niveau 6.')
  } else {
    lines.push('- **Early game** : Jouez safe et farm, évitez les fights inutiles avant vos items.')
  }

  if (allyScores.engage > 60) {
    lines.push('- **Mid game** : Groupez et forcez des teamfights — votre engage est votre atout majeur.')
  } else if (allyScores.poke > 60) {
    lines.push('- **Mid game** : Pokez avant chaque objectif — forcez l\'ennemi à se battre à court de vie.')
  } else if (allyScores.splitpush > 60) {
    lines.push('- **Mid game** : Exercez une pression en side-lane et forcez des réponses.')
  } else {
    lines.push('- **Mid game** : Sécurisez les objectifs neutres et pressez avec votre avantage.')
  }

  if (lateAdvantage) {
    lines.push('- **Late game** : Votre équipe scale mieux — stall et attendez vos items pour dominer.')
  } else {
    lines.push('- **Late game** : Clôturez la partie avant que l\'ennemi ait tous ses items.')
  }

  // ── Recommandations slots vides
  const emptySlots = allies.reduce((acc, c, i) => (!c ? [...acc, i] : acc), [])
  if (emptySlots.length > 0) {
    lines.push('\n## 💡 Recommandations de Pick\n')
    const roles = ['Top', 'Jungle', 'Mid', 'ADC', 'Support']
    for (const idx of emptySlots) {
      const recs = getRecommendations(allies, enemies, idx)
      if (recs.length > 0) {
        lines.push(`**Slot ${roles[idx]} :** ${recs.join(' · ')}`)
      }
    }
  }

  // ── Score global
  const allyTotal = Object.values(allyScores).reduce((a, b) => a + b, 0)
  const enemyTotal = Object.values(enemyScores).reduce((a, b) => a + b, 0)
  if (allyChamps.length > 0 && enemyChamps.length > 0) {
    lines.push('\n---')
    const favorPerc = Math.round((allyTotal / (allyTotal + enemyTotal)) * 100)
    const favorLabel = favorPerc >= 55 ? '🟢 Favori' : favorPerc >= 45 ? '🟡 Équilibré' : '🔴 Défavorisé'
    lines.push(`\n**Évaluation globale :** ${favorLabel} (${favorPerc}% de chances estimées)`)
  }

  return lines.join('\n')
}

function getCompType(scores) {
  const max = Math.max(scores.engage, scores.poke, scores.teamfight, scores.splitpush)
  if (max === 0) return 'Composition incomplète'
  if (scores.engage === max) return 'Engage / Pick composition'
  if (scores.poke === max) return 'Poke / Harcèlement'
  if (scores.teamfight === max) return 'Teamfight / AoE'
  if (scores.splitpush === max) return 'Split push / Pression individuelle'
  return 'Composition mixte'
}

function getStrengthsList(scores) {
  const list = []
  if (scores.engage > 40) list.push(`Fort engage (${scores.engage}/100)`)
  if (scores.poke > 40) list.push(`Excellent poke (${scores.poke}/100)`)
  if (scores.teamfight > 50) list.push(`Teamfight puissante (${scores.teamfight}/100)`)
  if (scores.splitpush > 40) list.push(`Pression de split (${scores.splitpush}/100)`)
  if (scores.earlyGame > 50) list.push(`Forte en early game (${scores.earlyGame}/100)`)
  if (scores.lateGame > 50) list.push(`Scaling exceptionnel (${scores.lateGame}/100)`)
  return list
}

function getWeaknessesList(scores, champs) {
  const list = []
  const tanks = champs.filter(c => COMP_ARCHETYPES.tank.some(t => champMatch(t, c))).length
  const healers = champs.filter(c => COMP_ARCHETYPES.healer.some(h => champMatch(h, c))).length
  const assassins = champs.filter(c => COMP_ARCHETYPES.assassin.some(a => champMatch(a, c))).length

  if (tanks === 0 && champs.length >= 3) list.push('Manque de frontline / tanks')
  if (healers === 0 && champs.length >= 3) list.push('Peu de sustain / soins')
  if (scores.engage < 20 && champs.length >= 3) list.push('Engage limité — dépend d\'erreurs adverses')
  if (scores.lateGame < 20 && champs.length >= 3) list.push('Scaling faible en late game')
  if (scores.earlyGame < 20 && champs.length >= 3) list.push('Early game difficile — pick phase critique')
  if (assassins >= 3) list.push('Trop d\'assassins — vulnérable si ahead est perdu')
  return list
}

function buildWinCondition(allyScores, champs, wr, enemyScores) {
  const parts = []

  if (allyScores.engage > 60) {
    parts.push('Groupez au niveau 6 et forcez des engage sur les objectifs')
  }
  if (allyScores.poke > 60) {
    parts.push('Pokez systématiquement avant chaque teamfight pour réduire la vie ennemie')
  }
  if (allyScores.splitpush > 60) {
    parts.push('Créez de la pression en side-lane pour forcer des réponses 1v1')
  }
  if (allyScores.lateGame > allyScores.earlyGame) {
    parts.push('Farmez et scalez — votre late game est supérieur')
  } else if (allyScores.earlyGame > allyScores.lateGame) {
    parts.push('Soyez agressif tôt et clôturez avant 35 minutes')
  }

  const lateCarry = champs.find(c => COMP_ARCHETYPES.lateGame.some(l => champMatch(l, c)))
  if (lateCarry) parts.push(`Protégez ${lateCarry} — il/elle est votre win condition late`)

  if (parts.length === 0) return 'Adaptez votre stratégie selon les opportunités en jeu.'
  return parts.map((p, i) => `${i + 1}. ${p}.`).join('\n')
}

// ─── Export principal ─────────────────────────────────────────
export function analyzeDraft(allies, enemies) {
  return buildAnalysisText(allies, enemies)
}

export function getDraftRecommendations(allies, enemies, slotIndex) {
  return getRecommendations(allies, enemies, slotIndex)
}

export function getDraftSynergies(team) {
  return detectSynergies(team)
}

export function getDraftCounters(allies, enemies) {
  return detectCounters(allies, enemies)
}

export function getDraftScores(team) {
  return calcCompositionScores(team)
}
