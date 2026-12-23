export interface PlayerAttributeGroup {
  overall: number;
  [subStat: string]: number;
}

export interface PlayerCareerRow {
  season: string;
  club: string;
  competition: string;
  apps: number;
  goals?: number;
  assists?: number;
  saves?: number;
  penaltySaves?: number;
  points?: number;
  rebounds?: number;
  steals?: number;
  savePct?: number;
  rating?: number;
}

export interface PlayerTransferRow {
  season: string;
  date: string;
  from: string;
  to: string;
  fee: string;
  type?: string;
}

export interface PlayerInjuryRow {
  type: string;
  date: string;
  durationDays: number;
  status: string;
  severity?: string;
  severityColor?: string;
}

export interface PlayerMarketValuePoint {
  date: string;
  value: number;
}

export interface PlayerExtendedData {
  overallRating?: number;
  detailedAttributes?: Record<string, PlayerAttributeGroup>;
  positionSuitability?: Record<string, number>;
  careerStats?: PlayerCareerRow[];
  transfers?: PlayerTransferRow[];
  injuries?: PlayerInjuryRow[];
  achievements?: string[];
  marketValueHistory?: PlayerMarketValuePoint[];
  recentForm?: string[];
}

export interface PositionMeta {
  label: string;
  labelFull: string;
  color: string;
  emoji: string;
}

export const POSITION_META: Record<string, PositionMeta> = {
  GOALKEEPER: { label: "ВАР", labelFull: "Воротар", color: "#f59e0b", emoji: "🧤" },
  DEFENDER: { label: "ЗАХ", labelFull: "Захисник", color: "#3b82f6", emoji: "🛡️" },
  MIDFIELDER: { label: "ПІВ", labelFull: "Півзахисник", color: "#10b981", emoji: "⚡" },
  FORWARD: { label: "НАП", labelFull: "Нападник", color: "#ee2e24", emoji: "🎯" },
  UNKNOWN: { label: "???", labelFull: "Універсал", color: "#6b7280", emoji: "⭐" },
};

export const ATTR_SHORT_LABELS: Record<string, string> = {
  PAC: "ШВД", SHO: "УДР", PAS: "ПАС", DRI: "ДРИ", DEF: "ЗАХ", PHY: "ФІЗ",
  DIV: "ПІР", HAN: "РУК", KIC: "ВИБ", REF: "РЕФ", SPD: "ШВД", POS: "ПОЗ",
  SHT: "КИД", FIN: "ФІН", PLY: "ПАС", DEF2: "ЗАХ", REB: "ПІД", ATH: "АТЛ",
  SKA: "КОВ", PUC: "ШАЙ", GLO: "ЛОВ", BLK: "БЛК",
  SRV: "ПОД", FOR: "ФОР", BCK: "БЕК", VOL: "ЛЬО", MOV: "РУХ", MEN: "МЕН",
};

export const ATTR_FULL_LABELS: Record<string, string> = {
  PAC: "Швидкість", SHO: "Удари", PAS: "Паси", DRI: "Дриблінг", DEF: "Захист", PHY: "Фізика",
  DIV: "Пірнання", HAN: "Гра руками", KIC: "Вибивання", REF: "Рефлекси", SPD: "Швидкість", POS: "Позиція",
  SHT: "Кидки", FIN: "Фінішування", PLY: "Гра з м'ячем", DEF2: "Захист", REB: "Підбирання", ATH: "Атлетизм",
  SKA: "Ковзання", PUC: "Шайба", REF2: "Рефлекси", GLO: "Рукавиці", BLK: "Блокування",
  SRV: "Подача", FOR: "Форхенд", BCK: "Бекхенд", VOL: "Льот", MOV: "Рух", MEN: "Ментальність",
};

export const SUBSTAT_LABELS: Record<string, string> = {
  acceleration: "Прискорення", sprintSpeed: "Ривок", positioning: "Вибір позиції", finishing: "Фінішинг",
  shotPower: "Сила удару", longShots: "Дальні удари", volleys: "З лету", penalties: "Пенальті",
  vision: "Бачення поля", crossing: "Навіси", fkAcc: "Штрафні", shortPass: "Короткий пас",
  longPass: "Довгий пас", curve: "Підкрутка", agility: "Спритність", balance: "Баланс",
  reactions: "Реакція", ballControl: "Контроль м'яча", dribbling: "Дриблінг", composure: "Спокій",
  interceptions: "Перехоплення", headingAcc: "Гра головою", defAwareness: "Обізнаність",
  standTackle: "Відбір", slideTackle: "Підкат", jumping: "Стрибки", stamina: "Витривалість",
  strength: "Сила", aggression: "Агресія", diving: "Пірнання", reflexes: "Рефлекси",
  handling: "Гра руками", oneOnOnes: "Один на один", goalKicks: "Удари від воріт",
  shortDist: "Короткий розіграш", aerialReach: "Гра на виході", positioningSkill: "Позиціонування",
  communication: "Комунікація", threePt: "Триочкові", midRange: "Середня дист.",
  freeThrow: "Штрафні кидки", layups: "Лейапи", dunks: "Данки", postMoves: "Гра в пості",
  ballHandle: "Володіння м'ячем", passing: "Паси", perimeter: "Периметр", interior: "Під кошиком",
  helpDef: "Допомога у зах.", offReb: "Підбирання в нап.", defReb: "Підбирання в зах.",
  speed: "Швидкість", vertical: "Стрибок", gloveHand: "Ловити", blocker: "Блокувати",
  gloveSave: "Сейв пасткою", pokeSave: "Вибивання", crease: "Площа", rebound: "Відскок",
  readingGame: "Читання гри", edgework: "Ковзани", wristShot: "Кистьовий", slapShot: "Щелчок",
  accuracy: "Точність", stickHandling: "Володіння ключкою", passingAcc: "Точність пасу",
  puckControl: "Контроль шайби", checking: "Сил. прийоми", gapControl: "Контроль дистанції",
  toughness: "Міцність", firstServe: "1-ша подача", secondServe: "2-га подача",
  aceAbility: "Ейси", power: "Сила", topspin: "Топспін", slice: "Різаний",
  downTheLine: "По лінії", netPlay: "Гра біля сітки", dropShot: "Дропшот", smash: "Смеш",
  footwork: "Робота ніг", clutch: "Рішучість", focus: "Фокус",
};

export function parsePlayerExtendedData(raw: unknown): PlayerExtendedData {
  if (!raw || typeof raw !== "object") return {};
  return raw as PlayerExtendedData;
}
