// Lets PixiJS run under our strict CSP (no 'unsafe-eval'). REQUIREMENTS §9.
import { coopPlayers, nextKeyFor, removeTeammate, setCoop, teamScore, type TaggedEvent } from './core/coop';
import { applySnapshot, followerCoop, makeSnapshot, predictKey, stepFollower, type PlayKey } from './core/coopSync';
import 'pixi.js/unsafe-eval';
import './style.css';
import { countTypeableWords, createContentSource, MIN_WORD_POOL } from './content/contentSource';
import { CONTRACTIONS } from './content/contractions';
import { Blocklist } from './content/blocklist';
import { loadPack, type ContentPack } from './content/packs';
import { steadyWpm } from './core/steadyWpm';
import { LANGUAGE_NAMES, type Language } from './core/languages';
import { ACCENT_CHAPTERS, accentedLetters, accentMethod, howToType, INVERTED_MARKS, needsKeySteps, plainLetter, pressCostFor } from './core/accents';
import { stepText } from './ui/keySteps';
import { openAccentHelp } from './ui/accentHelp';
import { openAccentIntro } from './ui/accentIntro';
import type { Dictionary } from './content/vocabApi';
import { LAYOUT_IDS, deadKeyMark, isLayoutId, layoutById, setLayoutPlatform } from './content/layouts';
import { noteKey, suspectedLayout, type MismatchVotes } from './core/layoutMismatch';
import { cardDiscovery, markNamed, markUsed, menuDiscovery, type DiscoveryId } from './core/discoveries';
import { courseEndAsk, markAsked, menuAsk, notePlayDay } from './core/feedbackAsk';
import { openAnotherLayout } from './ui/anotherLayout';
import { openFeedback } from './ui/feedbackDialog';
import type { LayoutId } from './content/layouts/types';
import {
  autoPause,
  confirm,
  releaseLock,
  editKey,
  quitToMenu,
  restartPage,
  retryAfterLoss,
  selectDifficulty,
  canRestart,
  startAccents,
  startApprentice,
  startDaily,
  startPractice,
  useAbility,
  togglePause,
  pressDeadKey,
  typeChar,
  typeCharAs,
  editKeyAs,
  releaseLockAs,
  type EditKey,
} from './core/input';
import { LETTERS_ACCENTS, apprenticePreset, builtInPresets, matchingPreset, remapSelection, type Preset } from './core/keySelection';
import { ACTIVE_ABILITIES, abilityCost, enabledAbilities, isActive, oneKeyPower, oneKeyPowers, unlockedAbilities, wheelNumber, wheelPick, type ActiveAbility } from './core/abilities';
import { ALL_BOSS_KINDS, DIFFICULTIES, DIFFICULTY_RULES, GAME_CONFIG, OPEN_DIFFICULTIES, partyDifficulty, type BossKind, type Difficulty } from './core/config';
import { tipForEvent } from './core/mechanics';
import { guessSetup, isBrandNew, opensFromLink, startPlan } from './core/onboarding';
import { FixedStepLoop } from './core/loop';
import { improvedKeys } from './core/mastery';
import { meanFinish } from './core/finishDistance';
import { snobChapter, snobRun, unlocksSnob, watchesForSnob, watchPage, type ChapterWatch } from './core/snob';
import { accuracy, wpm } from './core/stats';
import { addRun, localDay, type RunEnd, type RunEnding, runLogText } from './core/runLog';
import { COURSE_UNITS, endsUnit, unitIndexOf, unitOf } from './core/units';
import { APPRENTICE_CHAPTERS, LAST_LETTER_CHAPTER, NEW_KEY_WEIGHT, isFinale, chapterTopic, type ChapterTopic, beginnerStars, lessonsFor, apprenticeKeys, apprenticePlan, chapterStars, newKeysFor, pageStars, starsForGrade, totalStars } from './core/campaign';

/** Contents' line for a chapter about something other than its new keys (milestone 53). */
const CHAPTER_TOPIC_LABELS: Partial<Record<ChapterTopic, MessageKey>> = {
  capitalsLeft: 'contents.capitalsLeft',
  capitalsRight: 'contents.capitalsRight',
  review: 'contents.review',
};
import { canPractiseFewLines, fewLinesEnter, fewLinesKey, fewLinesPhrases, hasFewLines } from './core/fewLines';
import { pageGrade, type Grade } from './core/grade';
import { DAILY_PAGES, MARK_SQUARES, dailyId, dailyKeys, dailyPages, dailySeed, streakWeek } from './core/daily';
import { cleanChallengeName, decodeChallenge, encodeChallenge, type Challenge } from './core/challenge';
import { beginPage, createWorld, isLastPageOfChapter, pageTotal, isRevealed, setContent, stepWorld, switchKeys, type GameEvent, type GamePhase } from './core/world';
import { formatList, formatNumber, getLocale, setLocale, t, type MessageKey } from './i18n';
import { NOTEBOOK_BONUS, UNLOCKS, type Cosmetics, inkForPage, levelForInk, levelProgress, newUnlocks, rankForLevel, stickerUnlocks, wornCosmetics, HOLIDAY_SETS } from './core/rewards';
import { SaveFormatError, defaultSave, fairCopyKey, migrate, type SaveData } from './storage/schema';
import { MAX_TRANSFER_LENGTH, canTransfer, decodeTransfer, encodeTransfer, hasTransfer, type Transfer } from './storage/transfer';
import { PlayerStore, cleanName, layoutPlayerName, saveKeyFor, uniqueName, type Player } from './storage/profiles';
import { bindKeyboard, setKeyboardPlatform, setTypingFieldLabel, type SpecialKey } from './input/keyboard';
import { listenForCancelShortcut } from './input/cancelShortcut';
import { PASSAGES, PassageDeck, chainPassages, type Passage } from './core/fairCopy';
import { savedPace } from './core/ghost';
import { FairCopySession, fairCopyMode } from './fairCopySession';
import { loadFonts } from './fonts';
import { registerOffline } from './pwa';
import { difficultyLabel, themedHandsArt, type OverlayLinkId } from './render/overlay';
import { Menu } from './ui/menu';
import { Sfx, type Sound } from './audio/sfx';
import { createRenderer } from './render/renderer';
import { THEMES, keyLabel, prefersReducedMotion, setTheme, type ThemeId } from './render/theme';
import { TEXT_SCALE, loadSettings, reducedMotion, saveSettings, type Settings } from './settings';
import {
  chapterBest,
  continueNotebook,
  resumesChapter,
  currentStreak,
  keyWeights,
  pageBestKey,
  awardStickers,
  recordBossBeaten,
  recordBossTry,
  recordDaily,
  recordPageBest,
  stickerFacts,
  mergeKeyStats,
  nextPagePosition,
  recordApprenticePage,
  recordResult,
  recordCoopBest,
  recordFairCopy,
  savedBossLosses,
  snapshotNotebook,
} from './storage/progress';
import { openBackend, SaveStore } from './storage/store';
import { openSaveData } from './ui/saveData';
import { openSettings, type SettingsTab } from './ui/settingsDialog';
import { openTypeCase, presetName } from './ui/typeCase';
import { openBriefingDialog } from './ui/briefingDialog';
import { openUnlockDialog, type UnlockedItem } from './ui/unlockDialog';
import { openWordLists } from './ui/wordLists';
import { openLInk, type Party } from './ui/lInk';
import { showJoinPrompt } from './ui/joinPrompt';
import { relayAnswer } from './net/answerRelay';
import { RaceSession, type RaceSessionOptions } from './raceSession';
import type { RaceLane } from './render/raceView';
import { needsForgiving, racePassages, type RaceTest, type Racer } from './core/race';
import { clockNow, type HostGame } from './net/host';
import type { GuestEnd, GuestGame, PlayStart, RaceStart } from './net/guest';
import { isFree, type Lobby, type PlayerStatus } from './core/net/lobby';
import { openWhatsNewDialog } from './ui/whatsNewDialog';
import { showStickerToast } from './ui/stickerToast';
import { showNoteToast, showTipToast } from './ui/tipToast';
import { openWelcomeDialog, type WelcomeChoices, type WelcomeSetup } from './ui/welcomeDialog';
import { hideWordsNote, showWordsNote } from './ui/wordsNote';
import { openChoiceDialog, type Choice } from './ui/choiceDialog';
import { startTogether } from './ui/partyStart';
import { afterChapter, answered, courseStep, harderThan, nudgesFor, smoothRun, type NudgeKind } from './core/nudges';
import { markKeyboardNoticeSeen, needsKeyboardNotice } from './ui/mobileNotice';
import { STICKERS, UNIT_STICKERS, type StickerFacts, type StickerGroup } from './core/stickers';
import {
  RELEASES,
  RELEASE_GROUPS,
  compareVersions,
  groupsToAnnounce,
  releasesToAnnounce,
  MAX_NEW_RELEASES_SHOWN,
  type Release,
  type ReleaseGroup,
} from './core/releases';
import { APP_VERSION, loadSeenVersion, saveSeenVersion } from './version';
import { activeLook, holidayMonth, isLookId, LOOK_IDS, type LookId } from './core/seasons';

async function main(): Promise<void> {
  const host = document.getElementById('app');
  if (!host) throw new Error('#app element missing');

  // Comfort settings (REQUIREMENTS §10) and the menu language, applied before anything is drawn.
  let settings: Settings = loadSettings();
  const applyMenuLanguage = () => {
    setLocale(settings.menuLanguage);
    document.documentElement.lang = getLocale();
    setTypingFieldLabel(t('a11y.typingField'));
  };
  applyMenuLanguage();
  registerOffline();

  /** The active player's keyboard layout (it lives in their save). */
  // Learn to Type's letter order depends on the words language too (milestone 52).
  const layout = () => layoutById(store.data.layout, store.data.wordsLanguage);
  /** The words language's accented letters this player can type on their keyboard (core/accents.ts). */
  const typeableAccents = () => accentedLetters(store.data.wordsLanguage).filter((ch) => howToType(ch, layout(), settings.keyboardKind));
  const presets = () => builtInPresets(layout(), typeableAccents());
  /** False only for an accent (or ¿ ¡) this keyboard has no way to type. */
  const canType = (ch: string) => !needsKeySteps(ch) || howToType(ch, layout(), settings.keyboardKind) !== null;
  const backend = await openBackend();
  // Each player on this browser has their own save (storage/profiles.ts).
  const players = await PlayerStore.open(backend, t('players.defaultName'));
  const store = await SaveStore.open(backend, 250, saveKeyFor(players.active.id));
  // A browser that has never played gets the welcome (M38), unless a link brings its own first screen.
  const welcomeFirst = isBrandNew(players.hadList, store.hadSave) && !opensFromLink(location.hash);

  // Mac or PC keys: what Alt means, and which variant of the layout to show.
  const applyKeyboardKind = () => {
    setKeyboardPlatform(settings.keyboardKind);
    setLayoutPlatform(settings.keyboardKind);
  };
  applyKeyboardKind();
  const sfx = new Sfx();
  /**
   * The look by today's date (core/seasons.ts): a season, holiday or day. In
   * development, `?season=<look>|none` shows any built look on any day (all of
   * them: `LOOK_IDS`, such as spring, summer, firstWinter, christmas).
   */
  const devSeason = ((): LookId | 'none' | null => {
    if (!import.meta.env.DEV) return null;
    const asked = new URLSearchParams(location.search).get('season');
    if (asked === 'none') return 'none';
    if (isLookId(asked)) return asked;
    if (asked) console.info(`?season= takes none or one of: ${LOOK_IDS.join(', ')}`);
    return null;
  })();
  const today = new Date();
  const lookOn = (english: boolean): LookId | null =>
    devSeason === 'none' ? null : (devSeason ?? activeLook(today, { include: (look) => english || !look.englishOnly }));
  /** Every look by the calendar, English-only holidays included: holiday stickers follow it. */
  const calendarSeason = lookOn(true);
  /** Thanksgiving is an American holiday: other menu languages see the season under it (REQUIREMENTS §13d). */
  const calendarSeasonElsewhere = lookOn(false);
  /** The look the game dresses up in: none when Holiday looks is off. */
  const season = (): LookId | null => {
    if (settings.holidayLooks !== 'on') return null;
    return settings.menuLanguage === 'en' ? calendarSeason : calendarSeasonElsewhere;
  };
  /**
   * In development, `?theme=classic|contrast|night` and `?paper=ruled|graph|parchment|harvest|winter`
   * show a look without changing the settings or the save (for checking contrast).
   */
  const devLook = (() => {
    if (!import.meta.env.DEV) return { theme: null, paper: null };
    const params = new URLSearchParams(location.search);
    const theme = params.get('theme') as ThemeId | null;
    const paper = params.get('paper') as Cosmetics['paper'] | null;
    return {
      theme: theme && THEMES.includes(theme) ? theme : null,
      paper: paper && paper in UNLOCKS.paper ? paper : null,
    };
  })();
  const theme = () => devLook.theme ?? settings.theme;
  /** What the Nib and page wear: the player's picks, or the holiday's set with "Wear the calendar" on (milestone 60). */
  const cosmetics = (): Cosmetics => {
    const { profile, stickers } = store.data;
    const worn = wornCosmetics(profile.cosmetics, calendarSeason, profile.wearCalendar, Object.keys(stickers.earned));
    return devLook.paper ? { ...worn, paper: devLook.paper } : worn;
  };
  const applyColors = () => {
    setTheme(theme());
    document.documentElement.dataset.theme = theme();
    const dressed = season();
    if (dressed) document.documentElement.dataset.season = dressed;
    else delete document.documentElement.dataset.season;
    // Menus and dialogs follow the in-game motion setting, not only the OS one.
    document.documentElement.dataset.motion = reducedMotion(settings, prefersReducedMotion()) ? 'reduced' : 'full';
    sfx.setVolume(settings.volume, settings.muted);
  };
  applyColors();

  const customPresets = (): Preset[] => store.data.customPresets.map((p) => ({ ...p, builtIn: false }));
  /** A dialog (Type Case, Save data…) is open and owns the keyboard. */
  let dialogOpen = false;
  /** Set when the last notebook ended with a new best score, for the game-over card. */
  let newBest = false;
  /** Keys that became mastered on the page just finished, for the graded page. */
  let newlyMastered: string[] = [];
  /** How the page just finished compares with its best score, for the graded page. */
  let pageBest: { previous: number; isNew: boolean; score: number } | null = null;
  /** The hidden feature named on this chapter's end card (core/discoveries.ts, milestone 57b), or null. */
  let cardNote: DiscoveryId | null = null;
  /** The course's last card asks a grown-up what they think (core/feedbackAsk.ts, milestone 58). */
  let courseAsk = false;
  /** Grades of the Daily Page's pages so far. */
  let dailyGrades: Grade[] = [];
  /** The Daily Page result just recorded, for its last card. */
  let dailyOutcome: { newBest: boolean; best: number; streak: number } | null = null;
  /** Stickers earned at the end of the page or notebook just finished, for its card. */
  let recentStickers: string[] = [];
  /** Ink earned on the page just finished, and any level-up, for the graded page. */
  let reward: { ink: number; levelUp: number | null; unlocked: string[]; items: UnlockedItem[] } = { ink: 0, levelUp: null, unlocked: [], items: [] };
  /** Grades of the Free Write chapter being played, and a suggestion waiting to show (M29). */
  let chapterGrades: { chapter: number; grades: Grade[] } = { chapter: -1, grades: [] };
  let pendingNudge: { chapter: number; offers: NudgeKind[] } | null = null;
  /** Learn to Type game overs in a row in one chapter, and the chapters whose level already stepped down (this session). */
  const stuck = { chapter: -1, losses: 0, stepped: new Set<number>() };
  /** Smooth Learn to Type chapters in a row (core/nudges.ts smoothRun), and this chapter's leaks and game overs so far. */
  const steady = { chapters: 0, leaks: 0, lost: false };
  /** Every key of the Everything preset on the player's layout. */
  const everythingKeys = (): string[] => [...(presets().find((p) => p.id === 'everything')?.chars ?? [])];

  /** The chapter the player has reached in Apprentice (1-based). */
  const apprenticeChapter = () => Math.max(1, Math.min(store.data.apprentice.unlocked, APPRENTICE_CHAPTERS));
  /** Always matches the player's Apprentice progress. */
  const myApprenticePreset = () => apprenticePreset(layout(), apprenticeChapter(), t('preset.apprentice', { chapter: apprenticeChapter() }));

  const describeKeys = (keys: readonly string[]) => {
    const preset = matchingPreset([myApprenticePreset(), ...presets(), ...customPresets()], keys);
    return preset ? presetName(preset) : t('preset.custom');
  };

  // The overlay's handlers only run once the game exists, after the word pack loads.
  const actions: { onLink: (id: OverlayLinkId) => void; start: () => void; pause: () => void } = { onLink: () => {}, start: () => {}, pause: () => {} };

  /**
   * The word pack (~160 kB) loads in the background (M29). Its download
   * starts once the menu is showing, so on a slow connection it doesn't
   * compete with the fonts the menu needs, or earlier if something needs
   * words first. Anything that needs words waits through `withWords`.
   */
  let pack: ContentPack | null = null;
  let packLoading: Promise<ContentPack> | null = null;
  /** Word -> tier, for picking a downloaded article's words (built on first use, per words language). */
  let vocabDictionary: Dictionary | null = null;
  /** The words language of the pack loaded or loading; the player's can change in Settings. */
  let packLanguage: Language | null = null;
  const packReady = (): Promise<ContentPack> => {
    const lang = store.data.wordsLanguage;
    if (packLanguage !== lang || !packLoading) {
      packLanguage = lang;
      pack = null;
      packLoading = loadPack(lang).then((loaded) => {
        if (packLanguage === lang) pack = loaded;
        return loaded;
      });
    }
    return packLoading;
  };
  /**
   * Run `action` now if the words are in, or as soon as they arrive. Only
   * the first request made while waiting runs, so pressing Enter twice can't
   * start a page and then skip its first card.
   */
  let waitingForWords = false;
  const withWords =
    <A extends unknown[]>(action: (...args: A) => void) =>
    (...args: A): void => {
      if (pack) {
        action(...args);
        return;
      }
      if (waitingForWords) return;
      waitingForWords = true;
      // Only on a slow connection: a quiet note so a click doesn't seem ignored.
      const note = window.setTimeout(() => showWordsNote(document.body), 250);
      void packReady().then(() => {
        waitingForWords = false;
        window.clearTimeout(note);
        hideWordsNote();
        action(...args);
        syncMenu();
      });
    };
  /** Until the pack arrives: no words (content made now is replaced before any page starts). */
  const noWords: ContentPack = { locale: 'en', words: [], blocklist: new Blocklist([]), holidays: {}, phrases: [] };
  const words = (): ContentPack => pack ?? noWords;

  /**
   * How to type an accented letter, as the note on a creature after a miss
   * ("ê : ^ → E"). On Windows with a US keyboard, a plain accent key or
   * letter arriving instead suggests US-International is off.
   */
  const accentNote = (char: string, key: string): string | null => {
    const steps = howToType(char, layout(), settings.keyboardKind);
    if (!steps) return null;
    const note = t('accent.note', { char, steps: steps.map(stepText).join(' → ') });
    const noDeadKey = accentMethod(layout(), settings.keyboardKind) === 'usInternational' && (steps[0]?.makes === key || ["'", '`', '^', '"', '~'].includes(key) || key === plainLetter(char));
    return noDeadKey ? `${note}\n${t('accent.usIntlOff')}` : note;
  };

  // Fonts first: canvas text is rasterised once, in whatever font is ready.
  await loadFonts();

  const [renderer] = await Promise.all([
    createRenderer(host, {
      onConfirm: () => actions.start(),
      onLink: (id) => actions.onLink(id),
      onPause: () => actions.pause(),
      extraLines: (w) => [...cardLines(w), ...stickerLines(w)],
      discovery: (w) =>
        cardNote && w.phase === 'pageCleared'
          ? { line: t(`discovery.${cardNote}.line` as MessageKey), button: t(`discovery.${cardNote}.button` as MessageKey) }
          : null,
      feedbackAsk: (w) =>
        courseAsk && w.phase === 'notebookComplete' ? { line: t('feedbackAsk.course.line'), button: t('feedbackAsk.course.button') } : null,
    }, () => ({
      textScale: TEXT_SCALE[settings.textSize],
      reducedMotion: reducedMotion(settings, prefersReducedMotion()),
      screenEffects: settings.screenEffects,
      pageWriting: settings.pageWriting === 'on',
      accentNote,
      cosmetics: cosmetics(),
      season: season(),
    })),
  ]);

  /** A card's lines from the save and this session (records, ink, level-ups) for the phase. */
  /** Co-op Free Play's game over (M45c): whether the team beat its best, and what that was. */
  let teamBest: { isNew: boolean; previous: number | null } | null = null;

  function cardLines(w: { phase: GamePhase; mode: string; difficulty: typeof game.difficulty }): string[] {
        if (w.phase === 'pageCleared') {
          const lines = [];
          if (pageBest && pageBest.previous > 0) {
            lines.push(
              pageBest.isNew
                ? t('overlay.pageBest.new', { previous: formatNumber(pageBest.previous) })
                : t('overlay.pageBest.short', {
                    gap: formatNumber(pageBest.previous - pageBest.score),
                    best: formatNumber(pageBest.previous),
                  }),
            );
          }
          if (newlyMastered.length > 0) lines.push(t('overlay.newlyMastered', { keys: newlyMastered.map(keyLabel).join('  ') }));
          if (reward.ink > 0) lines.push(t('overlay.inkEarned', { ink: reward.ink }));
          if (reward.levelUp) {
            lines.push(t('overlay.levelUp', { level: reward.levelUp, rank: t(`rank.${rankForLevel(reward.levelUp)}` as MessageKey) }));
          }
          if (reward.unlocked.length > 0) lines.push(t('overlay.unlocked', { items: reward.unlocked.join(', ') }));
          return lines;
        }
        if (w.mode === 'daily' && (w.phase === 'gameOver' || w.phase === 'notebookComplete')) {
          if (game.challenge) return challengeLines(game.challenge, game.stats.score);
          if (!dailyOutcome) return [t('overlay.daily.practice')];
          const lines = [
            dailyOutcome.newBest ? t('overlay.daily.newBest') : t('overlay.daily.best', { score: formatNumber(dailyOutcome.best) }),
          ];
          if (dailyOutcome.streak > 1) lines.push(t('overlay.daily.streak', { streak: dailyOutcome.streak }));
          return lines;
        }
        if (w.phase === 'gameOver' && game.coop && teamBest) {
          const best = store.data.coopBest;
          if (teamBest.isNew) return [teamBest.previous === null ? t('overlay.teamBest.first') : t('overlay.teamBest.new', { previous: formatNumber(teamBest.previous) })];
          return best ? [t('overlay.teamBest.best', { score: formatNumber(best.score) })] : [];
        }
        if (w.phase === 'gameOver') {
          if (!newBest) return [];
          return [w.mode === 'apprentice' || w.mode === 'accents' ? t('overlay.gameOver.newBestCourse') : t('overlay.gameOver.newBest', { difficulty: difficultyLabel(w.difficulty) })];
        }
        if (w.phase === 'notebookComplete' && w.mode === 'accents') {
          const lines = [t('overlay.accents.stars', { earned: accentRunStars.reduce((a, b) => a + b, 0), max: 3 * GAME_CONFIG.accents.plan.length })];
          if (reward.ink > 0) lines.push(t('overlay.inkEarned', { ink: reward.ink }));
          return lines;
        }
        if (w.phase === 'notebookComplete') {
          const { earned, max } = totalStars(store.data.apprentice.stars);
          const lines = [t('overlay.complete.stars', { earned, max }), t('overlay.inkEarned', { ink: reward.ink })];
          if (reward.levelUp) {
            lines.push(t('overlay.levelUp', { level: reward.levelUp, rank: t(`rank.${rankForLevel(reward.levelUp)}` as MessageKey) }));
          }
          if (reward.unlocked.length > 0) lines.push(t('overlay.unlocked', { items: reward.unlocked.join(', ') }));
          return lines;
        }
        return [];
  }

  /** How a challenge went: beaten, and by how much, or how far short. Then the day's record, if it counted. */
  function challengeLines(challenge: { score: number; name: string | null }, score: number): string[] {
    const args = { name: challenge.name ?? '', score: formatNumber(challenge.score), gap: formatNumber(Math.abs(score - challenge.score)) };
    const won = score > challenge.score;
    const line = challenge.name
      ? t(won ? 'overlay.challenge.wonBy' : 'overlay.challenge.shortOf', args)
      : t(won ? 'overlay.challenge.won' : 'overlay.challenge.short', args);
    const lines = [line];
    if (dailyOutcome?.newBest) lines.push(t('overlay.daily.newBest'));
    if (dailyOutcome && dailyOutcome.streak > 1) lines.push(t('overlay.daily.streak', { streak: dailyOutcome.streak }));
    return lines;
  }

  /** "New sticker: Gold Star!" on the card that ends a page or notebook. */
  function stickerLines(w: { phase: GamePhase }): string[] {
    if (recentStickers.length === 0) return [];
    if (w.phase !== 'pageCleared' && w.phase !== 'notebookComplete' && w.phase !== 'gameOver') return [];
    return [t('overlay.newSticker', { names: recentStickers.map(stickerName).join(', ') })];
  }

  function stickerName(id: string): string {
    return t(`sticker.${id}.name` as MessageKey);
  }

  /**
   * Content for a key set, weighted toward the player's weak keys and, in the
   * Apprentice campaign, toward the chapter's new (`focus`) keys. `course`:
   * Learn to Type, whose word pages bring part two's numbers, quotes and the
   * like once their keys are learned (milestone 53b).
   */
  const contentFor = (keys: readonly string[], focus: readonly string[] = [], course = false) => {
    const weights = keyWeights(store.data.keyStats, keys);
    for (const key of focus) weights[key] = (weights[key] ?? 1) * NEW_KEY_WEIGHT;
    // The family-friendly word filter (content/contentFilter.ts) decides which words appear.
    const { blocklist } = words();
    return createContentSource({
      keys,
      words: words().words,
      blocklist,
      trustedWords: true,
      keyWeights: weights,
      pressCost: pressCostFor(layout(), settings.keyboardKind),
      forgiving: store.data.accents.forgiving,
      // "Letters + accents": words lean towards ones with an accent.
      accentBias: matchingPreset(presets(), keys)?.id === LETTERS_ACCENTS ? GAME_CONFIG.accents.practiceWeight : 1,
      // Downloaded words are checked again, in case the filter changed since they were fetched.
      topicWords: store.data.vocab
        .filter((list) => list.enabled && list.lang === store.data.wordsLanguage)
        .flatMap((list) => list.words)
        .filter((word) => !blocklist.blocksWord(word)),
      // Holiday words in season (never on the Daily Page, which is the same for everyone).
      seasonWords: (() => {
        const dressed = season();
        return dressed ? (words().holidays[dressed] ?? []) : [];
      })(),
      seasonShare: GAME_CONFIG.seasons.wordShare,
      ...(course ? { extras: { ...GAME_CONFIG.apprentice.partTwo, contractions: CONTRACTIONS[store.data.wordsLanguage] } } : {}),
    });
  };

  /**
   * The Daily Page's content: the same for everyone on a layout, so the
   * no downloaded words and no weak-key weighting.
   */
  const dailyContent = () =>
    createContentSource({
      // Accents the keyboard can't type (á on AZERTY) are left out.
      keys: dailyKeys(layout(), store.data.wordsLanguage).filter(canType),
      words: words().words,
      blocklist: words().blocklist,
      trustedWords: true,
      pressCost: pressCostFor(layout(), settings.keyboardKind),
    });

  const game = createWorld({
    content: contentFor(store.data.keys),
    // The Snob is offered only once unlocked (refreshPickable): Expert until then.
    difficulty: store.data.snob.unlocked || OPEN_DIFFICULTIES.includes(store.data.difficulty) ? store.data.difficulty : 'expert',
    makeContent: contentFor,
    layout: layout(),
  });
  /**
   * The difficulties Free Play's picker offers: The Snob joins once this player
   * has unlocked it (core/snob.ts), or in development with `?difficulty=snob`.
   * A saved pick it doesn't offer falls back to Expert.
   */
  const devSnob = import.meta.env.DEV && new URLSearchParams(location.search).get('difficulty') === 'snob';
  const refreshPickable = () => {
    game.pickable = store.data.snob.unlocked || devSnob ? [...OPEN_DIFFICULTIES, 'snob'] : OPEN_DIFFICULTIES;
    game.selectedDifficulty = game.pickable.includes(store.data.difficulty) ? store.data.difficulty : 'expert';
  };
  refreshPickable();
  /** The Expert chapter being watched towards The Snob's unlock (core/snob.ts), this session. */
  let snobWatch: ChapterWatch | null = null;
  /** Set when a chapter just unlocked The Snob, until its toast shows (at the next page or the menu). */
  let snobUnlocked = false;
  /**
   * Abilities this player has earned: by Apprentice chapter reached (including
   * the one being played) or by level. None on The Snob (core/config.ts
   * DIFFICULTY_RULES); pass the difficulty about to start, so a notebook after
   * a Snob one gets its powers back before its first page.
   */
  const refreshAbilities = (difficulty: Difficulty = game.difficulty) => {
    const reached = Math.max(store.data.apprentice.unlocked - 1, game.mode === 'apprentice' && game.phase !== 'ready' ? game.page.chapter : 0);
    // Powers this player switched off (Settings) are left out: no cards, no charges, no Eraser.
    // A power whose card was shown is kept, even if its unlock has since moved later.
    game.abilities = DIFFICULTY_RULES[difficulty].powers
      ? enabledAbilities(unlockedAbilities(reached, levelForInk(store.data.profile.ink), store.data.tutorials.seen), store.data.powers)
      : [];
    if (!game.abilities.includes('eraser')) game.eraser = false;
    if (!game.abilities.includes('blottingPaper')) game.shield = false;
  };
  refreshAbilities();
  /** Whether this player wants tips, and which they've already had. */
  const refreshTips = () => {
    game.tips = store.data.tutorials.enabled;
    game.seenMechanics = store.data.tutorials.seen;
  };
  refreshTips();

  // Screen readers can't see the canvas, so in-game hints are also announced here.
  const announcer = document.createElement('div');
  announcer.className = 'visually-hidden';
  announcer.setAttribute('role', 'status');
  announcer.setAttribute('aria-live', 'polite');
  document.body.append(announcer);
  /** Large text uses every other line so targets don't overlap. */
  const applyLayout = () => {
    game.targetScale = TEXT_SCALE[settings.textSize];
    game.laneStep = game.targetScale > 1 ? 2 : 1;
  };
  applyLayout();
  game.forgivingAccents = store.data.accents.forgiving;
  // A guest in co-op (M45c) only draws the host's game: its creatures carry on between snapshots.
  /**
   * In development, `?speed=N` (1–30) runs the game clock N times faster, for the
   * simulated beginner (scripts/beginner/). Production builds always run at 1.
   */
  const devSpeed = (() => {
    if (!import.meta.env.DEV) return 1;
    const asked = Number(new URLSearchParams(location.search).get('speed'));
    return Number.isFinite(asked) && asked >= 1 ? Math.min(asked, 30) : 1;
  })();
  const loop = new FixedStepLoop(
    (stepMs) => (game.coop?.follower ? stepFollower(game, stepMs) : stepWorld(game, stepMs)),
    { maxFrameMs: 250 * devSpeed },
  );

  /** Re-read keys and difficulty from the save (after an import or erase). */
  const applySave = () => {
    game.layout = layout();
    game.forgivingAccents = store.data.accents.forgiving;
    setContent(game, contentFor(store.data.keys));
    // Another player (or an imported save) may type in another language: fetch its words.
    if (packLanguage !== null && packLanguage !== store.data.wordsLanguage) {
      vocabDictionary = null;
      void packReady().then(() => setContent(game, contentFor(store.data.keys)));
    }
    refreshPickable();
    refreshAbilities();
    refreshTips();
    // An imported save may already have earned stickers.
    giveStickers({}, false);
    menu.refresh();
  };

  /**
   * The first time accented letters come up outside the accent chapters
   * (Free Write, the Daily Page, Fair Copy), show how to type the ones not
   * yet taught, then go on. Skipped with Forgiving accents or tips off.
   */
  const briefAccents = (chars: Iterable<string>, then: () => void) => {
    const seen = new Set(store.data.accents.seen);
    const fresh = [...new Set(chars)].filter((ch) => needsKeySteps(ch) && !seen.has(ch) && howToType(ch, layout(), settings.keyboardKind));
    if (fresh.length === 0 || store.data.accents.forgiving || !store.data.tutorials.enabled || dialogOpen) {
      then();
      return;
    }
    // Teaching order, so the card reads like the accent chapters.
    const order = ACCENT_CHAPTERS[store.data.wordsLanguage].flat();
    fresh.sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99));
    dialogOpen = true;
    openAccentIntro(document.body, {
      title: t('accents.newTitle'),
      intro: t('accents.newIntro'),
      startLabel: t('accents.play'),
      letters: fresh.map((char) => ({ char, steps: howToType(char, layout(), settings.keyboardKind) })),
      onHelp: () => openAccentHelpDialog(),
      onClose: (start) => {
        dialogOpen = false;
        store.update((save) => {
          save.accents.seen = [...new Set([...save.accents.seen, ...fresh])];
        });
        if (start) then();
      },
    });
  };

  /** Enter on an in-game card (next page, or retry after game over), or Start on the menu. */
  actions.start = withWords(() => {
    if (dialogOpen) return;
    if (game.phase === 'notebookComplete') {
      goToMenu();
      return;
    }
    // A Learn to Type chapter just ended: A few lines may come before the next one (milestone 50).
    if (game.phase === 'pageCleared' && game.mode === 'apprentice' && !game.coop && isLastPageOfChapter(game.page)) {
      const chapter = game.page.chapter;
      // A unit just finished for the first time (its sticker came with this page): its card follows (milestone 54).
      const unitDone = endsUnit(chapter) && !isFinale('apprentice', chapter) && recentStickers.includes(UNIT_STICKERS[unitOf(chapter).id]);
      offerFewLines(chapter, () =>
        (unitDone ? showUnitFinished : (_: number, then: () => void) => then())(chapter, () => {
          confirm(game);
          loop.reset();
          syncMenu();
        }),
      );
      return;
    }
    // Enter while playing is the ability wheel (pressEnter), never a power by itself.
    if (game.phase === 'playing') return;
    if (game.phase === 'ready') {
      // A Practice notebook uses the player's own keys, with fresh weak-key weights.
      briefAccents(store.data.keys, () => {
        setContent(game, contentFor(store.data.keys));
        refreshAbilities(game.selectedDifficulty);
        startPractice(game);
        loop.reset();
      });
      return;
    } else {
      confirm(game);
    }
    loop.reset();
  });

  /** Stars of each page of the accent chapter being played. */
  let accentRunStars: number[] = [];

  /**
   * An accent chapter's content: every letter of the course and the accents
   * taught up to and including this chapter, its new letters coming up most.
   */
  const accentContent = (chapter: number) => {
    const chapters = ACCENT_CHAPTERS[store.data.wordsLanguage];
    const fresh = chapters[chapter] ?? [];
    const taught = chapters.slice(0, chapter + 1).flat().filter(canType);
    // ¿ ¡ come with the ? ! that close them.
    const closing = taught.flatMap((ch) => INVERTED_MARKS[ch] ?? []);
    const keys = [...new Set([...apprenticeKeys(layout(), LAST_LETTER_CHAPTER), ...taught, ...closing])];
    const weights = keyWeights(store.data.keyStats, keys);
    for (const key of fresh) weights[key] = (weights[key] ?? 1) * GAME_CONFIG.accents.newLetterWeight;
    return createContentSource({
      keys,
      words: words().words,
      blocklist: words().blocklist,
      trustedWords: true,
      keyWeights: weights,
      pressCost: pressCostFor(layout(), settings.keyboardKind),
      accentBias: GAME_CONFIG.accents.chapterWordBias,
      ...(fresh.some((ch) => ch in INVERTED_MARKS) ? { punctuationChance: GAME_CONFIG.accents.markChapterPunctuation } : {}),
    });
  };

  const startAccentChapter = withWords((chapter: number) => {
    if (dialogOpen || game.phase !== 'ready') return;
    const letters = ACCENT_CHAPTERS[store.data.wordsLanguage][chapter] ?? [];
    store.update((save) => {
      save.accents.seen = [...new Set([...save.accents.seen, ...letters])];
    });
    accentRunStars = [];
    setContent(game, accentContent(chapter));
    startAccents(game, chapter, letters, store.data.apprentice.difficulty);
    loop.reset();
  });

  const startChapter = withWords((chapter: number) => {
    if (dialogOpen || game.phase !== 'ready') return;
    // Learn to Type picks its own level (see stepCourse); the player never chooses one.
    startApprentice(game, chapter, store.data.apprentice.difficulty);
    loop.reset();
  });

  /**
   * Today's Daily Page, or the one a challenge link is for. Only the first
   * go at today's counts; a challenge for another day is just for fun.
   */
  const playDaily = withWords((challenge: Challenge | null = null) => {
    if (dialogOpen || game.phase !== 'ready') return;
    const content = dailyContent();
    briefAccents(content.keys, () => {
      const today = dailyId(new Date());
      const id = challenge?.daily ?? today;
      const counted = id === today && store.data.daily.results[id] === undefined;
      setContent(game, content);
      startDaily(
        game,
        id,
        dailySeed(id, challenge?.layout ?? store.data.layout, store.data.wordsLanguage),
        counted,
        challenge ? { score: challenge.score, name: challenge.name } : null,
      );
      dailyGrades = [];
      dailyOutcome = null;
      loop.reset();
    });
  });

  /** Record the Daily Page's result, if this was the day's counted go. */
  const finishDaily = (finished: boolean) => {
    const daily = game.daily;
    if (!daily?.counted) {
      // A practice round after the day's go: nothing to record.
      dailyOutcome = null;
      return;
    }
    daily.counted = false;
    store.update((save) => {
      const previousBest = save.daily.best;
      const recorded = recordDaily(save, daily.id, {
        score: game.stats.score,
        grades: [...dailyGrades],
        wpm: Math.round(wpm(game.stats)),
        accuracy: Math.round(accuracy(game.stats) * 100),
        finished,
        ...(game.forgivingAccents ? { forgiving: true as const } : {}),
      });
      dailyOutcome = recorded
        ? { newBest: game.stats.score > previousBest && game.stats.score > 0, best: save.daily.best, streak: save.daily.streak }
        : null;
    });
    if (dailyOutcome) {
      giveStickers({ daily: { grades: dailyGrades, pages: DAILY_PAGES, finished, streak: store.data.daily.streak } });
    }
  };

  /** The text to copy for today's result, or null before it's played. */
  const dailyShareText = (): string | null => {
    const id = dailyId(new Date());
    const result = store.data.daily.results[id];
    if (!result) return null;
    const streak = currentStreak(store.data.daily, id);
    return t('daily.share', {
      id,
      score: formatNumber(result.score),
      wpm: result.wpm,
      accuracy: result.accuracy,
      pages: dailyPages(result.grades)
        .map((p) => t('daily.sharePage', { page: p.page, square: MARK_SQUARES[p.mark], grade: p.grade ?? t('daily.notReached') }))
        .join(' · '),
      streak: (streak > 1 ? t('daily.shareStreak', { streak }) : '') + (result.forgiving ? t('daily.shareForgiving') : ''),
      url: challengeLink({
        daily: id,
        layout: store.data.layout,
        score: result.score,
        grades: result.grades,
        name: signDaily ? cleanChallengeName(players.active.name) : null,
        words: store.data.wordsLanguage,
      }),
    });
  };

  /** The link a friend opens to take on a result: this page's address, with the challenge after the #. */
  const challengeLink = (challenge: Challenge) => `${location.origin}${location.pathname}#${encodeChallenge(challenge)}`;

  /** Sign challenge links with the player's name (off unless they tick it; only for this visit). */
  let signDaily = false;

  /** A challenge from a link, waiting for the player to take it on. */
  let pendingChallenge: Challenge | null = null;

  /**
   * Read a challenge from the address (#c=…), then clear it from the address
   * bar so a reload doesn't bring it back. A name that the word filter
   * wouldn't allow is dropped.
   */
  const readChallenge = () => {
    if (!new URLSearchParams(location.hash.replace(/^#/, '')).has('c')) return;
    const challenge = decodeChallenge(location.hash, isLayoutId);
    history.replaceState(null, '', `${location.pathname}${location.search}`);
    if (!challenge) return;
    // The name check needs the word filter, which comes with the word pack.
    void packReady().then(({ blocklist }) => {
      if (challenge.name && blocklist.blocksString(challenge.name)) challenge.name = null;
      pendingChallenge = challenge;
      if (game.phase === 'ready' && !dialogOpen) menu.show('challenge');
    });
  };

  /** A save from a transfer link (or why it couldn't be read), waiting for the player to choose. */
  let pendingTransfer: Transfer | { error: string } | null = null;

  /** Read a transfer link (#t=…), clear it from the address bar, and ask what to do with it. */
  const readTransfer = async () => {
    const hash = location.hash;
    if (!hasTransfer(hash)) return;
    history.replaceState(null, '', `${location.pathname}${location.search}`);
    try {
      pendingTransfer = await decodeTransfer(hash);
    } catch (error) {
      pendingTransfer = {
        error: error instanceof SaveFormatError && error.reason === 'newer' ? t('transfer.newer') : t('transfer.damaged'),
      };
    }
    if (game.phase === 'ready' && !dialogOpen) menu.show('transfer');
  };

  /**
   * L-Ink links: a host's invite (#join=…) opens joining; a guest's answer
   * (#answer=…) goes to the tab that's hosting, if there is one.
   */
  const readTogether = async () => {
    const match = /^#(join|answer)=([A-Za-z0-9_-]+)$/.exec(location.hash);
    if (!match) return;
    history.replaceState(null, '', `${location.pathname}${location.search}`);
    const [, kind, code = ''] = match;
    if (kind === 'join') return openLInkDialog({ joinCode: code });
    openLInkDialog({ strayAnswer: code, answerRelayed: await relayAnswer(code) });
  };

  /** The first-run welcome, while it's open (M38). */
  let welcome: { close(): void } | null = null;

  /** Links someone opened: a challenge, a transfer, or L-Ink. */
  const readLinks = () => {
    // A link opened during the welcome brings its own first screen instead.
    if (welcome && opensFromLink(location.hash)) endWelcome();
    readChallenge();
    void readTransfer();
    void readTogether();
  };

  /** The link that moves the active player to another device. */
  const transferLink = async (): Promise<string | 'tooLong'> => {
    const fragment = await encodeTransfer(store.data, { name: players.active.name, badge: players.active.badge });
    const link = `${location.origin}${location.pathname}#${fragment}`;
    return link.length > MAX_TRANSFER_LENGTH ? 'tooLong' : link;
  };

  /** Keep a transferred save as a new player on this device, and switch to them. */
  const addTransferredPlayer = async () => {
    const pending = pendingTransfer;
    if (!pending || 'error' in pending || dialogOpen || game.phase !== 'ready') return;
    const name = uniqueName(
      pending.player.name || t('players.defaultName'),
      players.list.players.map((p) => p.name),
    );
    const player = await players.add(name, pending.player.badge);
    if (!player) return;
    await backend.save(pending.save, saveKeyFor(player.id));
    pendingTransfer = null;
    await switchPlayer(player.id);
  };

  /** Put a transferred save in place of the active player's. */
  const replaceWithTransfer = async () => {
    const pending = pendingTransfer;
    if (!pending || 'error' in pending || dialogOpen || game.phase !== 'ready') return;
    await store.replace(pending.save);
    pendingTransfer = null;
    applySave();
    renderer.rebuild();
    menu.show('title');
  };

  /**
   * A chapter picked in Contents (milestone 55): the chapter in progress carries
   * on from its saved page, as Continue does. Another chapter, while one is in
   * progress past its first page, asks first, since starting it ends that notebook.
   */
  const openChapter = (chapter: number) => {
    const saved = store.data.notebook;
    if (resumesChapter(saved, chapter)) return continueSaved();
    if (saved?.mode !== 'apprentice' || saved.page === 0 || dialogOpen) return startChapter(chapter);
    dialogOpen = true;
    openChoiceDialog(document.body, {
      emoji: '🔖',
      title: t('contents.inProgress.title', { chapter: saved.chapter + 1 }),
      lines: [t('contents.inProgress.body', { page: saved.page + 1 })],
      choices: [
        { id: 'inProgress-continue', label: t('contents.inProgress.continue', { chapter: saved.chapter + 1 }), primary: true, onPick: () => continueSaved() },
        { id: 'inProgress-start', label: t('contents.inProgress.start', { chapter: chapter + 1 }), onPick: () => startChapter(chapter) },
      ],
      footer: { id: 'inProgress-back', label: t('menu.back'), onPick: () => {} },
      escapeId: 'inProgress-back',
      onClose: () => (dialogOpen = false),
    });
  };

  const continueSaved = withWords(() => {
    const saved = store.data.notebook;
    if (dialogOpen || game.phase !== 'ready' || !saved) return;
    setContent(game, contentFor(store.data.keys));
    continueNotebook(game, saved);
    loop.reset();
  });

  const openKeys = withWords(() => {
    if (dialogOpen || game.phase !== 'ready') return;
    dialogOpen = true;
    openTypeCase(document.body, {
      layout: layout(),
      builtInPresets: [myApprenticePreset(), ...presets()],
      customPresets: customPresets(),
      initial: store.data.keys,
      keyStats: store.data.keyStats,
      countWords: (keys) => countTypeableWords(words().words, keys),
      minWords: MIN_WORD_POOL,
      accents: typeableAccents(),
      onAccentHelp: () => openAccentHelpDialog(),
      onDone: (keys) => {
        dialogOpen = false;
        setContent(game, contentFor(keys));
        store.update((save) => {
          save.keys = [...keys];
        });
        menu.refresh();
      },
      onCancel: () => {
        dialogOpen = false;
      },
      onSavePreset: (name, keys) => {
        const preset = { id: `custom-${Date.now()}`, name, chars: [...keys] };
        store.update((save) => {
          save.customPresets.push(preset);
        });
        return { ...preset, builtIn: false };
      },
      onDeletePreset: (id) => {
        store.update((save) => {
          save.customPresets = save.customPresets.filter((p) => p.id !== id);
        });
      },
    });
  });

  // ---- L-Ink parties (M41) ---------------------------------------------

  /** The party this tab is in. It lives as long as the tab (REQUIREMENTS §13f), not the dialog. */
  let party: Party | null = null;
  let lInkDialog: { close(): void } | null = null;
  /** Why the party ended while the dialog was closed, told the next time it opens. */
  let partyEnded: GuestEnd | null = null;
  let partyUnlisten: (() => void)[] = [];
  let partySize = 0;

  const partyLobby = (): Lobby | null => (party ? ('host' in party ? party.host.lobby : party.guest.lobby) : null);

  /** The top-bar button shows the party's size, so redraw the menu when it changes (not on every ping). */
  const watchPartySize = (lobby: Lobby) => {
    if (lobby.players.length === partySize) return;
    partySize = lobby.players.length;
    menu.refresh();
  };

  /** A guest's party ended (the host left, the connection dropped, or they were removed). */
  const partyGone = (why: GuestEnd) => {
    setParty(null);
    if (following) endFollowing(false);
    if (race) {
      endRace();
      openLInkDialog({ ended: why });
    } else if (!lInkDialog) {
      partyEnded = why;
      if (menu.visible && game.phase === 'ready' && !dialogOpen) openLInkDialog();
    }
  };

  /** What this tab's player is doing, for the party list (M42). */
  const myStatus = (): PlayerStatus => {
    if (race) return { s: 'inGame', game: 'speedTest' };
    if (hosting || following) return { s: 'inGame', game: 'freePlay' };
    if (fairCopy) return { s: 'playing', mode: 'speedTest', page: null };
    // In the menu, and free to be pulled into a race when nothing but L-Ink is open.
    if (game.phase === 'ready') return { s: 'menu', free: menu.visible && (!dialogOpen || lInkDialog !== null) };
    return { s: 'playing', mode: game.mode, page: game.page.index + 1 };
  };

  /** Whether a guest can be pulled into a race the host just started. */
  const freeToRace = () => isFree(myStatus());

  /** Between pages (or on the Speed Test's card): the only time a busy guest is asked to join a race. */
  const atBreak = () =>
    !race && (fairCopy ? fairCopy.finished : game.phase === 'pageCleared' || game.phase === 'gameOver' || game.phase === 'notebookComplete');

  let joinPrompt: { close(): void } | null = null;
  /** "Not now" holds until this break is over. */
  let joinDeclined = false;

  const closeJoinPrompt = () => {
    joinPrompt?.close();
    joinPrompt = null;
  };

  /** Joining only means going to the menu: once free, the waiting host starts the race. */
  const joinPartyRace = () => {
    closeJoinPrompt();
    if (fairCopy) {
      fairCopy.destroy();
      fairCopy = null;
      menu.show('title');
    } else {
      actions.onLink('mainMenu');
    }
  };

  const updateJoinPrompt = () => {
    const guest = party && 'guest' in party ? party.guest : null;
    const breakNow = atBreak();
    if (!breakNow) joinDeclined = false;
    const wanted = !!guest?.waiting && breakNow && !joinDeclined;
    if (wanted && !joinPrompt) {
      joinPrompt = showJoinPrompt(document.body, {
        onJoin: joinPartyRace,
        onDismiss: () => {
          joinDeclined = true;
          closeJoinPrompt();
        },
      });
    } else if (!wanted && joinPrompt) {
      closeJoinPrompt();
    }
  };

  /** While in a party, everyone's status is kept up to date (cheap: only changes are sent). */
  let partyTicker = 0;
  const tickParty = () => {
    if (!party) return;
    const status = myStatus();
    if ('host' in party) party.host.setHostStatus(status);
    else party.guest.sendStatus(status);
    updateJoinPrompt();
  };

  function setParty(next: Party | null): void {
    for (const stop of partyUnlisten) stop();
    partyUnlisten = [];
    // The host's party ended mid-game: carry on alone.
    if (hosting && (!next || !('host' in next) || next.host !== hosting.host)) stopHosting(false);
    party = next;
    partySize = partyLobby()?.players.length ?? 0;
    clearInterval(partyTicker);
    if (next) partyTicker = window.setInterval(tickParty, GAME_CONFIG.net.statusIntervalMs);
    else closeJoinPrompt();
    if (next && 'host' in next) {
      partyUnlisten.push(next.host.onChange(watchPartySize));
    } else if (next) {
      const guest = next.guest;
      partyUnlisten.push(guest.onChange(watchPartySize), guest.onEnd(partyGone));
      if (!wiredGuests.has(guest)) {
        wiredGuests.add(guest);
        guest.onRace((start) => {
          if (!party || !('guest' in party) || party.guest !== guest) return;
          closeJoinPrompt();
          // Busy playing something else: sit this race out, so the others aren't kept waiting.
          if (!race && !freeToRace()) return guest.leaveRace();
          lInkDialog?.close();
          startGuestRace(guest, start);
        });
        guest.onToLobby(() => {
          if (!race) return;
          endRace();
          menu.show('fairCopy');
        });
        // Co-op Free Play (M45c): the host started a game, sent the page, or ended it.
        guest.onPlay((start) => {
          if (!party || !('guest' in party) || party.guest !== guest) return;
          closeJoinPrompt();
          // Busy playing something else: sit this one out, so the others aren't kept waiting.
          if (race || following || !freeToRace()) return guest.leavePlay();
          lInkDialog?.close();
          beginFollowing(guest, start);
        });
        guest.onPlayState((snap) => {
          if (following?.guest !== guest) return;
          if (applySnapshot(game, snap, following.last, following.pending)) following.last = snap.n;
        });
        guest.onPlayEnd(() => {
          if (following?.guest !== guest) return;
          announcer.textContent = t('coop.ended');
          endFollowing(false);
        });
      }
    }
    menu.refresh();
  }

  /** L-Ink (REQUIREMENTS §13e, §13f). Names from other devices go through the word filter, so it waits for the word pack. */
  function openLInkDialog(link: { joinCode?: string; strayAnswer?: string; answerRelayed?: boolean; ended?: GuestEnd } = {}): void {
    if (dialogOpen || game.phase !== 'ready') return;
    dialogOpen = true;
    const ended = link.ended ?? partyEnded ?? undefined;
    partyEnded = null;
    void packReady().then(({ blocklist }) => {
      lInkDialog = openLInk(document.body, {
        me: { name: players.active.name, badge: players.active.badge },
        app: APP_VERSION,
        nameFor: (sent, seat) => {
          const name = cleanChallengeName(sent);
          return name && !blocklist.blocksString(name) ? name : t('together.playerN', { n: seat });
        },
        linkFor: (kind, code) => `${location.origin}${location.pathname}#${kind}=${code}`,
        party,
        ...link,
        ended,
        onParty: (next) => setParty(next),
        onClose: () => {
          lInkDialog = null;
          dialogOpen = false;
          menu.refresh();
          // The button that opened it was just redrawn: put focus back on the new one.
          if (menu.visible && (document.activeElement === document.body || !document.activeElement))
            document.querySelector<HTMLElement>('.menu [data-id="together"]')?.focus({ preventScroll: true });
        },
      });
    });
  }

  // Reloading or closing the tab leaves the party: say goodbye so the others hear at once.
  window.addEventListener('pagehide', () => {
    if (party && 'host' in party) party.host.close();
    else party?.guest.leave();
  });

  const openSaves = () => {
    if (dialogOpen || game.phase !== 'ready') return;
    dialogOpen = true;
    openSaveData(document.body, {
      store,
      onImported: applySave,
      onErased: applySave,
      ...(canTransfer() ? { transferLink } : {}),
      app: APP_VERSION,
      onClose: () => {
        dialogOpen = false;
        menu.refresh();
      },
    });
  };

  /**
   * Switch the player's keyboard layout. A preset selection (the home row,
   * their Apprentice keys…) follows to the same preset on the new layout.
   */
  const setLayout = (id: LayoutId) => {
    if (id === store.data.layout) return;
    const from = layout();
    const to = layoutById(id, store.data.wordsLanguage);
    store.update((save) => {
      save.keys = remapSelection(from, to, save.keys, save.apprentice.unlocked, typeableAccents());
      save.layout = id;
      save.discoveries = { ...save.discoveries, changedLayout: true };
    });
    applySave();
  };

  /** Switch the player's words language; the new words start on the next page. */
  const setWordsLanguage = (lang: Language) => {
    if (lang === store.data.wordsLanguage) return;
    // The course's letter order changes with the language, so a Learn to Type selection follows it.
    const from = layout();
    const to = layoutById(store.data.layout, lang);
    store.update((save) => {
      save.keys = remapSelection(from, to, save.keys, save.apprentice.unlocked, typeableAccents());
      save.wordsLanguage = lang;
    });
    applySave();
  };

  /** The accent help card, for the player's words language, layout and computer. */
  const openAccentHelpDialog = () => {
    const wasOpen = dialogOpen;
    dialogOpen = true;
    openAccentHelp(document.body, {
      lang: store.data.wordsLanguage,
      layout: layout(),
      platform: settings.keyboardKind,
      onClose: () => {
        dialogOpen = wasOpen;
      },
    });
  };

  /** The card that opens an accent chapter; Enter starts it, Esc goes back to Contents. */
  const openAccentChapterIntro = (chapter: number) => {
    if (dialogOpen) return;
    const letters = ACCENT_CHAPTERS[store.data.wordsLanguage][chapter] ?? [];
    dialogOpen = true;
    openAccentIntro(document.body, {
      title: t('contents.accentChapter', { chapter: chapter + 1 }),
      intro: t('accents.chapterIntro'),
      startLabel: t('accents.start'),
      letters: letters.map((char) => ({ char, steps: howToType(char, layout(), settings.keyboardKind) })),
      onHelp: () => openAccentHelpDialog(),
      onClose: (start) => {
        dialogOpen = false;
        if (start) startAccentChapter(chapter);
      },
    });
  };

  /** `overCard`: opened from a chapter card's note (milestone 57b), so the page-cleared card is fine too. */
  const openSettingsDialog = (tab?: SettingsTab, overCard = false) => {
    const phaseOk = game.phase === 'ready' || game.phase === 'paused' || (overCard && game.phase === 'pageCleared');
    if (dialogOpen || !phaseOk) return;
    dialogOpen = true;
    openSettings(document.body, {
      settings,
      tab,
      onChange: (next) => {
        const redraw = next.theme !== settings.theme || next.textSize !== settings.textSize || next.motion !== settings.motion || next.screenEffects !== settings.screenEffects || next.pageWriting !== settings.pageWriting || next.holidayLooks !== settings.holidayLooks;
        const kindChanged = next.keyboardKind !== settings.keyboardKind;
        const languageChanged = next.menuLanguage !== settings.menuLanguage;
        settings = next;
        saveSettings(settings);
        if (kindChanged) applyKeyboardKind();
        if (languageChanged) {
          applyMenuLanguage();
          menu.refresh();
          renderer.rebuild();
        }
        applyColors();
        applyLayout();
        if (redraw) renderer.rebuild();
      },
      onTestSound: () => {
        sfx.unlock();
        sfx.play('page');
      },
      nudges: {
        enabled: !store.data.nudges.off,
        onToggle: (enabled) => {
          store.update((save) => {
            // Turning them back on lets the next great chapter ask straight away.
            save.nudges = { off: !enabled, wait: 0 };
          });
        },
      },
      powers: {
        ...store.data.powers,
        onToggle: (kind, on) => {
          store.update((save) => {
            save.powers[kind] = on;
            // Found by the player: never named to them after this (core/discoveries.ts).
            if (!on) save.discoveries = markUsed(save.discoveries, 'powersOff');
          });
          refreshAbilities();
        },
      },
      tips: {
        enabled: store.data.tutorials.enabled,
        onToggle: (enabled) => {
          store.update((save) => {
            save.tutorials.enabled = enabled;
          });
          refreshTips();
        },
        onReset: () => {
          store.update((save) => {
            save.tutorials = { enabled: true, seen: [] };
          });
          refreshTips();
        },
      },
      // Switching layout mid-page would change the keys under the player.
      layout: game.phase === 'ready' ? { current: store.data.layout, onPick: (id) => setLayout(id) } : undefined,
      wordsLanguage: game.phase === 'ready' ? { current: store.data.wordsLanguage, onPick: (lang) => setWordsLanguage(lang) } : undefined,
      reopen: () => openSettingsDialog(),
      forgiving:
        accentedLetters(store.data.wordsLanguage).length > 0
          ? {
              enabled: store.data.accents.forgiving,
              onToggle: (enabled) => {
                store.update((save) => {
                  save.accents.forgiving = enabled;
                });
                game.forgivingAccents = enabled;
                if (game.phase === 'ready') setContent(game, contentFor(store.data.keys));
              },
            }
          : undefined,
      onClose: () => {
        dialogOpen = false;
        // A power switched off there counts as found, so the menu's "Did you know?" line may change.
        if (game.phase === 'ready') menu.refresh();
      },
    });
  };

  const openVocab = withWords(() => {
    if (dialogOpen || game.phase !== 'ready') return;
    vocabDictionary ??= new Map(words().words.map((entry) => [entry.word, entry.tier]));
    dialogOpen = true;
    /** Rebuild content so word pages pick up list changes. */
    const refresh = () => setContent(game, contentFor(store.data.keys));
    openWordLists(document.body, {
      lists: store.data.vocab,
      lang: store.data.wordsLanguage,
      dictionary: vocabDictionary,
      blocklist: words().blocklist,
      countFitting: (words) =>
        countTypeableWords(
          words.map((word) => ({ word, tier: 0 })),
          store.data.keys,
        ),
      onAdd: (list) => {
        store.update((save) => {
          save.vocab.push(list);
        });
        refresh();
      },
      onToggle: (id, enabled) => {
        store.update((save) => {
          const list = save.vocab.find((l) => l.id === id);
          if (list) list.enabled = enabled;
        });
        refresh();
      },
      onDelete: (id) => {
        store.update((save) => {
          save.vocab = save.vocab.filter((l) => l.id !== id);
        });
        refresh();
      },
      onClose: () => {
        dialogOpen = false;
      },
    });
  });

  /** Use a key set for Practice and remember it. */
  const useKeys = (keys: readonly string[]) => {
    setContent(game, contentFor(keys));
    store.update((save) => {
      save.keys = [...keys];
    });
  };

  /** Pause menu in an Apprentice chapter: leave it and practice its keys in Free Play, at Free Play's own difficulty. */
  const practiceChapterKeys = () => {
    if (game.phase !== 'paused' || game.mode !== 'apprentice') return;
    const keys = apprenticeKeys(game.layout, game.page.chapter);
    quitToMenu(game);
    useKeys(keys);
    refreshAbilities(store.data.difficulty);
    startPractice(game, store.data.difficulty);
    loop.reset();
  };

  /** "Level 5 · Apprentice chapter 4"-style summaries of each player, read from their saves. */
  const playerDetails = new Map<string, string>();
  const describePlayer = (save: Readonly<SaveData>) => {
    const level = levelForInk(save.profile.ink);
    return t('players.detail', {
      rank: t(`rank.${rankForLevel(level)}` as MessageKey),
      level,
      chapter: Math.max(1, Math.min(save.apprentice.unlocked, APPRENTICE_CHAPTERS)),
    });
  };
  const refreshPlayerDetails = async () => {
    for (const p of players.list.players) {
      if (p.id === players.active.id) continue;
      try {
        const raw = await backend.load(saveKeyFor(p.id));
        const save = raw === undefined ? defaultSave() : migrate(raw);
        playerDetails.set(p.id, describePlayer(save));
      } catch {
        playerDetails.delete(p.id);
      }
    }
    menu.refresh();
  };

  /** Switch to another player: their save, keys, difficulty and desk. */
  const switchPlayer = async (id: string) => {
    if (dialogOpen || game.phase !== 'ready') return;
    if (id !== players.active.id) {
      await store.switchTo(saveKeyFor(id));
      await players.setActive(id);
      reward = { ink: 0, levelUp: null, unlocked: [], items: [] };
      applySave();
      renderer.rebuild();
      void refreshPlayerDetails();
    }
    menu.show('title');
  };

  /** Release notes: after an update, or from the About page. */
  const openWhatsNew = (
    releases: readonly Release[],
    earlier: readonly Release[],
    groups: readonly ReleaseGroup[],
    afterUpdate: boolean,
  ) => {
    if (dialogOpen || (game.phase !== 'ready' && game.phase !== 'paused')) return;
    dialogOpen = true;
    openWhatsNewDialog(document.body, {
      releases,
      earlier,
      groups,
      afterUpdate,
      onClose: () => {
        dialogOpen = false;
      },
    });
  };

  const savePlayer = async (id: string | null, name: string, badge: Player['badge']) => {
    if (!cleanName(name)) return false;
    if (id === null) {
      const added = await players.add(name, badge);
      if (!added) return false;
      // A new player gets the same welcome as a first visit, from the keyboard step
      // (they just picked a name and ink), starting from this device's keyboard.
      const setup = { layout: store.data.layout, wordsLanguage: store.data.wordsLanguage };
      await switchPlayer(added.id);
      showWelcome(() => {}, { skipName: true, ...setup });
    } else {
      await players.edit(id, name, badge);
    }
    void refreshPlayerDetails();
    return true;
  };

  const deletePlayer = async (id: string) => {
    if (dialogOpen || game.phase !== 'ready') return;
    if (id === players.active.id) {
      // Move to someone else first, so the deleted save isn't written again.
      const next = players.list.players.find((p) => p.id !== id);
      if (!next) return;
      await store.switchTo(saveKeyFor(next.id));
      await players.setActive(next.id);
      applySave();
      renderer.rebuild();
    }
    await players.remove(id);
    playerDetails.delete(id);
    menu.refresh();
  };

  const goToMenu = () => {
    // A guest leaving co-op (M45c); a host leaving takes everyone back to their menu.
    if (following) return endFollowing(true);
    if (hosting) stopHosting(true);
    // Left part way (not from an ending's card, nor from a chapter's new-keys card before playing).
    // A run left before a single key was typed isn't one worth counting.
    const leftPartWay = game.phase !== 'ready' && game.phase !== 'intro' && game.phase !== 'gameOver' && game.phase !== 'notebookComplete';
    // Co-op runs aren't solo runs, so they stay out of the run log (M43).
    if (leftPartWay && !game.coop && game.stats.correct + game.stats.errors > 0) logRun('quit');
    const wasDaily = game.mode === 'daily';
    const wasAccents = game.mode === 'accents';
    // Leaving the day's Daily Page part way still uses up its one go.
    if (wasDaily) finishDaily(false);
    quitToMenu(game);
    loop.reset();
    void store.flush();
    if (wasDaily && game.challenge === null) menu.show('daily');
    // After an accent chapter, back to the Contents page, where the next one may have opened.
    if (wasAccents) menu.show('contents');
    game.challenge = null;
  };

  // The HUD's Pause button (M44), as Escape does mid-page.
  actions.pause = () =>
    after(() => {
      // A guest can't pause everyone's page: Pause offers to leave instead (M45c).
      if (following) return confirmLeaveCoop();
      if (game.phase !== 'playing') return;
      togglePause(game);
      loop.reset();
    });

  // Game-over card links.
  /**
   * The chapter card's note on a hidden feature (milestone 57b): powers are
   * switched over the card; a layout is picked from the menu (the next page is
   * already saved), since a page's keys can't change under it.
   */
  const openDiscovery = () => {
    const id = cardNote;
    if (!id || game.phase !== 'pageCleared') return;
    if (id === 'powersOff') {
      openSettingsDialog('help', true);
    } else {
      goToMenu();
      openAnotherLayoutCard();
    }
  };

  /** "Tell us what you think" (milestone 58): from About. Only links; the game sends nothing. */
  const openFeedbackCard = () => {
    if (dialogOpen || game.phase !== 'ready') return;
    dialogOpen = true;
    // Found it: the menu never needs to ask (core/feedbackAsk.ts).
    store.update((save) => (save.feedbackAsk = markAsked(save.feedbackAsk, 'week')));
    openFeedback(document.body, {
      facts: { version: APP_VERSION, layout: store.data.layout, lang: store.data.wordsLanguage, platform: settings.keyboardKind },
      runsText: () => (store.data.runLog.length > 0 ? runLogText(store.data.runLog, APP_VERSION) : null),
      onClose: () => {
        dialogOpen = false;
        menu.refresh();
      },
    });
  };

  /** The website's feedback page, written for grown-ups (the course's last card asks a grown-up). */
  const openFeedbackPage = () => {
    window.open(`${import.meta.env.BASE_URL}feedback/`, '_blank', 'noopener');
  };

  /** "Learn another layout" (milestone 57c): pick one and make a player for it. Only from the menu. */
  const openAnotherLayoutCard = () => {
    if (dialogOpen || game.phase !== 'ready') return;
    dialogOpen = true;
    const taken = players.list.players.map((p) => p.name);
    openAnotherLayout(document.body, {
      current: store.data.layout,
      lang: store.data.wordsLanguage,
      platform: settings.keyboardKind,
      playerName: (id) => layoutPlayerName(players.active.name, t(`layout.${id}` as MessageKey), taken),
      onMake: (id) => void makeLayoutPlayer(id),
      onClose: () => {
        dialogOpen = false;
        menu.refresh();
      },
    });
  };

  /**
   * A player for learning `layoutId`: "Sam · Dvorak", with the same words
   * language, tips seen and power switches, starting Learn to Type at chapter 1.
   * The player's own save is left as it is (it only notes the feature as used).
   */
  const makeLayoutPlayer = async (layoutId: LayoutId) => {
    const layoutName = t(`layout.${layoutId}` as MessageKey);
    const name = layoutPlayerName(players.active.name, layoutName, players.list.players.map((p) => p.name));
    store.update((save) => {
      save.discoveries = markUsed(save.discoveries, 'anotherLayout');
    });
    const carry = {
      wordsLanguage: store.data.wordsLanguage,
      tutorials: structuredClone(store.data.tutorials),
      powers: { ...store.data.powers },
    };
    const added = await players.add(name, players.active.badge);
    if (!added) {
      showNoteToast(document.body, t('anotherLayout.full.title'), t('anotherLayout.full.body'));
      menu.refresh();
      return;
    }
    await switchPlayer(added.id);
    store.update((save) => {
      save.wordsLanguage = carry.wordsLanguage;
      save.tutorials = carry.tutorials;
      save.powers = carry.powers;
      save.discoveries = markUsed(save.discoveries, 'anotherLayout');
    });
    applySave();
    // The keys follow to the new layout the way a switch in Settings does.
    setLayout(layoutId);
    menu.refresh();
    void refreshPlayerDetails();
    showNoteToast(document.body, t('anotherLayout.made.title', { name }), t('anotherLayout.made.body', { layout: layoutName }));
  };

  actions.onLink = (id) =>
    after(() => {
      if (id === 'discovery') {
        openDiscovery();
      } else if (id === 'feedback') {
        openFeedbackPage();
      } else if (id === 'retry') {
        retryAfterLoss(game);
        loop.reset();
      } else {
        goToMenu();
      }
    });

  /** Fair Copy, the typing-speed test, while it's open (it owns the keyboard then). */
  let fairCopy: FairCopySession | null = null;
  /**
   * A deck of passages per words language, so each deals every passage before
   * repeating; the ones not copied out yet come first (milestone 46).
   */
  const passageDecks = new Map<Language, PassageDeck>();
  const passageDeck = () => {
    const lang = store.data.wordsLanguage;
    let deck = passageDecks.get(lang);
    if (!deck) {
      const played = (id: string) => store.data.fairCopy.copied.includes(id);
      passageDecks.set(lang, (deck = new PassageDeck(Math.random, PASSAGES.filter((p) => p.lang === lang), played)));
    }
    return deck;
  };
  /** The last whole passage typed, so the passage list opens on it. */
  let lastPassageId: string | null = null;
  // ---- Ink Race (M36) ----------------------------------------------------

  let race: RaceSession | null = null;
  /** Guests whose race and lobby news main.ts already listens to (once per connection). */
  const wiredGuests = new WeakSet<GuestGame>();

  const raceLanes = (lobby: Lobby, ids: readonly string[], you: string): RaceLane[] =>
    ids.flatMap((id) => {
      const p = lobby.players.find((pl) => pl.id === id);
      return p ? [{ id, name: p.name, badge: p.badge, you: id === you }] : [];
    });

  const endRace = () => {
    race?.destroy();
    race = null;
  };

  type RaceStartOptions = Omit<RaceSessionOptions, 'forgiving' | 'reducedMotion' | 'cosmetics' | 'season' | 'announce' | 'onEvents'>;
  const openRace = (options: RaceStartOptions) => {
    endRace();
    menu.hide();
    race = new RaceSession(renderer.app, {
      ...options,
      // Accents not on this player's own keyboard can be typed plainly, so nobody gets stuck mid-race.
      forgiving: store.data.accents.forgiving || options.passages.some((p) => needsForgiving(p.text, layout(), settings.keyboardKind)),
      reducedMotion: reducedMotion(settings, prefersReducedMotion()),
      cosmetics: cosmetics(),
      season: season(),
      announce: (text) => (announcer.textContent = text),
      onEvents: (events) => {
        if (events.includes('finished')) sfx.play('page');
        else if (events.includes('error') || events.includes('blocked')) sfx.play('error');
        else if (events.includes('correct')) sfx.play('key');
      },
    });
    if (import.meta.env.DEV) (window as unknown as { race: unknown }).race = race.devHelpers();
  };

  /**
   * The host started a Speed Test together (M45) from the Speed Test menu, or
   * again from the card: `seconds` for a timed test, or one passage (`passage`,
   * or the next from their words language).
   */
  function startHostRace(host: HostGame, seconds: number | null, passage?: Passage): void {
    const lang = store.data.wordsLanguage;
    const test: RaceTest =
      seconds === null ? { kind: 'passage', passageId: (passage ?? passageDeck().next()).id } : { kind: 'timed', seconds, seed: Math.floor(Math.random() * 2 ** 31) };
    const passages = racePassages(test, lang);
    if (!passages) return;
    const started = host.startRace(test, lang, [...chainPassages(passages).text].length);
    host.clearRaceListeners();
    openRace({
      test,
      passages,
      lanes: raceLanes(host.lobby, started.racers.map((r) => r.id), 'host'),
      you: 'host',
      startAt: started.startAt,
      isHost: true,
      sendProgress: (at, ms) => host.hostProgress(at, ms),
      sendFinish: (result, at) => host.hostFinish(result, at),
      onAgain: () => startHostRace(host, seconds),
      onLobby: () => {
        host.toLobby();
        endRace();
        menu.show('fairCopy');
      },
    });
    host.onRace((r, over) => race?.setStandings(r.racers, over));
  }

  // ---- Co-op Free Play over L-Ink (M45c) ---------------------------------

  /** The co-op game this tab hosts: snapshots go out on a timer, with what happened since the last. */
  let hosting: { host: HostGame; timer: number; n: number; acks: Map<string, number>; events: GameEvent[] } | null = null;
  /** The co-op game this tab follows as a guest: the last snapshot shown and the keys the host hasn't applied yet. */
  let following: { guest: GuestGame; last: number; seq: number; pending: PlayKey[] } | null = null;

  /** The host picked With party in the Free Play menu: start now, or ask how if someone's busy. */
  function startPartyFreePlay(): void {
    const host = party && 'host' in party ? party.host : null;
    if (!host) return after(actions.start);
    startTogether(document.body, host, {
      start: () => beginHosting(host),
      alone: () => after(actions.start),
      onDialog: (open) => (dialogOpen = open),
    });
  }

  function beginHosting(host: HostGame): void {
    const players = host.lobby.players.map(({ id, name, badge }) => ({ id, name, badge }));
    const [me, ...guests] = players;
    if (!me || guests.length === 0) return after(actions.start);
    setCoop(game, me, guests);
    host.clearPlayListeners();
    const acks = new Map<string, number>();
    host.onPlayKey((id, key) => {
      if (!game.coop?.teammates.some((m) => m.id === id)) return;
      if ('ch' in key) typeCharAs(game, id, key.ch);
      else if ('edit' in key) editKeyAs(game, id, key.edit);
      else releaseLockAs(game, id);
      acks.set(id, key.seq);
    });
    host.onLeftPlay((id) => {
      removeTeammate(game, id);
      // Everyone else left: the game carries on alone.
      if (!game.coop) stopHosting(false);
    });
    // The Snob is solo only (core/config.ts partyDifficulty).
    game.selectedDifficulty = partyDifficulty(game.selectedDifficulty);
    host.startPlay(game.selectedDifficulty, players);
    const state = { host, n: 0, acks, events: [] as GameEvent[], timer: 0 };
    state.timer = window.setInterval(() => {
      host.sendPlayState(makeSnapshot(game, ++state.n, acks, state.events));
      state.events = [];
    }, GAME_CONFIG.coop.snapshotMs);
    hosting = state;
    after(actions.start);
  }

  /** The host stops running a co-op game; `tell`: guests go back to their menus. */
  function stopHosting(tell: boolean): void {
    if (!hosting) return;
    clearInterval(hosting.timer);
    if (tell) hosting.host.endPlay();
    hosting.host.clearPlayListeners();
    hosting = null;
    game.coop = null;
  }

  /** A guest joins the host's co-op game: its world now only follows the host's snapshots. */
  function beginFollowing(guest: GuestGame, start: PlayStart): void {
    const me = start.players.find((p) => p.id === guest.you);
    if (!me) return guest.leavePlay();
    quitToMenu(game);
    followerCoop(game, me, start.players);
    game.difficulty = start.difficulty;
    game.mode = 'practice';
    following = { guest, last: 0, seq: 0, pending: [] };
    menu.hide();
    loop.reset();
  }

  /** A guest's co-op game ends: they left (`tell` the host), or the host ended it. */
  function endFollowing(tell: boolean): void {
    if (!following) return;
    if (tell) following.guest.leavePlay();
    following = null;
    game.coop = null;
    quitToMenu(game);
    loop.reset();
    menu.show('title');
  }

  /** A guest's key: sent to the host, and its letter inked in at once. */
  function sendCoopKey(key: { ch: string } | { edit: 'backspace' } | { tab: true }): void {
    if (!following || game.phase !== 'playing') return;
    const numbered = { seq: ++following.seq, ...key } as PlayKey;
    if ('ch' in numbered) {
      following.pending.push(numbered);
      predictKey(game, numbered.ch);
    }
    following.guest.sendKey(numbered);
  }

  /** A guest's Pause (or Esc): the page goes on for everyone, so it asks before leaving. */
  function confirmLeaveCoop(): void {
    if (!following || dialogOpen) return;
    dialogOpen = true;
    openChoiceDialog(document.body, {
      title: t('coop.leaveTitle'),
      lines: [t('coop.leaveLine')],
      choices: [
        { id: 'coop-leave', label: t('coop.leave'), onPick: () => endFollowing(true) },
        { id: 'coop-stay', label: t('coop.stay'), primary: true, onPick: () => {} },
      ],
      escapeId: 'coop-stay',
      onClose: () => (dialogOpen = false),
    });
  }

  /**
   * The host picked With party in the Speed Test menu (M45): start now, or
   * ask how to start if a guest is busy (ui/partyStart.ts). With everyone
   * gone, it's the solo test.
   */
  function startPartyTest(seconds: number | null, passage?: Passage): void {
    const host = party && 'host' in party ? party.host : null;
    if (!host) return startFairCopy(seconds, passage);
    startTogether(document.body, host, {
      start: () => startHostRace(host, seconds, passage),
      alone: () => startFairCopy(seconds, passage),
      onDialog: (open) => (dialogOpen = open),
    });
  }

  /** The host started a Speed Test together (from the Speed Test menu, or again from the card). */
  function startGuestRace(guest: GuestGame, start: RaceStart): void {
    const passages = racePassages(start.test, start.lang);
    if (!passages || !guest.lobby || !guest.you) {
      guest.leaveRace();
      return;
    }
    guest.clearRaceListeners();
    openRace({
      test: start.test,
      passages,
      lanes: raceLanes(guest.lobby, start.ids, guest.you),
      you: guest.you,
      startAt: start.startAt,
      isHost: false,
      sendProgress: (at, ms) => guest.sendProgress(at, ms),
      sendFinish: (result, at) => guest.sendFinish(result, at),
      onLobby: () => {
        guest.leaveRace();
        endRace();
        menu.show('fairCopy');
      },
    });
    guest.onStandings((racers, over) => race?.setStandings(racers, over));
  }

  /**
   * Type A few lines with the keys up to `chapter` (milestone 50, core/fewLines.ts),
   * like the Speed Test. A page written earns ink for its stars and counts a
   * visit, so the next one shows new phrases. `practice`: opened from Contents
   * (50d), so its buttons say Back. `onDone` runs once it's written or left.
   */
  const writeFewLines = (chapter: number, practice: boolean, onDone: () => void) => {
    const visitKey = fewLinesKey(store.data.wordsLanguage, layout().id, chapter);
    const lines = fewLinesPhrases(words().phrases, layout(), chapter, store.data.fewLines[visitKey] ?? 0, store.data.wordsLanguage);
    if (lines === null) return onDone();
    fairCopy?.destroy();
    const finish = () => {
      fairCopy?.destroy();
      fairCopy = null;
      onDone();
    };
    fairCopy = new FairCopySession(renderer.app, {
      mode: null,
      deck: passageDeck(),
      reducedMotion: reducedMotion(settings, prefersReducedMotion()),
      cosmetics: cosmetics(),
      season: season(),
      onExit: finish,
      announce: (line) => (announcer.textContent = line),
      onEvents: (events) => {
        if (events.includes('finished')) sfx.play('page');
        else if (events.includes('error')) sfx.play('error');
        else if (events.includes('correct')) sfx.play('key');
      },
      fewLines: {
        phrases: lines,
        lang: store.data.wordsLanguage,
        practice,
        enter: fewLinesEnter(chapter),
        onDone: (result) => {
          const stars = beginnerStars({ correct: result.correct, errors: result.errors, leaks: 0 });
          store.update((save) => {
            save.fewLines[visitKey] = (save.fewLines[visitKey] ?? 0) + 1;
            reward = earnInk(save, inkForPage(0, stars));
          });
          finish();
          showUnlocks();
        },
      },
    });
    menu.hide();
    if (import.meta.env.DEV) (window as unknown as { fairCopy: unknown }).fairCopy = fairCopy.devHelpers();
  };

  /**
   * Between Learn to Type chapters: a card offers A few lines after `chapter`
   * (every few chapters, core/fewLines.ts hasFewLines): Write it, or a quiet
   * Skip. `onDone` runs once it's written, skipped or left.
   */
  const offerFewLines = (chapter: number, onDone: () => void) => {
    if (!hasFewLines(words().phrases, layout(), chapter)) return onDone();
    dialogOpen = true;
    openChoiceDialog(document.body, {
      emoji: '✍️',
      title: t('fewLines.offer.title'),
      lines: [t('fewLines.offer.body')],
      choices: [{ id: 'fewLines-write', label: t('fewLines.offer.write'), primary: true, onPick: () => writeFewLines(chapter, false, onDone) }],
      footer: { id: 'fewLines-skip', label: t('fewLines.offer.skip'), onPick: onDone },
      escapeId: 'fewLines-skip',
      onClose: () => (dialogOpen = false),
    });
  };

  /**
   * A Learn to Type unit's last chapter is cleared (milestone 54): a card with
   * its sticker and the unit that comes next, before that unit's first chapter.
   * The Finales' units end on the Finale's own card instead.
   */
  const showUnitFinished = (chapter: number, onDone: () => void) => {
    const index = unitIndexOf(chapter);
    const unit = COURSE_UNITS[index]!;
    const next = COURSE_UNITS[index + 1];
    const sticker = STICKERS.find((s) => s.id === UNIT_STICKERS[unit.id])!;
    dialogOpen = true;
    openChoiceDialog(document.body, {
      emoji: sticker.emoji,
      title: t('unit.finished.title', { unit: index + 1 }),
      lines: [
        t('unit.finished.sticker', { name: t(`unit.${unit.id}` as MessageKey), sticker: stickerName(sticker.id) }),
        ...(next ? [t('unit.finished.next', { unit: index + 2, name: t(`unit.${next.id}` as MessageKey) })] : []),
      ],
      choices: [{ id: 'unit-next', label: t('unit.finished.go'), primary: true, onPick: onDone }],
      onClose: () => (dialogOpen = false),
    });
  };

  const startFairCopy = (seconds: number | null, first?: Passage, firstWithGhost = false) => {
    fairCopy?.destroy();
    fairCopy = new FairCopySession(renderer.app, {
      mode: seconds,
      deck: passageDeck(),
      first,
      firstWithGhost,
      // Your saved best on this passage, or in this timed test, is the ghost (milestone 46).
      ghost: (passage) =>
        savedPace(passage ? store.data.fairCopy.passages[passage.id] : store.data.fairCopy.best[fairCopyKey(seconds, store.data.wordsLanguage)], passage ? null : seconds),
      onChoose: () => {
        fairCopy?.destroy();
        fairCopy = null;
        menu.show('passages');
      },
      reducedMotion: reducedMotion(settings, prefersReducedMotion()),
      cosmetics: cosmetics(),
      season: season(),
      onExit: () => {
        fairCopy?.destroy();
        fairCopy = null;
        menu.show('fairCopy');
      },
      announce: (text) => (announcer.textContent = text),
      onFinished: (r, mode, passageId) => {
        let record: { previous: number | null; isNew: boolean; steady: { wpm: number; runs: number } | null } = { previous: null, isNew: false, steady: null };
        store.update((save) => {
          const { previous, isNew, steady } = recordFairCopy(save, mode, r, new Date(), passageId, save.wordsLanguage);
          if (passageId !== null) lastPassageId = passageId;
          record = { previous: previous?.wpm ?? null, isNew, steady };
        });
        giveStickers({ fairCopy: { seconds: mode, netWpm: r.netWpm, typed: r.typed, errors: r.errors, mistakesLeft: r.mistakesLeft } });
        return record;
      },
      onEvents: (events) => {
        if (events.includes('finished')) sfx.play('page');
        else if (events.includes('error')) sfx.play('error');
        else if (events.includes('correct')) sfx.play('key');
      },
    });
    menu.hide();
    if (import.meta.env.DEV) (window as unknown as { fairCopy: unknown }).fairCopy = fairCopy.devHelpers();
  };

  /** The main menu's "Did you know?" feature, if one fits now (core/discoveries.ts). */
  const menuDiscoveryNow = (): DiscoveryId | null => {
    if (game.phase !== 'ready') return null;
    const reached = store.data.records.furthestChapter;
    return menuDiscovery(
      {
        tips: store.data.tutorials.enabled,
        powersOn: store.data.powers.passive || store.data.powers.triggered,
        courseFinished: store.data.apprentice.finished,
        playedHard: (reached.hard ?? 0) > 0 || (reached.expert ?? 0) > 0,
        playedExpert: (reached.expert ?? 0) > 0,
      },
      store.data.discoveries,
    );
  };

  const menu = new Menu(document.body, {
    discovery: () => menuDiscoveryNow(),
    feedbackAsk: () =>
      game.phase === 'ready' &&
      menuAsk({ tips: store.data.tutorials.enabled, solo: !hosting && !following, otherLine: menuDiscoveryNow() !== null }, store.data.feedbackAsk),
    onFeedbackAsk: () => {
      openFeedbackCard();
      menu.refresh();
    },
    onDismissFeedbackAsk: () => {
      store.update((save) => (save.feedbackAsk = markAsked(save.feedbackAsk, 'week')));
      menu.refresh();
    },
    onDiscovery: (id) => {
      store.update((save) => {
        save.discoveries = markNamed(save.discoveries, id);
      });
      menu.refresh();
      if (id === 'powersOff') openSettingsDialog('help');
      else if (id === 'anotherLayout') openAnotherLayoutCard();
      else openSettingsDialog('language');
    },
    onDismissDiscovery: (id) => {
      store.update((save) => {
        save.discoveries = markNamed(save.discoveries, id);
      });
      menu.refresh();
    },
    continueDetail: () => {
      const saved = store.data.notebook;
      if (!saved) return null;
      // Learn to Type never names its level.
      return saved.mode === 'apprentice'
        ? t('menu.continueDetailCourse', { mode: t('menu.apprentice'), chapter: saved.chapter + 1, page: saved.page + 1 })
        : t('menu.continueDetail', {
            mode: t('menu.practice'),
            difficulty: difficultyLabel(saved.difficulty),
            chapter: saved.chapter + 1,
            page: saved.page + 1,
          });
    },
    keysSummary: () => `${describeKeys(store.data.keys)} · ${t('menu.keyCount', { count: store.data.keys.length })}`,
    portrait: (id) => renderer.portrait(id),
    handsPicture: () => {
      const keys = store.data.keys;
      if (keys.length === 0) return null;
      return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(themedHandsArt(layout(), keys, { redPen: false, hands: false }).svg)}`;
    },
    apprenticeDetail: () => {
      const { earned, max } = totalStars(store.data.apprentice.stars);
      // "Complete" once the whole course is done, part two included (milestone 53).
      return store.data.apprentice.finished
        ? t('menu.apprenticeDone', { earned, max })
        : t('menu.apprenticeDetail', { chapter: store.data.apprentice.unlocked, total: APPRENTICE_CHAPTERS, earned, max });
    },
    chapters: () =>
      lessonsFor(layout()).map((lesson, chapter) => {
        // Finished: the next chapter is open, the letters are done, or the course is.
        const done =
          chapter + 1 < store.data.apprentice.unlocked ||
          (store.data.apprentice.completed && chapter <= LAST_LETTER_CHAPTER) ||
          store.data.apprentice.finished;
        return {
          chapter,
          newKeys: lesson.newKeys.map(keyLabel).join(' '),
          topic: CHAPTER_TOPIC_LABELS[chapterTopic(chapter)] ? t(CHAPTER_TOPIC_LABELS[chapterTopic(chapter)]!) : undefined,
          stars: chapterStars(store.data.apprentice.stars, chapter),
          locked: chapter >= store.data.apprentice.unlocked,
          best: (() => {
            const best = chapterBest(store.data, 'any', chapter, apprenticePlan(chapter).length);
            return best === null ? null : t('contents.best', { score: formatNumber(best) });
          })(),
          done,
          // Where the notebook in progress left off, so the player sees their place is kept (milestone 55).
          atPage: store.data.notebook && resumesChapter(store.data.notebook, chapter) && store.data.notebook.page > 0
            ? { page: store.data.notebook.page + 1, pages: apprenticePlan(chapter).length }
            : null,
          // With enough phrases for A few lines with its keys.
          fewLines: done && canPractiseFewLines(words().phrases, layout(), chapter),
        };
      }),
    onStartApprentice: (chapter) => after(() => openChapter(chapter)),
    onFewLines: (chapter) => writeFewLines(chapter, true, () => menu.openUnit(unitIndexOf(chapter))),
    accentChapters: () => {
      const lang = store.data.wordsLanguage;
      const stars = store.data.apprentice.accentStars[lang] ?? [];
      // They open once every letter is learned (in development, `?accents=open` opens them).
      const open = store.data.apprentice.completed || (import.meta.env.DEV && new URLSearchParams(location.search).get('accents') === 'open');
      return ACCENT_CHAPTERS[lang].map((letters, chapter) => ({
        chapter,
        letters: letters.join(' '),
        stars: { earned: stars[chapter] ?? 0, max: 3 * GAME_CONFIG.accents.plan.length },
        locked: !open || (chapter > 0 && !(stars[chapter - 1] ?? 0)),
      }));
    },
    onStartAccents: (chapter) => openAccentChapterIntro(chapter),
    onAccentHelp: () => openAccentHelpDialog(),
    rankLine: () => {
      const { level, into, needed } = levelProgress(store.data.profile.ink);
      return t('menu.rank', { rank: t(`rank.${rankForLevel(level)}` as MessageKey), level, into, needed });
    },
    levelFraction: () => {
      const { into, needed } = levelProgress(store.data.profile.ink);
      return needed > 0 ? into / needed : 1;
    },
    level: () => levelForInk(store.data.profile.ink),
    stickers: () => Object.keys(store.data.stickers.earned),
    cosmetics: () => store.data.profile.cosmetics,
    onEquip: (slot, item) => equip(slot, item),
    wearCalendar: () => store.data.profile.wearCalendar,
    onWearCalendar: (on) => {
      store.update((save) => {
        save.profile.wearCalendar = on;
      });
      renderer.rebuild({ keepCard: true });
    },
    calendarLook: () => calendarSeason,
    lookDate: () => today,
    bestLine: (d) => {
      const best = store.data.records.bestScore[d];
      return best
        ? t('menu.best', { difficulty: difficultyLabel(d), score: formatNumber(best), chapter: store.data.records.furthestChapter[d] ?? 1 })
        : null;
    },
    pauseSummary: () =>
      t('overlay.stats', {
        score: formatNumber(game.pageStats.score),
        wpm: formatNumber(Math.round(wpm(game.pageStats))),
        accuracy: formatNumber(Math.round(accuracy(game.pageStats) * 100)),
      }),
    selectedDifficulty: () => game.selectedDifficulty,
    difficulties: () => game.pickable,
    onSelectDifficulty: (d) => selectDifficulty(game, d),
    onContinue: () => after(continueSaved),
    onStart: (together) => (together ? startPartyFreePlay() : after(actions.start)),
    onKeys: () => openKeys(),
    onWordLists: () => openVocab(),
    onSettings: () => openSettingsDialog(),
    onLanguage: () => openSettingsDialog('language'),
    onSaveData: () => openSaves(),
    onLInk: () => openLInkDialog(),
    party: () => {
      const lobby = partyLobby();
      return party && lobby ? { size: lobby.players.length, host: 'host' in party } : null;
    },
    onResume: () =>
      after(() => {
        if (game.phase === 'paused') togglePause(game);
        loop.reset();
      }),
    onRestart: () =>
      after(() => {
        restartPage(game);
        loop.reset();
      }),
    onQuit: () => after(goToMenu),
    canPracticeChapterKeys: () => game.phase === 'paused' && game.mode === 'apprentice',
    onPracticeChapterKeys: () => after(practiceChapterKeys),
    apprenticeKeysChapter: apprenticeChapter,
    onUseApprenticeKeys: () => useKeys(myApprenticePreset().chars),
    players: () =>
      players.list.players.map((p) => ({
        ...p,
        active: p.id === players.active.id,
        detail: p.id === players.active.id ? describePlayer(store.data) : (playerDetails.get(p.id) ?? ''),
      })),
    activePlayer: () => players.active,
    canAddPlayer: () => players.canAdd,
    onChoosePlayer: (id) => void switchPlayer(id),
    onSavePlayer: savePlayer,
    onDeletePlayer: (id) => void deletePlayer(id),
    appVersion: () => APP_VERSION,
    daily: () => {
      const id = dailyId(new Date());
      const d = store.data.daily;
      const result = d.results[id];
      const streak = currentStreak(d, id);
      return {
        id,
        played: result !== undefined,
        status: !result
          ? t('daily.notPlayed')
          : result.finished
            ? t('daily.result', { score: formatNumber(result.score), wpm: result.wpm, accuracy: result.accuracy })
            : t('daily.resultOut', { score: formatNumber(result.score), page: result.grades.length + 1, pages: DAILY_PAGES }),
        streak,
        week: streakWeek(new Date(), new Set(Object.keys(d.results).map(Number))),
        pages: result ? dailyPages(result.grades) : null,
        record:
          d.lastId === null
            ? t('daily.recordNone')
            : t('daily.record', { bestStreak: d.bestStreak, best: formatNumber(d.best) }),
        shareText: dailyShareText(),
      };
    },
    dailyDetail: () => {
      const id = dailyId(new Date());
      const result = store.data.daily.results[id];
      return result ? t('menu.dailyDone', { id, score: formatNumber(result.score) }) : t('menu.dailyNew', { id });
    },
    onPlayDaily: () => after(() => playDaily()),
    // The passages' accented letters get their briefing first, if they haven't been taught.
    onFairCopy: (seconds, together) => {
      if (together) return startPartyTest(seconds);
      briefAccents(
        PASSAGES.filter((p) => p.lang === store.data.wordsLanguage).flatMap((p) => [...p.text]),
        () => startFairCopy(seconds),
      );
    },
    passages: () => {
      const lang = store.data.wordsLanguage;
      const { passages: bests, copied } = store.data.fairCopy;
      const list = PASSAGES.filter((p) => p.lang === lang);
      const focusId =
        (lastPassageId && list.some((p) => p.id === lastPassageId) ? lastPassageId : null) ?? list.find((p) => !copied.includes(p.id))?.id ?? list[0]?.id;
      return list.map((p) => ({
        id: p.id,
        title: p.title,
        author: p.author,
        words: p.text.split(/\s+/).filter(Boolean).length,
        best: bests[p.id]?.wpm ?? null,
        copied: copied.includes(p.id),
        focus: p.id === focusId,
      }));
    },
    onPassage: (id, ghost, together) => {
      const passage = PASSAGES.find((p) => p.id === id);
      if (!passage) return;
      if (together) return startPartyTest(null, passage);
      briefAccents([...passage.text], () => startFairCopy(null, passage, ghost));
    },
    fairCopyBest: (seconds) => {
      const key = fairCopyKey(seconds, store.data.wordsLanguage);
      const best = store.data.fairCopy.best[key];
      if (!best) return null;
      const steady = steadyWpm(store.data.fairCopy.recent[key] ?? []);
      const bestText = t('fairCopyMenu.best', { wpm: formatNumber(Math.round(best.wpm)) });
      return steady === null ? bestText : `${bestText} · ${t('fairCopyMenu.steady', { wpm: formatNumber(Math.round(steady)) })}`;
    },
    dailySigned: () => signDaily,
    signName: () => cleanChallengeName(players.active.name),
    onSignDaily: (on) => {
      signDaily = on;
    },
    challenge: () => {
      const c = pendingChallenge;
      if (!c) return null;
      const today = dailyId(new Date());
      return {
        id: c.daily,
        name: c.name,
        score: formatNumber(c.score),
        pages: dailyPages(c.grades),
        counts: c.daily === today && store.data.daily.results[today] === undefined,
        daysAgo: today - c.daily,
        otherLayout: c.layout === store.data.layout ? null : t(`layout.${c.layout}` as MessageKey),
        otherWords: c.words === store.data.wordsLanguage ? null : LANGUAGE_NAMES[c.words],
        myWords: LANGUAGE_NAMES[store.data.wordsLanguage],
        myLayout: t(`layout.${store.data.layout}` as MessageKey),
      };
    },
    onTakeChallenge: () =>
      after(() => {
        const c = pendingChallenge;
        pendingChallenge = null;
        if (c) playDaily(c);
      }),
    onDismissChallenge: () => {
      pendingChallenge = null;
    },
    transfer: () => {
      const pending = pendingTransfer;
      if (!pending) return null;
      if ('error' in pending) return { error: pending.error };
      const { save, player } = pending;
      return {
        name: player.name || t('players.defaultName'),
        badge: player.badge,
        detail: describePlayer(save),
        stickers: Object.keys(save.stickers.earned).length,
        canAdd: players.canAdd,
        currentName: players.active.name,
      };
    },
    onTransferAdd: () => void addTransferredPlayer(),
    onTransferReplace: () => void replaceWithTransfer(),
    onDismissTransfer: () => {
      pendingTransfer = null;
    },
    onCopyDaily: async () => {
      const text = dailyShareText();
      if (!text) return false;
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        return false;
      }
    },
    canRestart: () => canRestart(game),
    stickerDetail: () => {
      const { earned, unseen } = store.data.stickers;
      const args = { earned: Object.keys(earned).length, total: STICKERS.length, count: unseen.length };
      return unseen.length > 0 ? t('menu.stickersNew', args) : t('menu.stickersDetail', args);
    },
    stickerBook: () => {
      const { earned, unseen } = store.data.stickers;
      const date = new Intl.DateTimeFormat(getLocale(), { dateStyle: 'medium' });
      const groups: StickerGroup[] = ['pages', 'speed', 'bosses', 'course', 'daily', 'fairCopy', 'seasons', 'secret'];
      const entry = (s: (typeof STICKERS)[number]) => {
        const at = earned[s.id];
        const hidden = s.secret && !at;
        return {
          id: s.id,
          emoji: hidden ? '?' : s.emoji,
          group: s.group,
          name: hidden ? t('stickers.secretName') : stickerName(s.id),
          how: hidden ? t('stickers.secretHow') : t(`sticker.${s.id}.how` as MessageKey),
          earnedOn: at ? t('stickers.earnedOn', { date: date.format(new Date(at)) }) : null,
          isNew: unseen.includes(s.id),
        };
      };
      const monthName = new Intl.DateTimeFormat(getLocale(), { month: 'short' });
      return {
        earned: Object.keys(earned).length,
        total: STICKERS.length,
        shelves: groups.map((group) => {
          const stickers = STICKERS.filter((s) => s.group === group).map(entry);
          if (group !== 'seasons') return { title: t(`stickers.group.${group}` as MessageKey), stickers };
          // Holidays: a calendar, each sticker under its holiday's month; months whose holiday isn't out yet stay empty.
          const months = Array.from({ length: 12 }, (_, i) => {
            const set = HOLIDAY_SETS.find((s) => holidayMonth(s.look) === i + 1);
            return { name: monthName.format(new Date(2000, i, 1)), sticker: stickers.find((s) => s.id === set?.sticker) ?? null };
          });
          return { title: t('stickers.group.seasons'), stickers, months };
        }),
      };
    },
    onStickersSeen: () => {
      if (store.data.stickers.unseen.length === 0) return;
      store.update((save) => {
        save.stickers.unseen = [];
      });
    },
    onWhatsNew: () => {
      const released = RELEASES.filter((r) => compareVersions(r.version, APP_VERSION) <= 0);
      openWhatsNew(released.slice(0, 1), released.slice(1), RELEASE_GROUPS, false);
    },
    onFeedback: () => openFeedbackCard(),
  });
  // With more than one player, ask who's writing first.
  if (players.list.players.length > 1) menu.show('players');
  void refreshPlayerDetails();

  /** Run an action, then update the menu right away rather than on the next frame. */
  function after(action: () => void): void {
    action();
    syncMenu();
  }

  /** Show the right menu for the current phase (the main menu when idle, the pause menu when paused). */
  function syncMenu(): void {
    // Fair Copy or a race has the screen; each shows the menu (or lobby) itself when the player leaves.
    if (fairCopy || race) {
      if (menu.visible) menu.hide();
      return;
    }
    if (game.phase === 'ready') {
      if (!menu.visible || menu.screen === 'pause') menu.show('title');
    } else if (game.phase === 'paused' && !following) {
      // (A guest's card says the host paused: only the host can resume.)
      if (menu.screen !== 'pause') menu.show('pause');
    } else if (menu.visible) {
      menu.hide();
    }
  }

  /** Add ink to the profile; report the ink, any new level, and new unlocks by name. */
  const earnInk = (save: SaveData, ink: number) => {
    const before = levelForInk(save.profile.ink);
    save.profile.ink += ink;
    const after = levelForInk(save.profile.ink);
    const items = newUnlocks(before, after);
    return {
      ink,
      levelUp: after > before ? after : null,
      unlocked: items.map(({ slot, item }) => t(`${slot}.${item}` as MessageKey)),
      items,
    };
  };

  /**
   * Give whatever stickers the save (plus what just happened) has earned.
   * New ones go on the card and, with `toast`, pop up in the corner.
   */
  const giveStickers = (extra: Pick<StickerFacts, 'page' | 'daily' | 'fairCopy'> = {}, toast = true) => {
    let fresh: string[] = [];
    store.update((save) => {
      fresh = awardStickers(save, stickerFacts(save, extra));
    });
    if (fresh.length === 0) return;
    recentStickers = [...recentStickers, ...fresh];
    // Holiday stickers bring keepsakes for the Desk: they go on the unlock card with any level-up.
    const keepsakes = stickerUnlocks(fresh);
    if (keepsakes.length > 0) {
      reward = {
        ...reward,
        unlocked: [...reward.unlocked, ...keepsakes.map(({ slot, item }) => t(`${slot}.${item}` as MessageKey))],
        items: [...reward.items, ...keepsakes],
      };
    }
    if (toast) {
      showStickerToast(
        document.body,
        fresh.map((id) => {
          const sticker = STICKERS.find((s) => s.id === id)!;
          return { emoji: sticker.emoji, group: sticker.group, name: stickerName(id) };
        }),
      );
    }
    menu.refresh();
  };

  /** Show what was just unlocked, with pictures and a button to use each one now. */
  const showUnlocks = () => {
    if (reward.items.length === 0 || dialogOpen) return;
    const levelUp = reward.levelUp;
    dialogOpen = true;
    // Something put on from the card: once it closes, the Nib shows it off on the page.
    let equipped = false;
    openUnlockDialog(document.body, {
      levelUp: levelUp ? { level: levelUp, rank: t(`rank.${rankForLevel(levelUp)}` as MessageKey) } : null,
      items: reward.items,
      isEquipped: ({ slot, item }) => store.data.profile.cosmetics[slot] === item,
      onEquip: ({ slot, item }) => {
        equip(slot, item);
        equipped = true;
      },
      onClose: () => {
        dialogOpen = false;
        if (equipped) renderer.showOff();
        showNudge();
      },
    });
  };

  /**
   * Learn to Type's hidden level moved (core/nudges.ts courseStep): play on at
   * `to`, keep it in the save, and say so in one line. No card, no choice.
   */
  const setCourseLevel = (save: SaveData, to: Difficulty) => {
    const up = DIFFICULTIES.indexOf(to) > DIFFICULTIES.indexOf(game.difficulty);
    steady.chapters = 0;
    game.difficulty = to;
    save.apprentice.difficulty = to;
    const kind = up ? 'up' : 'down';
    showNoteToast(document.body, t(`course.${kind}.title`), t(`course.${kind}.body`));
  };

  /**
   * A lost Learn to Type page: after a few in a row on one chapter's ordinary
   * pages, the level steps down, once per chapter. Boss pages don't count:
   * they ease off after losses already. The retry is at the new level.
   */
  const stepCourseDown = () => {
    if (game.mode !== 'apprentice' || game.coop || game.page.hasBoss) return;
    const chapter = game.page.chapter;
    stuck.losses = stuck.chapter === chapter ? stuck.losses + 1 : 1;
    stuck.chapter = chapter;
    const easier = courseStep(game.mode, game.difficulty, stuck.losses, 0);
    if (!easier || stuck.stepped.has(chapter)) return;
    stuck.stepped.add(chapter);
    store.update((save) => setCourseLevel(save, easier));
  };

  /**
   * "Ready for more?" after a Free Write chapter of top grades (core/nudges.ts):
   * the Everything keys and/or the next difficulty, from the next page on.
   * Waits for any unlock card to close first.
   */
  const showNudge = () => {
    const nudge = pendingNudge;
    if (!nudge || dialogOpen || game.phase !== 'pageCleared') return;
    pendingNudge = null;
    const harder = harderThan(game.difficulty);
    const answer = (never = false) =>
      store.update((save) => {
        save.nudges = answered(save.nudges, never);
      });
    const choices: Choice[] = [];
    if (nudge.offers.includes('everything')) {
      choices.push({
        id: 'nudge-everything',
        label: t('nudge.everything'),
        primary: true,
        onPick: () => {
          const keys = everythingKeys();
          switchKeys(game, contentFor(keys));
          store.update((save) => {
            save.keys = [...keys];
            save.nudges = answered(save.nudges);
          });
          menu.refresh();
        },
      });
    }
    if (nudge.offers.includes('harder') && harder) {
      choices.push({
        id: 'nudge-harder',
        label: t('nudge.harder', { difficulty: difficultyLabel(harder) }),
        primary: choices.length === 0,
        onPick: () => {
          game.difficulty = harder;
          game.selectedDifficulty = harder;
          store.update((save) => {
            save.difficulty = harder;
            // The notebook carries on at the new difficulty, even if it's quit from this card.
            save.notebook = snapshotNotebook(game, nextPagePosition(game.page));
            save.nudges = answered(save.nudges);
          });
          menu.refresh();
        },
      });
    }
    choices.push({ id: 'nudge-later', label: t('nudge.later'), onPick: () => answer() });
    dialogOpen = true;
    openChoiceDialog(document.body, {
      emoji: '🚀',
      title: t('nudge.title'),
      lines: [t('nudge.body', { chapter: nudge.chapter }), t(nudge.offers.length > 1 ? 'nudge.bothHelp' : nudge.offers[0] === 'everything' ? 'nudge.everythingHelp' : 'nudge.harderHelp')],
      choices,
      footer: { id: 'nudge-never', label: t('nudge.never'), onPick: () => answer(true) },
      escapeId: 'nudge-later',
      onClose: () => {
        dialogOpen = false;
      },
    });
  };

  const equip = (slot: UnlockedItem['slot'], item: string) => {
    store.update((save) => {
      (save.profile.cosmetics as unknown as Record<string, string>)[slot] = item;
    });
    // The page card behind the unlock card stays as it is (no replayed stars or fade-in).
    renderer.rebuild({ keepCard: true });
  };

  /** Explain what's new on the page about to start; closing the card starts the page. */
  const showBriefing = () => {
    if (dialogOpen) {
      // Something else has the screen (it shouldn't): don't leave the game stuck on a hidden card.
      confirm(game);
      return;
    }
    dialogOpen = true;
    openBriefingDialog(document.body, {
      oneKey: oneKeyPowers(game.mode, game.keys),
      mechanics: game.briefing,
      portrait: (id) => renderer.portrait(id),
      onClose: (showTips) => {
        dialogOpen = false;
        confirm(game);
        store.update((save) => {
          save.tutorials.seen = [...game.seenMechanics];
          if (!showTips) save.tutorials.enabled = false;
        });
        refreshTips();
        loop.reset();
        syncMenu();
      },
    });
  };

  /** Stickers for the page just cleared (and any boss on it). */
  const awardPageStickers = () => {
    const boss = game.page.hasBoss ? game.page.bossKind : null;
    if (boss) store.update((save) => recordBossBeaten(save, boss));
    giveStickers({
      page: {
        mode: game.mode,
        difficulty: game.difficulty,
        chapter: game.page.chapter,
        grade: pageGrade(game.pageStats, pageTotal(game.page)),
        stats: game.pageStats,
        notebookScore: game.stats.score,
        boss,
        layoutId: store.data.layout,
        at: new Date(),
        // By the calendar, whatever the Holiday looks setting (and `?season=` in development).
        season: calendarSeason,
      },
    });
  };

  /** Phase before the latest change, to tell starting a page from resuming one. */
  let lastPhase: GamePhase = game.phase;

  /** Where this run ended, for the difficulty pass (M43). Kept on this device; Saves can copy it. */
  const logRun = (end: RunEnding) => {
    const run: RunEnd = {
      day: localDay(new Date()),
      app: APP_VERSION,
      mode: game.mode,
      difficulty: game.difficulty,
      chapter: game.page.chapter + 1,
      page: game.page.index + 1,
      end,
      wpm: Math.round(wpm(game.stats)),
      accuracy: Math.round(accuracy(game.stats) * 100),
      keys: game.keys.length,
    };
    store.update((save) => {
      save.runLog = addRun(save.runLog, run);
    });
  };

  /** Save progress when the game moves between screens (REQUIREMENTS §8). */
  const onPhase = (phase: GamePhase) => {
    // Co-op Free Play (M45b) is a party game: only this player's own key stats and ink (XP) are saved.
    // Their solo notebook (Continue), best scores, stickers, nudges and run log are left as they were.
    if (game.coop) return onCoopPhase(phase);
    // A day the player played on counts towards the menu's feedback ask (core/feedbackAsk.ts).
    if (phase === 'pageCleared' || phase === 'gameOver' || phase === 'notebookComplete') {
      store.update((save) => (save.feedbackAsk = notePlayDay(save.feedbackAsk, localDay(new Date()))));
    }
    if (phase !== 'notebookComplete') courseAsk = false;
    if (phase === 'gameOver') logRun('ink');
    // The Snob was just unlocked (core/snob.ts): one line, once the cards are out of the way.
    if (snobUnlocked && (phase === 'playing' || phase === 'ready') && !dialogOpen) {
      snobUnlocked = false;
      showNoteToast(document.body, t('snob.unlocked.title'), t('snob.unlocked.body'));
    }
    else if (phase === 'notebookComplete') logRun('done');
    switch (phase) {
      case 'briefing':
        if (lastPhase === 'ready') newBest = false;
        showBriefing();
        break;
      case 'playing':
        // A page is starting (not just resuming from pause): save the notebook
        // here, so Continue and Quit to menu always come back to this page.
        if (lastPhase !== 'paused') recentStickers = [];
        // A suggestion that never got its moment doesn't carry over to a later page.
        if (lastPhase !== 'paused') pendingNudge = null;
        // A boss lost to before (even before a reload) stays as slow as it had got.
        if (lastPhase !== 'paused' && game.page.hasBoss) game.bossLosses = Math.max(game.bossLosses, savedBossLosses(store.data, game));
        // Learn to Type's slowdown after lost pages (core/world.ts paceEase) is kept in the save.
        if (lastPhase !== 'paused' && game.mode === 'apprentice') {
          game.paceLosses = store.data.paceLosses;
          // So is its measure of the player's typing speed, which word pages keep to (core/wordPace.ts).
          game.typingCpm = store.data.typingCpm;
          game.wordComfort = store.data.wordComfort;
        }
        if (lastPhase !== 'paused' && game.mode !== 'daily' && game.mode !== 'accents') {
          if (lastPhase === 'ready') newBest = false;
          store.update((save) => {
            // Learn to Type keeps its own hidden level; Free Play keeps the one the player picked.
            if (game.mode === 'apprentice') save.apprentice.difficulty = game.difficulty;
            else save.difficulty = game.difficulty;
            save.notebook = snapshotNotebook(
              game,
              { chapter: game.page.chapter, page: game.pageStart.pageIndex },
              new Date(),
              game.pageStart,
            );
          });
        }
        break;
      case 'pageCleared':
        cardNote = null;
        // A chapter got past: its game overs no longer count as being stuck.
        if (isLastPageOfChapter(game.page)) stuck.losses = 0;
        store.update((save) => {
          recordBossTry(save, game);
          if (game.mode === 'apprentice') {
            save.paceLosses = game.paceLosses;
            save.typingCpm = game.typingCpm;
            save.wordComfort = game.wordComfort;
          }
          const before = structuredClone(save.keyStats);
          mergeKeyStats(save, game.pageStats);
          newlyMastered = improvedKeys(before, save.keyStats);
          pageBest = null;
          if (game.mode === 'daily') {
            // The Daily Page keeps its own records (finishDaily), not the notebook's.
            dailyGrades.push(pageGrade(game.pageStats, pageTotal(game.page)));
            reward = earnInk(save, inkForPage(game.pageStats.score));
            return;
          }
          if (game.mode === 'accents') {
            // Accent chapters keep their stars per words language (recorded when the chapter ends).
            const earned = starsForGrade(pageGrade(game.pageStats, pageTotal(game.page)));
            accentRunStars[game.page.index] = earned;
            reward = earnInk(save, inkForPage(game.pageStats.score, earned));
            return;
          }
          const score = game.pageStats.score;
          const key = pageBestKey(game.mode, game.difficulty, game.page.chapter, game.page.index);
          pageBest = { ...recordPageBest(save, key, score), score };
          let stars = 0;
          if (game.mode === 'apprentice') {
            const earned = pageStars(game.mode, game.page.chapter, game.pageStats, pageTotal(game.page));
            stars = earned;
            recordApprenticePage(save, game.page.chapter, game.page.index, earned, isLastPageOfChapter(game.page));
            // The hidden level steps up after smooth chapters in a row (core/nudges.ts courseStep),
            // before the notebook is saved below, so the next page is at the new level.
            steady.leaks += game.pageStats.leaks;
            if (isLastPageOfChapter(game.page)) {
              steady.chapters = smoothRun(steady.chapters, game.page.chapter, steady.leaks, steady.lost);
              steady.leaks = 0;
              steady.lost = false;
              const harder = courseStep(game.mode, game.difficulty, 0, steady.chapters);
              if (harder) setCourseLevel(save, harder);
            }
          }
          // "Ready for more?": every Free Write page's grade, for the check when its chapter ends.
          if (game.mode === 'practice') {
            const grade = pageGrade(game.pageStats, pageTotal(game.page));
            if (game.page.index === 0 || chapterGrades.chapter !== game.page.chapter) chapterGrades = { chapter: game.page.chapter, grades: [] };
            chapterGrades.grades.push(grade);
            if (isLastPageOfChapter(game.page)) {
              save.nudges = afterChapter(save.nudges);
              const offers = nudgesFor(
                {
                  mode: game.mode,
                  chapter: game.page.chapter,
                  grades: chapterGrades.grades,
                  pages: game.page.pageCount,
                  difficulty: game.difficulty,
                  keys: save.keys,
                  everything: everythingKeys(),
                },
                save.nudges,
              );
              pendingNudge = offers.length > 0 ? { chapter: game.page.chapter + 1, offers } : null;
            }
          }
          // The Snob's unlock: good Expert chapters in a row (core/snob.ts), kept in the save.
          if (watchesForSnob(game)) {
            snobWatch = watchPage(snobWatch, game.page, game.pageStats);
            if (isLastPageOfChapter(game.page)) {
              save.snob.run = snobRun(save.snob.run, snobChapter(snobWatch, game.page.pageCount));
              snobWatch = null;
              if (!save.snob.unlocked && unlocksSnob(save.snob.run)) {
                save.snob.unlocked = true;
                snobUnlocked = true;
              }
            }
          }
          // Ink (XP): level-ups and unlocks show on the graded page.
          reward = earnInk(save, inkForPage(game.pageStats.score, stars));
          recordResult(save, game.difficulty, game.stats.score, game.page.chapter + 1);
          save.notebook = snapshotNotebook(game, nextPagePosition(game.page));
        });
        // A hidden feature that fits the end of this chapter, named once (core/discoveries.ts).
        // Not alongside "Ready for more?", so the card asks one thing.
        if (isLastPageOfChapter(game.page) && !pendingNudge) {
          cardNote = cardDiscovery(
            {
              mode: game.mode,
              difficulty: game.difficulty,
              solo: !game.coop && !hosting,
              tips: store.data.tutorials.enabled,
              powersOn: store.data.powers.passive || store.data.powers.triggered,
              courseFinished: store.data.apprentice.finished,
            },
            store.data.discoveries,
          );
          const named = cardNote;
          if (named) store.update((save) => (save.discoveries = markNamed(save.discoveries, named)));
        }
        awardPageStickers();
        showUnlocks();
        showNudge();
        // The toast waits for the next page or the menu, so it doesn't land under a level-up card.
        if (snobUnlocked) refreshPickable();
        break;
      case 'notebookComplete':
        if (game.mode === 'daily') {
          finishDaily(true);
          break;
        }
        if (game.mode === 'accents') {
          store.update((save) => {
            const lang = save.wordsLanguage;
            const stars = [...(save.apprentice.accentStars[lang] ?? [])];
            const total = accentRunStars.reduce((a, b) => a + b, 0);
            stars[game.page.chapter] = Math.max(stars[game.page.chapter] ?? 0, total);
            for (let i = 0; i < stars.length; i++) stars[i] ??= 0;
            save.apprentice.accentStars[lang] = stars;
            reward = earnInk(save, 0);
          });
          break;
        }
        store.update((save) => {
          save.notebook = null;
          reward = earnInk(save, NOTEBOOK_BONUS);
        });
        // The whole course is done: its card asks a grown-up, once (milestone 58).
        courseAsk = courseEndAsk(
          {
            tips: store.data.tutorials.enabled,
            solo: !hosting,
            courseEnd: game.mode === 'apprentice' && game.page.chapter >= APPRENTICE_CHAPTERS - 1,
          },
          store.data.feedbackAsk,
        );
        if (courseAsk) store.update((save) => (save.feedbackAsk = markAsked(save.feedbackAsk, 'courseEnd')));
        giveStickers();
        showUnlocks();
        break;
      case 'gameOver':
        if (game.mode === 'daily' || game.mode === 'accents') {
          store.update((save) => mergeKeyStats(save, game.pageStats));
          if (game.mode === 'daily') finishDaily(false);
          break;
        }
        store.update((save) => {
          mergeKeyStats(save, game.pageStats);
          recordBossTry(save, game);
          if (game.mode === 'apprentice') {
            save.paceLosses = game.paceLosses;
            save.typingCpm = game.typingCpm;
            save.wordComfort = game.wordComfort;
          }
          newBest = recordResult(save, game.difficulty, game.stats.score, game.page.chapter + 1);
          save.notebook = null;
          // A game over breaks the run of good Expert chapters towards The Snob.
          if (watchesForSnob(game)) save.snob.run = 0;
        });
        snobWatch = null;
        if (game.mode === 'apprentice') steady.lost = true;
        stepCourseDown();
        break;
      default:
        break;
    }
    lastPhase = phase;
    // A new chapter or level may have just unlocked an ability.
    refreshAbilities();
  };

  /**
   * Co-op Free Play (M45b, REQUIREMENTS §13e "Playing together"): what a
   * page or a game over saves. Only this player's own typing counts (the
   * world's stats are theirs; teammates' are kept apart in core/coop.ts):
   * their key stats, and ink for their own points.
   */
  const onCoopPhase = (phase: GamePhase) => {
    if (phase === 'briefing') showBriefing();
    if (phase === 'playing' && lastPhase !== 'paused') {
      recentStickers = [];
      pendingNudge = null;
      newBest = false;
    }
    if (phase === 'pageCleared') {
      pageBest = null;
      store.update((save) => {
        const before = structuredClone(save.keyStats);
        mergeKeyStats(save, game.pageStats);
        newlyMastered = improvedKeys(before, save.keyStats);
        reward = earnInk(save, inkForPage(game.pageStats.score));
      });
      showUnlocks();
    }
    if (phase === 'gameOver') {
      store.update((save) => {
        mergeKeyStats(save, game.pageStats);
        // The team's best is kept on every player's device (M45c).
        const previous = save.coopBest?.score ?? null;
        teamBest = { isNew: recordCoopBest(save, teamScore(game), game.page.chapter + 1, coopPlayers(game).length), previous };
      });
    }
    lastPhase = phase;
    refreshAbilities();
  };

  /**
   * The ability wheel (milestone 47): holding Enter while playing opens it in
   * the middle of the page and the game crawls (not in co-op, where the page
   * goes on for everyone). A power's number highlights it;
   * letting go of Enter uses it, and letting go with nothing highlighted
   * (a tap, say) puts the wheel away, so a stray Enter never spends charges.
   * Nothing is typed while it's open. Powers have no other keys.
   */
  const wheel: { held: boolean; selected: ActiveAbility | null } = { held: false, selected: null };
  const showWheel = () => {
    renderer.setWheel(wheel.held ? { selected: wheel.selected } : null);
    game.timeScale = wheel.held && !game.coop ? GAME_CONFIG.abilities.wheel.timeScale : 1;
  };
  const closeWheel = () => {
    wheel.held = false;
    wheel.selected = null;
    showWheel();
  };
  const pickOnWheel = (id: ActiveAbility | null) => {
    if (!id || !game.abilities.includes(id) || id === wheel.selected) return;
    wheel.selected = id;
    showWheel();
    announcer.textContent = t('wheel.picked', { name: t(`ability.${id}` as MessageKey) });
  };
  const pressEnter = () => {
    if (following) return;
    if (game.phase !== 'playing') return after(actions.start);
    if (wheel.held || dialogOpen || !game.abilities.some(isActive)) return;
    wheel.held = true;
    wheel.selected = null;
    showWheel();
    const list = ACTIVE_ABILITIES.flatMap((id) => (game.abilities.includes(id) ? [t(`ability.${id}` as MessageKey)] : []));
    announcer.textContent = t('wheel.announce', { list: formatList(list) });
  };
  const releaseEnter = (lostFocus = false) => {
    if (!wheel.held) return;
    const picked = wheel.selected;
    closeWheel();
    // Opened once: the note that teaches it can go, power used or not.
    if (!lostFocus && !game.seenMechanics.includes('wheel')) {
      game.seenMechanics = [...game.seenMechanics, 'wheel'];
      store.update((save) => {
        save.tutorials.seen = [...game.seenMechanics];
      });
    }
    if (!picked || lostFocus || game.phase !== 'playing') return;
    useAbility(game, picked);
  };
  /** The red-pen note "Hold Enter for your powers": while a power is ready and the wheel hasn't been opened yet. */
  const wantsCoach = () =>
    game.tips &&
    !following &&
    game.phase === 'playing' &&
    !wheel.held &&
    !game.seenMechanics.includes('wheel') &&
    // Learn to Type uses a power's number alone, so there's no Enter to teach.
    !oneKeyPowers(game.mode, game.keys) &&
    game.abilities.some((id) => isActive(id) && game.charges >= abilityCost(id, game.difficulty));
  /** The digit on a number key (Digit4 or Numpad4 → '4'), whatever the layout types there. */
  const digitOf = (code: string | undefined): string | null => /^(?:Digit|Numpad)(\d)$/.exec(code ?? '')?.[1] ?? null;

  const EDIT_KEYS: Partial<Record<SpecialKey, EditKey>> = {
    Backspace: 'backspace',
    Delete: 'delete',
    ArrowLeft: 'left',
    ArrowRight: 'right',
    Home: 'home',
    End: 'end',
  };

  /** While playing, these keys edit Run-ons, and Tab lets go of the target. */
  const handleSpecial = (key: SpecialKey): boolean => {
    if (game.phase !== 'playing') return false;
    if (following) {
      if (key === 'Tab') sendCoopKey({ tab: true });
      else if (key === 'Backspace') sendCoopKey({ edit: 'backspace' });
      return true;
    }
    // With the wheel open, other keys do nothing (powers are picked by number).
    if (wheel.held) return true;
    if (key === 'Tab') {
      releaseLock(game);
      return true;
    }
    const edit = EDIT_KEYS[key];
    if (edit) editKey(game, edit);
    // Swallow the rest too, so arrows never scroll the page mid-game.
    return true;
  };

  /**
   * The computer typing another layout than the player's (milestone 57a,
   * core/layoutMismatch.ts): votes from keys typed in solo play, and a note
   * once a visit that pauses the page and offers to play with that layout.
   */
  let mismatchVotes: MismatchVotes = {};
  let mismatchNoted = false;
  const watchLayout = (char: string, code: string | undefined): boolean => {
    if (mismatchNoted || !code || game.phase !== 'playing' || game.coop || hosting || dialogOpen) return false;
    const picked = layout();
    const others = LAYOUT_IDS.filter((id) => id !== picked.id).map((id) => layoutById(id, store.data.wordsLanguage));
    mismatchVotes = noteKey(mismatchVotes, picked, others, char, code);
    const computer = suspectedLayout(mismatchVotes);
    if (computer) showLayoutMismatch(picked.id, computer);
    return computer !== null;
  };
  const showLayoutMismatch = (picked: LayoutId, computer: LayoutId) => {
    mismatchNoted = true;
    togglePause(game);
    dialogOpen = true;
    const names = { picked: t(`layout.${picked}` as MessageKey), computer: t(`layout.${computer}` as MessageKey) };
    let resume = true;
    openChoiceDialog(document.body, {
      emoji: '⌨️',
      title: t('mismatch.title', names),
      lines: [t('mismatch.line', names)],
      choices: [
        {
          id: 'mismatch-use',
          label: t('mismatch.use', names),
          primary: true,
          onPick: () => {
            resume = false;
            goToMenu();
            setLayout(computer);
            showNoteToast(document.body, t('mismatch.switched.title', names), t('mismatch.switched.body'));
          },
        },
        { id: 'mismatch-keep', label: t('mismatch.keep', names), onPick: () => {} },
      ],
      escapeId: 'mismatch-keep',
      onClose: () => {
        dialogOpen = false;
        if (resume && game.phase === 'paused') togglePause(game);
        loop.reset();
      },
    });
  };

  // ⌘. or Ctrl+. works as Escape everywhere, for keyboards without one (M44).
  listenForCancelShortcut(window);
  bindKeyboard(
    window,
    {
      onChar: (char, code) => {
        // A guest in co-op (M45c): keys go to the host; M leaves from a card.
        if (following) {
          if (game.phase === 'playing') sendCoopKey({ ch: char });
          else if (char.toLowerCase() === 'm' && (game.phase === 'pageCleared' || game.phase === 'gameOver')) endFollowing(true);
          return;
        }
        // Number keys pick a difficulty on the new-notebook screen, with or without Shift.
        const digit = digitOf(code);
        if (game.phase === 'ready' && digit) {
          typeChar(game, digit);
          return;
        }
        // Shortcuts on the game-over card: R retries the chapter, M goes to the menu.
        if (game.phase === 'gameOver') {
          const lower = char.toLowerCase();
          if (lower === 'r' || lower === 'm') actions.onLink(lower === 'r' ? 'retry' : 'mainMenu');
          return;
        }
        // On the course's last card, T opens the feedback page when it asks (milestone 58).
        if (game.phase === 'notebookComplete' && courseAsk && char.toLowerCase() === 't') {
          actions.onLink('feedback');
          return;
        }
        // On the page-cleared card, M goes to the menu (the next page is already saved).
        if (game.phase === 'pageCleared') {
          if (char.toLowerCase() === 'm') actions.onLink('mainMenu');
          // S opens the hidden feature the chapter card names (milestone 57b).
          if (char.toLowerCase() === 's' && cardNote) actions.onLink('discovery');
          return;
        }
        // With the wheel open, a number key picks its power (by physical key, so AZERTY's work
        // without Shift), and nothing is typed: the game is crawling.
        if (wheel.held && game.phase === 'playing') {
          pickOnWheel(wheelPick(digit ?? ''));
          return;
        }
        // Learn to Type: a power's number fires it on its own (core/abilities.ts oneKeyPower).
        // It's never typed, so a power that isn't ready is simply nothing, not a mistake.
        const power = game.phase === 'playing' ? oneKeyPower(game.mode, [...game.keys, ...game.accentLetters], digit, char) : null;
        if (power) {
          // Said once, naming the power and its key, since it's often fired by a slip.
          // Not when the page just asked for that key (its first try): the player knows.
          const asked = game.powerTry?.id === power && game.powerTry.askedMs !== null;
          if (game.abilities.includes(power) && useAbility(game, power) && !asked && game.tips && !game.seenMechanics.includes('oneKey')) {
            game.seenMechanics = [...game.seenMechanics, 'oneKey'];
            store.update((save) => {
              save.tutorials.seen = [...game.seenMechanics];
            });
            const name = t(`ability.${power}` as MessageKey);
            showNoteToast(document.body, t('tutorial.oneKey.title', { power: name, key: wheelNumber(power) }), t('tutorial.oneKey.body'));
          }
          return;
        }
        // The key that brings the mismatch note isn't typed: the page is paused under it.
        if (watchLayout(char, code)) return;
        typeChar(game, char);
      },
      // Only the host moves a co-op game on.
      onConfirm: pressEnter,
      onConfirmUp: releaseEnter,
      onSpecial: (key) => handleSpecial(key),
      onDeadKey: (press) => pressDeadKey(game, deadKeyMark(layout(), press.code, press.shift, press.altGr)),
      onPause: () =>
        after(() => {
          // Escape with Enter held puts the wheel away, using nothing.
          if (wheel.held) {
            wheel.selected = null;
            showWheel();
            return;
          }
          if (following) return confirmLeaveCoop();
          // On a chapter's new-keys card, Esc backs out to the menu instead.
          if (game.phase === 'intro') goToMenu();
          else togglePause(game);
          loop.reset();
        }),
    },
    // Menus and dialogs handle their own keys.
    () => dialogOpen || menu.visible || fairCopy !== null || race !== null,
  );

  // Pause when the player looks away (REQUIREMENTS §10), and make sure the save is written.
  // Not in co-op (M45c): the page goes on for the others. (A hidden tab still pauses: it can't run the game.)
  window.addEventListener('blur', () => after(() => !following && !hosting && autoPause(game)));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (!following) autoPause(game);
      void store.flush();
    }
    loop.reset();
  });
  window.addEventListener('pagehide', () => void store.flush());

  // Audio may only start after a user gesture.
  window.addEventListener('keydown', () => sfx.unlock());
  window.addEventListener('pointerdown', () => sfx.unlock());

  const soundFor: Partial<Record<string, Sound>> = {
    locked: 'key',
    progress: 'key',
    destroyed: 'pop',
    hit: 'pop',
    error: 'error',
    marginHit: 'leak',
    inkRestored: 'recover',
    comboStep: 'comboUp',
    comboBroken: 'comboBreak',
    charged: 'charge',
    passiveReady: 'charge',
    eraserUsed: 'recover',
    shieldUsed: 'pop',
    boss: 'boss',
    split: 'split',
  };
  const phaseSound: Partial<Record<GamePhase, Sound>> = { pageCleared: 'page', gameOver: 'gameOver', notebookComplete: 'complete' };

  // Progress made before stickers existed (or in another version) earns its stickers now, quietly.
  giveStickers({}, false);

  // Opened from a challenge link (or one pasted into the address bar while here).
  readLinks();
  window.addEventListener('hashchange', readLinks);

  /**
   * Finish distance (core/finishDistance.ts) in development builds, for setting
   * The Snob's unlock (milestone 48): each page's mean goes in `inkling.finishLog`,
   * and `?finish` shows it in a corner as the page goes.
   */
  const finishLog: { mode: string; difficulty: Difficulty; chapter: number; page: number; cleared: boolean; mean: number | null; words: number }[] = [];
  const finishReadout = ((): HTMLElement | null => {
    if (!import.meta.env.DEV || !new URLSearchParams(location.search).has('finish')) return null;
    const el = document.createElement('div');
    el.setAttribute('aria-hidden', 'true');
    el.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:9999;padding:4px 8px;font:12px/1.4 monospace;background:#000c;color:#fff;border-radius:4px;pointer-events:none;white-space:pre';
    document.body.append(el);
    return el;
  })();
  const finishText = (mean: number | null): string => (mean === null ? '–' : mean.toFixed(2));

  renderer.app.ticker.add((ticker) => {
    const alpha = loop.advance(ticker.deltaMS * devSpeed);
    // Look at events before the renderer consumes them: saving and sound.
    for (const event of game.events) {
      if (import.meta.env.DEV && event.type === 'phase' && (event.phase === 'pageCleared' || event.phase === 'gameOver')) {
        const { chapter, index } = game.page;
        const mean = meanFinish(game.pageStats);
        finishLog.push({ mode: game.mode, difficulty: game.difficulty, chapter, page: index, cleared: event.phase === 'pageCleared', mean, words: game.pageStats.finishCount });
      }
      if (event.type === 'phase') {
        onPhase(event.phase);
        const chime = phaseSound[event.phase];
        if (chime) sfx.play(chime);
      }
      // A heartbeat the moment the ink well drops into the danger zone.
      if (event.type === 'marginHit' || event.type === 'error') {
        const low = game.maxInk * GAME_CONFIG.lowInk;
        const lost = 'inkLost' in event ? (event.inkLost ?? 0) : 0;
        if (game.ink > 0 && game.ink < low && game.ink + lost >= low) sfx.play('lowInk');
      }
      if (event.type === 'powerTry') {
        announcer.textContent = t(oneKeyPowers(game.mode, game.keys) ? 'tutorial.try.key' : 'tutorial.try.wheel', { key: wheelNumber(event.id) });
      }
      if (event.type === 'guide' || event.type === 'marginNote') {
        announcer.textContent = t(event.type === 'guide' ? (`tutorial.${event.id}.hint` as MessageKey) : 'tutorial.margin.hint');
        // A creature taught by its note alone was marked as seen when the page began.
        store.update((save) => {
          save.tutorials.seen = [...game.seenMechanics];
        });
      }
      // A teammate's keys (co-op, M45b) bring their ink on the page, but not this player's tips or key sounds.
      const by = (event as TaggedEvent).by;
      if (by && event.type !== 'destroyed' && event.type !== 'teamDone' && event.type !== 'hit') continue;
      // Things taught when they first happen: a one-line toast, and play goes on.
      const tip = game.tips && !by ? tipForEvent(event) : null;
      if (tip && !game.seenMechanics.includes(tip)) {
        game.seenMechanics = [...game.seenMechanics, tip];
        store.update((save) => {
          save.tutorials.seen = [...game.seenMechanics];
        });
        showTipToast(document.body, tip, oneKeyPowers(game.mode, game.keys));
      }
      // A boss lost to again and again runs slower: say so, every time, so the player knows why.
      if (event.type === 'bossEased' && !by) showNoteToast(document.body, t('boss.eased.title'), t('boss.eased.body'));
      if (event.type === 'paceEased' && !by) showNoteToast(document.body, t('pace.eased.title'), t('pace.eased.body'));
      const sound = soundFor[event.type];
      // The pen scratch and combo chime rise in pitch with the run.
      if (sound) sfx.play(sound, event.type === 'comboStep' ? event.multiplier : game.stats.combo);
      if (event.type === 'ability') sfx.play(event.id === 'blotter' ? 'blotter' : 'ability');
    }
    // A co-op host (M45c) sends what happened with the next snapshot.
    if (hosting) hosting.events.push(...game.events);
    if (wheel.held && game.phase !== 'playing') closeWheel();
    renderer.setCoach(wantsCoach());
    if (finishReadout) {
      const recent = finishLog.slice(-5).map((p) => `${p.chapter + 1}.${p.page + 1}${p.cleared ? '' : '✗'} ${finishText(p.mean)}`);
      const text = `finish ${finishText(meanFinish(game.pageStats))} (${game.pageStats.finishCount} words)\nnotebook ${finishText(meanFinish(game.stats))}\n${recent.join('  ')}`;
      if (finishReadout.textContent !== text) finishReadout.textContent = text;
    }
    renderer.sync(game, alpha, ticker.deltaMS);
    fairCopy?.update(ticker.deltaMS);
    race?.update(ticker.deltaMS);
    syncMenu();
  });
  syncMenu();
  hideSplash();
  // Now the words. Every way into a page makes its content afresh (through
  // `withWords`); this just keeps the idle world's content real too.
  void packReady().then(() => {
    if (game.phase === 'ready') setContent(game, contentFor(store.data.keys));
  });

  // After an update, say what's new, once. Only remember the version if it
  // stuck, or blocked storage would show the notes on every visit.
  const announceRelease = () => {
    const returning = store.data.profile.ink > 0 || players.list.players.length > 1;
    const lastSeen = loadSeenVersion();
    const fresh = releasesToAnnounce(lastSeen, APP_VERSION, returning);
    if (saveSeenVersion(APP_VERSION) && fresh.length > 0) {
      const older = fresh.slice(MAX_NEW_RELEASES_SHOWN);
      openWhatsNew(fresh.slice(0, MAX_NEW_RELEASES_SHOWN), older, groupsToAnnounce(lastSeen), true);
    }
  };
  /** After the keyboard notice (if any): the welcome on a brand-new browser, then what's new. */
  function afterNotice(): void {
    if (welcomeFirst) showWelcome(announceRelease);
    else announceRelease();
  }

  /**
   * The welcome (M38): a name and ink, the keyboard and words language, then
   * "New to typing?", whose answer picks where the player starts.
   */
  function showWelcome(then: () => void, added?: { skipName: true; layout: LayoutId; wordsLanguage: Language }): void {
    if (dialogOpen || game.phase !== 'ready') {
      then();
      return;
    }
    dialogOpen = true;
    const guess = added ?? guessSetup(settings.menuLanguage);
    welcome = openWelcomeDialog(document.body, {
      defaultName: players.active.name,
      badge: players.active.badge,
      firstKeys: (id) => formatList(newKeysFor(layoutById(id), 0).map((key) => key.toUpperCase())),
      layout: guess.layout,
      wordsLanguage: guess.wordsLanguage,
      platform: settings.keyboardKind,
      ...(added ? { skipName: true } : {}),
      // Saves takes the welcome's place; once a backup is in, the welcome isn't needed, otherwise it comes back.
      onBringProgress: (back) =>
        openSaveData(document.body, {
          store,
          onImported: () => {
            applySave();
            endWelcome(true);
          },
          onErased: applySave,
          ...(canTransfer() ? { transferLink } : {}),
          app: APP_VERSION,
          onClose: () => {
            dialogOpen = welcome !== null;
            if (welcome) back();
            menu.refresh();
          },
        }),
      onFinish: (choices) => {
        welcome = null;
        dialogOpen = false;
        void finishWelcome(choices).then(then);
      },
      onMenu: (setup) => {
        welcome = null;
        dialogOpen = false;
        void keepWelcomeSetup(setup).then(() => {
          menu.refresh();
          then();
        });
      },
    });
  }

  /**
   * Close the welcome, keeping the defaults (an imported backup, a link). Writing the list of players means it won't show again.
   * `keepDialog`: another dialog (Saves) is still open over the game.
   */
  function endWelcome(keepDialog = false): void {
    if (!welcome) return;
    welcome.close();
    welcome = null;
    if (!keepDialog) dialogOpen = false;
    void players.edit(players.active.id, players.active.name, players.active.badge);
    menu.refresh();
  }

  /** Keep the welcome's name, ink, keyboard and words language. Writing the list of players means it won't show again. */
  async function keepWelcomeSetup(setup: WelcomeSetup): Promise<void> {
    await players.edit(players.active.id, setup.name, setup.badge);
    setLayout(setup.layout);
    setWordsLanguage(setup.wordsLanguage);
  }

  /** Apply the welcome's answers, then start where the answer says. */
  async function finishWelcome(choices: WelcomeChoices): Promise<void> {
    await keepWelcomeSetup(choices);
    const plan = startPlan(choices.experience);
    store.update((save) => {
      save.difficulty = plan.difficulty;
      if (plan.keys === 'everything') save.keys = everythingKeys();
      save.tutorials.seen = [...new Set([...save.tutorials.seen, ...plan.skipTips])];
    });
    applySave();
    if (plan.mode === 'apprentice') after(() => startChapter(0));
    else after(actions.start);
  }

  // On a phone or tablet with no keyboard, say once that the game is made for one (it still plays).
  if (needsKeyboardNotice() && !dialogOpen) {
    dialogOpen = true;
    openChoiceDialog(document.body, {
      emoji: '⌨️',
      title: t('keyboardNotice.title'),
      lines: [t('keyboardNotice.body'), t('keyboardNotice.tip')],
      choices: [{ id: 'play-anyway', label: t('keyboardNotice.ok'), primary: true, onPick: () => {} }],
      onClose: () => {
        dialogOpen = false;
        markKeyboardNoticeSeen();
        afterNotice();
      },
    });
  } else {
    afterNotice();
  }

  if (import.meta.env.DEV) {
    // Handy for poking at state from the console during development. Still
    // called `inkling` (the first name) because the snapshots script reads it
    // from builds of older milestones.
    // `?fairCopy=passage|30|60` opens Fair Copy straight away, for screenshots: `&passage=` picks the
    // first passage by its index or id (otherwise it's shuffled).
    const params = new URLSearchParams(location.search);
    // `?difficulty=snob` offers The Snob in Free Play's picker (refreshPickable) and picks it.
    if (devSnob) game.selectedDifficulty = 'snob';
    const fairCopyLink = fairCopyMode(params.get('fairCopy'));
    const passageParam = params.get('passage');
    const firstPassage = passageParam === null ? undefined : (PASSAGES.find((p) => p.id === passageParam) ?? PASSAGES[Number(passageParam)]);
    if (fairCopyLink !== undefined) startFairCopy(fairCopyLink, firstPassage);
    // `?fewLines=N` offers the few-lines page after Learn to Type chapter N (milestone 50), on the player's
    // layout and words language; afterwards it's back to the menu.
    const fewLinesChapter = Number(params.get('fewLines'));
    if (Number.isInteger(fewLinesChapter) && fewLinesChapter > 0) {
      void packReady().then(() => offerFewLines(fewLinesChapter - 1, () => menu.show('title')));
    }
    // `?race=demo` types a Speed Test together with bots (no network), for screenshots: `&bots=45,30` sets
    // their WPM, `&seconds=30` makes it a timed test. Bots type in bursts and pauses, like people, so carets
    // can be checked for smoothness.
    if (params.get('race') === 'demo') {
      const speeds = (params.get('bots') ?? '45,30').split(',').map(Number).filter((n) => n > 0);
      const seconds = fairCopyMode(params.get('seconds')) ?? null;
      const startDemo = () => {
        const test: RaceTest = seconds === null ? { kind: 'passage', passageId: (firstPassage ?? passageDeck().next()).id } : { kind: 'timed', seconds, seed: 1 };
        const passages = racePassages(test, store.data.wordsLanguage) ?? [PASSAGES[0]!];
        const length = [...chainPassages(passages).text].length;
        const startAt = clockNow() + GAME_CONFIG.race.countdownMs;
        const limit = seconds === null ? Infinity : seconds * 1000;
        const bots = speeds.map((wpm, i) => ({ id: `p${i + 1}`, wpm, at: 0, name: ['Ada', 'Sam', 'Kit'][i] ?? `Bot ${i + 1}`, badge: ['teal', 'crimson', 'gold'][i] ?? 'ink' }));
        let racers: Racer[] = [{ id: 'host', at: 0, ms: 0, result: null, left: false }, ...bots.map((b) => ({ id: b.id, at: 0, ms: 0, result: null, left: false }))];
        const set = (id: string, change: (r: Racer) => Racer) => (racers = racers.map((r) => (r.id === id && !r.result ? change(r) : r)));
        let last = 0;
        const timer = setInterval(() => {
          const ms = Math.min(limit, clockNow() - startAt);
          const step = Math.max(0, ms - last);
          last = ms;
          for (const b of bots) {
            // Bursts and short pauses around the bot's speed, as people type.
            const burst = Math.sin(ms / 900 + b.wpm) > -0.6 ? 1.25 : 0;
            b.at = Math.min(length, b.at + ((b.wpm * 5) / 60000) * step * burst);
            const at = Math.floor(b.at);
            const done = at >= length || ms >= limit;
            set(b.id, (r) => (done ? { ...r, at, ms, result: { ms, netWpm: seconds === null ? b.wpm : (at / 5) / (ms / 60000), accuracy: 0.96, errors: 2 } } : { ...r, at, ms }));
          }
          const over = racers.every((r) => r.result || r.left);
          race?.setStandings(racers, over);
          if (over || !race) clearInterval(timer);
        }, GAME_CONFIG.race.progressIntervalMs);
        openRace({
          test,
          passages,
          lanes: [{ id: 'host', name: players.active.name, badge: players.active.badge, you: true }, ...bots.map((b) => ({ id: b.id, name: b.name, badge: b.badge, you: false }))],
          you: 'host',
          startAt,
          isHost: true,
          sendProgress: (at, ms) => set('host', (r) => ({ ...r, at, ms })),
          sendFinish: (result, at = length) => set('host', (r) => ({ ...r, at, ms: result.ms, result })),
          onAgain: () => {
            clearInterval(timer);
            startDemo();
          },
          onLobby: () => {
            clearInterval(timer);
            endRace();
          },
        });
      };
      startDemo();
    }
    // `?coop=demo` plays co-op Free Play (M45b) with bot teammates (no network), for screenshots:
    // `&bots=40,30` sets their WPM. They type the most urgent creature they may start, with a slip now and then.
    if (params.get('coop') === 'demo') {
      const speeds = (params.get('bots') ?? '40,30').split(',').map(Number).filter((n) => n > 0).slice(0, 3);
      const bots = speeds.map((wpm, i) => ({ id: `p${i + 1}`, wpm, name: ['Ada', 'Sam', 'Kit'][i] ?? `Bot ${i + 1}`, badge: ['teal', 'crimson', 'gold'][i] ?? 'moss', nextAt: 0 }));
      setCoop(game, { id: 'host', name: players.active.name, badge: players.active.badge }, bots);
      void packReady().then(() => after(actions.start));
      let clock = 0;
      renderer.app.ticker.add((ticker) => {
        if (game.phase !== 'playing' || !game.coop) return;
        clock += ticker.deltaMS;
        for (const bot of bots) {
          if (clock < bot.nextAt) continue;
          // A key every so often at the bot's speed, a little uneven, like a person.
          bot.nextAt = clock + (60_000 / (bot.wpm * 5)) * (0.6 + Math.random() * 0.8);
          const key = nextKeyFor(game, bot.id, (t) => t.x < 1180 && isRevealed(t));
          if (key === null) continue;
          typeCharAs(game, bot.id, Math.random() < 0.04 ? 'q' : key);
        }
      });
    }
    // `?boss=spill|vanish|squid|carbon|doubler|lamp` starts a Free Play page with that boss (development builds only), for testing and screenshots.
    // `?boss=finale` starts the Finale: GAME_CONFIG.boss.finale.bosses back to back.
    const finaleParam = params.get('boss') === 'finale';
    const bossParam = finaleParam ? GAME_CONFIG.boss.finale.bosses[0]! : (params.get('boss') as BossKind | null);
    if (import.meta.env.DEV && bossParam && ALL_BOSS_KINDS.includes(bossParam)) {
      void packReady().then(() =>
        after(() => {
          setContent(game, contentFor(store.data.keys));
          startPractice(game);
          Object.assign(game.page, { hasBoss: true, bossKind: bossParam, bossSpawned: false });
          if (finaleParam) game.page.finale = { next: GAME_CONFIG.boss.finale.bosses.slice(1), gapMs: 0 };
          // Like a real boss page: a Scrawler page with nothing but the boss.
          game.page.params.kind = 'blotling';
          game.page.params.size = 0;
          beginPage(game);
          loop.reset();
        }),
      );
    }
    (window as unknown as { inkling: unknown }).inkling = { world: game, loop, renderer, speed: devSpeed, finishLog, get pack() { return pack; }, get fairCopy() { return fairCopy; }, store, menu, openKeys, openSaves, openSettings: openSettingsDialog, openVocab };
  }
}

/** Fade out the first screen from index.html once the game is ready (M28). */
function hideSplash(): void {
  // Lets Lighthouse (and the browser's performance tools) show when the game became usable.
  performance.mark('inky-keys:menu-ready');
  const splash = document.getElementById('splash');
  if (!splash) return;
  splash.classList.add('gone');
  setTimeout(() => splash.remove(), 300);
}

main().catch((error: unknown) => {
  console.error(error);
});
