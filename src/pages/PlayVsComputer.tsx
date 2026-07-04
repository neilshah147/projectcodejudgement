import { useEffect, useState } from 'react';


export default function PlayVsComputer() {


    /* ----- SCAFFOLD UI HINTS (page-builder agent: READ these, then replace the slot in the JSX below. This comment is guidance only and is never rendered.) -----
        PAGE: Play Vs Computer
        DESCRIPTION: This page is the full single-player game experience against a computer opponent, letting the user pick easy, medium, or hard difficulty, then play all 13 rounds with bidding, the blind round, trick-taking, live score tracking, and a toggleable round history table. Users see bid status colors, computer thinking delays, and trick-resolution animations here.

        AVAILABLE STATE & HANDLERS (already wired to real services — prefer these, but feel free to add more local state, derived values, or rename for clarity):

        UI GUIDELINES (pick what fits the page best):
          - Choose any display that fits the data: table, cards, kanban, list, hero+grid, split-pane, timeline, etc.
          - Create/edit forms should live inside a <Dialog> or <Sheet> opened by a button — not statically inline on the page
          - Show loading skeletons or spinners while loading flags are true, and a friendly empty state when arrays are empty
          - Free to add local UI state (search text, selected tab, filter, sort, hover, etc.), derived values, and small helper components
          - Free to add utility imports (icons from lucide-react, shadcn/ui primitives, date/format helpers, cn, toast, etc.)

        HARD RULES (project conventions — these MUST hold):
          - Do NOT inline arrays as the data source for list views — always read from the state above
          - Do NOT call apiService directly or import a new {entity}Service — the services already imported above are the only data source
          - Do NOT build GLOBAL navigation chrome on this page: no top header / navbar / top-nav, no sidebar, no global search bar, and no cart / wishlist / account / profile / sign-in nav icons. The AppLayout already renders all of that on EVERY page — duplicating it produces two stacked headers. Build ONLY this page's own content (page-local filters, this page's action buttons, row/card links, dialogs).
    ----- end hints ----- */
    /* ============== TYPES ============== */
    type Suit = 'S' | 'H' | 'C' | 'D';
    type Rank = '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K' | 'A';
    type Card = { id: string; suit: Suit; rank: Rank };
    type Phase = 'idle' | 'bidding' | 'lockedIn' | 'blindBid' | 'blindReveal' | 'playing' | 'trickReveal' | 'roundEnd' | 'gameOver';
    type Difficulty = 'easy' | 'medium' | 'hard';
    type RoundResult = {
      round: number; trump: Suit; cardsCount: number;
      playerBid: number; computerBid: number;
      playerTricks: number; computerTricks: number;
      playerPoints: number; computerPoints: number;
    };

    /* ============== CONSTANTS ============== */
    const ROUND_CARDS = [7, 6, 5, 4, 3, 2, 1, 2, 3, 4, 5, 6, 7];
    const TRUMP_ORDER: Suit[] = ['S', 'H', 'C', 'D', 'S', 'H', 'C', 'D', 'S', 'H', 'C', 'D', 'S'];
    const SUIT_NAMES: Record<Suit, string> = { S: 'Spades', H: 'Hearts', C: 'Clubs', D: 'Diamonds' };
    const SUIT_COLORS: Record<Suit, string> = { S: '#93c5fd', H: '#fca5a5', C: '#86efac', D: '#fdba74' };
    const SUIT_GLYPH: Record<Suit, string> = { S: '♠', H: '♥', C: '♣', D: '♦' };
    const RANK_VAL: Record<Rank, number> = {
      '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, '10': 10,
      'J': 11, 'Q': 12, 'K': 13, 'A': 14,
    };

    /* ============== STATE ============== */
    const [phase, setPhase] = useState<Phase>('idle');
    const [difficulty, setDifficulty] = useState<Difficulty>('medium');
    const [roundIndex, setRoundIndex] = useState(0);
    const [playerHand, setPlayerHand] = useState<Card[]>([]);
    const [computerHand, setComputerHand] = useState<Card[]>([]);
    const [playerBid, setPlayerBid] = useState<number | null>(null);
    const [computerBid, setComputerBid] = useState<number | null>(null);
    const [playerTricks, setPlayerTricks] = useState(0);
    const [computerTricks, setComputerTricks] = useState(0);
    const [currentTrick, setCurrentTrick] = useState<{ card: Card; playedBy: 'player' | 'computer' }[]>([]);
    const [leadSuit, setLeadSuit] = useState<Suit | null>(null);
    const [trumpSuit, setTrumpSuit] = useState<Suit>('S');
    const [cardsThisRound, setCardsThisRound] = useState(7);
    const [playerScore, setPlayerScore] = useState(0);
    const [computerScore, setComputerScore] = useState(0);
    const [history, setHistory] = useState<RoundResult[]>([]);
    const [computerThinking, setComputerThinking] = useState(false);
    const [historySortNewest, setHistorySortNewest] = useState(true);
    const [lastTrickWinner, setLastTrickWinner] = useState<'player' | 'computer' | null>(null);

    /* ============== HELPERS ============== */
    function buildDeck(): Card[] {
      const suits: Suit[] = ['S', 'H', 'C', 'D'];
      const ranks: Rank[] = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
      const d: Card[] = [];
      for (const s of suits) for (const r of ranks) d.push({ id: s + r, suit: s, rank: r });
      return d;
    }
    function shuffle<T>(arr: T[]): T[] {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    }
    function aiBidFn(hand: Card[], count: number): number {
      let est = 0;
      for (const c of hand) {
        if (c.suit === trumpSuit && RANK_VAL[c.rank] >= 12) est += 1;
        else if (c.suit === trumpSuit && RANK_VAL[c.rank] >= 10) est += 0.5;
      }
      let bid: number;
      if (difficulty === 'easy') bid = Math.floor(Math.random() * (count + 1));
      else bid = Math.round(est);
      return Math.min(count, Math.max(0, bid));
    }
    function aiPlayFn(hand: Card[], lead: Suit | null): Card {
      const sorted = hand.slice().sort((a, b) => {
        const at = a.suit === trumpSuit ? 1 : 0;
        const bt = b.suit === trumpSuit ? 1 : 0;
        if (at !== bt) return bt - at;
        return RANK_VAL[b.rank] - RANK_VAL[a.rank];
      });
      if (!lead) return sorted[0];
      const follow = hand.filter(c => c.suit === lead);
      if (follow.length > 0) {
        const fs = follow.slice().sort((a, b) => RANK_VAL[b.rank] - RANK_VAL[a.rank]);
        if (difficulty === 'easy') return fs[Math.floor(Math.random() * fs.length)];
        if (difficulty === 'medium') return fs[0];
        return fs[Math.floor(fs.length / 2)];
      }
      if (difficulty === 'hard') {
        const tr = hand.filter(c => c.suit === trumpSuit);
        if (tr.length > 0) return tr.slice().sort((a, b) => RANK_VAL[a.rank] - RANK_VAL[b.rank])[0];
      }
      const disc = hand.filter(c => c.suit !== trumpSuit);
      if (disc.length > 0) return disc.sort((a, b) => RANK_VAL[b.rank] - RANK_VAL[a.rank])[0];
      return sorted[sorted.length - 1];
    }
    function trickWinnerFn(
      trick: { card: Card; playedBy: 'player' | 'computer' }[],
      trump: Suit,
      lead: Suit | null
    ): 'player' | 'computer' {
      const trumps = trick.filter(t => t.card.suit === trump);
      if (trumps.length > 0) {
        return trumps.reduce((a, b) => (RANK_VAL[a.card.rank] >= RANK_VAL[b.card.rank] ? a : b)).playedBy;
      }
      if (!lead) return trick[0].playedBy;
      const follow = trick.filter(t => t.card.suit === lead);
      return follow.reduce((a, b) => (RANK_VAL[a.card.rank] >= RANK_VAL[b.card.rank] ? a : b)).playedBy;
    }
    function statusOf(bid: number | null, tricks: number, remaining: number): 'pending' | 'on_track' | 'over' | 'cannot_reach' {
      if (bid === null) return 'pending';
      if (tricks > bid) return 'over';
      if (tricks + remaining < bid) return 'cannot_reach';
      return 'on_track';
    }
    function statusStyle(s: ReturnType<typeof statusOf>) {
      switch (s) {
        case 'on_track':
          return { bg: 'bg-emerald-700/60 border-emerald-400/40', text: 'text-emerald-100', label: 'On track' };
        case 'over':
          return { bg: 'bg-red-700/70 border-red-400/50', text: 'text-red-100', label: 'Over bid' };
        case 'cannot_reach':
          return { bg: 'bg-amber-700/60 border-amber-400/40', text: 'text-amber-100', label: 'Cannot reach' };
        default:
          return { bg: 'bg-emerald-900/40 border-emerald-500/20', text: 'text-emerald-200/60', label: 'Awaiting bid' };
      }
    }
    function PlayingCard({ card, faceUp, highlight }: { card: Card; faceUp?: boolean; highlight?: boolean }) {
      if (!faceUp) {
        return (
          <div
            className="relative h-24 w-16 rounded-lg border border-amber-400/40 bg-gradient-to-br from-rose-900 via-rose-800 to-rose-950 shadow-md"
            aria-label="face-down card"
          >
            <div className="absolute inset-1 rounded border border-amber-400/20" />
            <div className="absolute inset-0 flex items-center justify-center text-amber-300/30 font-heading text-lg font-bold">
              ?
            </div>
          </div>
        );
      }
      return (
        <div
          className={
            'relative h-24 w-16 rounded-lg border bg-white shadow-md ' +
            (highlight
              ? 'ring-2 ring-amber-400 ring-offset-2 ring-offset-emerald-950 border-amber-400'
              : 'border-slate-300')
          }
        >
          <div className="absolute top-1 left-1.5 text-center leading-none">
            <div className="font-heading text-[11px] font-bold text-slate-900">{card.rank}</div>
            <div className="text-base font-bold" style={{ color: SUIT_COLORS[card.suit] }}>
              {SUIT_GLYPH[card.suit]}
            </div>
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-3xl font-bold" style={{ color: SUIT_COLORS[card.suit] }}>
              {SUIT_GLYPH[card.suit]}
            </div>
          </div>
          <div className="absolute bottom-1 right-1.5 rotate-180 text-center leading-none">
            <div className="font-heading text-[11px] font-bold text-slate-900">{card.rank}</div>
            <div className="text-base font-bold" style={{ color: SUIT_COLORS[card.suit] }}>
              {SUIT_GLYPH[card.suit]}
            </div>
          </div>
        </div>
      );
    }
    function ThinkingDots() {
      return (
        <span className="inline-flex items-center gap-1" aria-label="thinking">
          <span className="h-2 w-2 animate-pulse rounded-full bg-amber-400" style={{ animationDelay: '0ms' }} />
          <span className="h-2 w-2 animate-pulse rounded-full bg-amber-400" style={{ animationDelay: '150ms' }} />
          <span className="h-2 w-2 animate-pulse rounded-full bg-amber-400" style={{ animationDelay: '300ms' }} />
        </span>
      );
    }

    /* ============== HANDLERS ============== */
    function beginRound(idx: number) {
      const deck = shuffle(buildDeck());
      const cnt = ROUND_CARDS[idx];
      setRoundIndex(idx);
      setCardsThisRound(cnt);
      setTrumpSuit(TRUMP_ORDER[idx]);
      setPlayerHand(deck.slice(0, cnt));
      setComputerHand(deck.slice(cnt, cnt * 2));
      setPlayerBid(null);
      setComputerBid(null);
      setPlayerTricks(0);
      setComputerTricks(0);
      setCurrentTrick([]);
      setLeadSuit(null);
      setLastTrickWinner(null);
      if (cnt === 1) setPhase('blindBid');
      else setPhase('bidding');
    }
    function startGame(d: Difficulty) {
      setDifficulty(d);
      setPlayerScore(0);
      setComputerScore(0);
      setHistory([]);
      beginRound(0);
    }
    function resetGame() {
      setPhase('idle');
      setRoundIndex(0);
      setPlayerScore(0);
      setComputerScore(0);
      setHistory([]);
      setPlayerHand([]);
      setComputerHand([]);
    }
    function submitPlayerBid(v: number) {
      if (playerBid !== null || phase !== 'bidding') return;
      setPlayerBid(v);
      setComputerThinking(true);
      setTimeout(() => {
        const cb = aiBidFn(computerHand, cardsThisRound);
        setComputerBid(cb);
        setComputerThinking(false);
        setPhase('lockedIn');
        setTimeout(() => {
          setPhase('playing');
          if (roundIndex % 2 === 1) {
            const card = aiPlayFn(computerHand, null);
            setComputerHand(h => h.filter(c => c.id !== card.id));
            setCurrentTrick([{ card, playedBy: 'computer' }]);
            setLeadSuit(card.suit);
          }
        }, 2000);
      }, 1500 + Math.random() * 500);
    }
    function submitBlindBid(v: 0 | 1) {
      if (playerBid !== null || phase !== 'blindBid') return;
      setPlayerBid(v);
      setComputerThinking(true);
      setTimeout(() => {
        const cb: 0 | 1 = Math.random() < 0.5 ? 0 : 1;
        setComputerBid(cb);
        setComputerThinking(false);
        const pCard = playerHand[0];
        const cCard = computerHand[0];
        let pWins: boolean;
        if (pCard.suit === trumpSuit && cCard.suit !== trumpSuit) pWins = true;
        else if (cCard.suit === trumpSuit && pCard.suit !== trumpSuit) pWins = false;
        else pWins = RANK_VAL[pCard.rank] >= RANK_VAL[cCard.rank];
        if (pWins) setPlayerTricks(t => t + 1);
        else setComputerTricks(t => t + 1);
        setPhase('blindReveal');
        setTimeout(() => finishRound(), 3000);
      }, 1500);
    }
    function playMyCard(cardId: string) {
      if (phase !== 'playing') return;
      const card = playerHand.find(c => c.id === cardId);
      if (!card) return;
      if (leadSuit && currentTrick.length === 1) {
        const hasLead = playerHand.some(c => c.suit === leadSuit);
        if (hasLead && card.suit !== leadSuit) return;
      }
      const remP = playerHand.length - 1;
      const remC = computerHand.length;
      setPlayerHand(h => h.filter(c => c.id !== cardId));
      const newTrick = [...currentTrick, { card, playedBy: 'player' as const }];
      setCurrentTrick(newTrick);
      if (currentTrick.length === 0) setLeadSuit(card.suit);
      if (newTrick.length === 2) {
        resolveTrick(newTrick, remP, remC);
      } else {
        setComputerThinking(true);
        setTimeout(() => {
          const aiCard = aiPlayFn(computerHand, leadSuit);
          setComputerHand(h => h.filter(c => c.id !== aiCard.id));
          const trick2 = [...newTrick, { card: aiCard, playedBy: 'computer' as const }];
          setCurrentTrick(trick2);
          setComputerThinking(false);
          resolveTrick(trick2, remP, remC - 1);
        }, 1500 + Math.random() * 500);
      }
    }
    function resolveTrick(
      trick: { card: Card; playedBy: 'player' | 'computer' }[],
      remP: number,
      remC: number
    ) {
      const winner = trickWinnerFn(trick, trumpSuit, leadSuit);
      setLastTrickWinner(winner);
      if (winner === 'player') setPlayerTricks(t => t + 1);
      else setComputerTricks(t => t + 1);
      setPhase('trickReveal');
      setTimeout(() => {
        setCurrentTrick([]);
        setLeadSuit(null);
        setLastTrickWinner(null);
        if (remP === 0 && remC === 0) {
          finishRound();
        } else {
          setPhase('playing');
          if (winner === 'computer') {
            const card = aiPlayFn(computerHand, null);
            setComputerHand(h => h.filter(c => c.id !== card.id));
            setCurrentTrick([{ card, playedBy: 'computer' }]);
            setLeadSuit(card.suit);
          }
        }
      }, 2200);
    }
    function finishRound() {
      const pB = playerBid ?? 0;
      const cB = computerBid ?? 0;
      const pT = playerTricks;
      const cT = computerTricks;
      const blind = cardsThisRound === 1;
      let pPts = 0;
      let cPts = 0;
      if (blind) {
        pPts = pB === 1 ? (pT === 1 ? 11 : -1) : (pT === 1 ? 1 : 0);
        cPts = cB === 1 ? (cT === 1 ? 11 : -1) : (cT === 1 ? 1 : 0);
      } else {
        pPts = pB === pT ? 10 + pT : 0;
        cPts = cB === cT ? 10 + cT : 0;
      }
      setPlayerScore(s => s + pPts);
      setComputerScore(s => s + cPts);
      setHistory(h => [
        ...h,
        {
          round: roundIndex + 1,
          trump: trumpSuit,
          cardsCount: cardsThisRound,
          playerBid: pB,
          computerBid: cB,
          playerTricks: pT,
          computerTricks: cT,
          playerPoints: pPts,
          computerPoints: cPts,
        },
      ]);
      if (roundIndex + 1 >= 13) setPhase('gameOver');
      else setPhase('roundEnd');
    }
    function nextRound() {
      beginRound(roundIndex + 1);
    }
    function playAgain() {
      startGame(difficulty);
    }
    function startNew() {
      setPhase('idle');
    }

    /* ============== DERIVED ============== */
    const sortedHistory = historySortNewest ? history.slice().reverse() : history;
    const isBlindRound = cardsThisRound === 1;
    const pStat = statusOf(playerBid, playerTricks, playerHand.length);
    const cStat = statusOf(computerBid, computerTricks, computerHand.length);
    const pVis = statusStyle(pStat);
    const cVis = statusStyle(cStat);

    /* ============== RENDER ============== */
    return (
      <div className="space-y-6 p-6 md:p-8">
        {/* ===== TITLE BAR ===== */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-heading text-3xl font-bold text-amber-400 md:text-4xl">
              Play vs Computer
            </h1>
            <p className="text-sm text-emerald-100/70">
              Thirteen rounds. Thirteen bids. One judgement.
            </p>
          </div>
          {phase !== 'idle' && (
            <button
              onClick={resetGame}
              className="rounded-lg border border-amber-400/40 bg-emerald-900/60 px-3 py-1.5 text-sm font-medium text-amber-300 transition hover:bg-emerald-800"
            >
              New Game
            </button>
          )}
        </div>

        {phase === 'idle' ? (
          /* ===== DIFFICULTY SELECTOR ===== */
          <div className="mx-auto max-w-2xl rounded-2xl border border-amber-400/20 bg-gradient-to-br from-emerald-900/70 to-emerald-950/70 p-6 shadow-2xl backdrop-blur md:p-8">
            <h2 className="font-heading text-2xl font-bold text-amber-300">Choose Your Opponent</h2>
            <p className="mt-1 text-sm text-emerald-100/70">
              Pick a difficulty. Bid carefully. Win the judgement.
            </p>
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {(['easy', 'medium', 'hard'] as Difficulty[]).map(d => (
                <button
                  key={d}
                  onClick={() => startGame(d)}
                  className="group rounded-xl border border-emerald-700/40 bg-emerald-900/40 p-5 text-left transition hover:border-amber-400/60 hover:bg-emerald-800/60"
                >
                  <div className="font-heading text-xl font-bold capitalize text-amber-300">{d}</div>
                  <div className="mt-2 text-xs text-emerald-100/70">
                    {d === 'easy' && 'Computer bids at random — easy practice rounds.'}
                    {d === 'medium' && 'Computer counts trumps and high cards. A balanced match.'}
                    {d === 'hard' && 'Computer follows suit smartly and saves trumps. Sharp bidding required.'}
                  </div>
                </button>
              ))}
            </div>
            <div className="mt-6 rounded-lg bg-emerald-950/40 p-4 text-xs text-emerald-100/70">
              <strong className="text-amber-300">How to play:</strong> Across 13 rounds (7-6-5-4-3-2-1-2-3-4-5-6-7 cards each), bid the number of tricks you'll win. Match your bid exactly to score 10 + tricks. Miss? Zero points. The blind round (round 7) is its own beast: bid blind, then cards reveal.
            </div>
          </div>
        ) : (
          /* ===== GAME BOARD ===== */
          <>
            {/* Top status strip */}
            <div className="rounded-2xl border border-amber-400/20 bg-gradient-to-br from-emerald-900/80 via-emerald-950/80 to-black/80 shadow-2xl">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-400/20 bg-emerald-950/40 p-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-full bg-amber-400/20 px-3 py-1 font-heading text-sm font-bold text-amber-300">
                    Round {roundIndex + 1} / 13
                  </span>
                  <span className="text-sm text-emerald-100/70">
                    Trump:{' '}
                    <span className="font-bold" style={{ color: SUIT_COLORS[trumpSuit] }}>
                      {SUIT_GLYPH[trumpSuit]} {SUIT_NAMES[trumpSuit]}
                    </span>
                  </span>
                  <span className="text-sm text-emerald-100/70">
                    Cards: <span className="font-bold text-amber-300">{cardsThisRound}</span>
                  </span>
                  <span className="rounded-full border border-emerald-400/30 bg-emerald-900/60 px-2 py-0.5 text-xs font-medium capitalize text-emerald-100">
                    {difficulty}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="rounded-full border border-emerald-400/30 bg-emerald-900/60 px-3 py-1 text-emerald-100">
                    You: <span className="font-bold text-amber-300">{playerScore}</span>
                  </span>
                  <span className="rounded-full border border-emerald-400/30 bg-emerald-900/60 px-3 py-1 text-emerald-100">
                    CPU: <span className="font-bold text-amber-300">{computerScore}</span>
                  </span>
                </div>
              </div>

              {/* COMPUTER PANEL */}
              <div className="grid grid-cols-1 gap-4 p-4 md:p-6">
                <div className="rounded-xl border border-emerald-700/40 bg-emerald-950/60 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-heading text-sm font-bold text-amber-300">Computer</span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-xs font-medium ${cVis.bg} ${cVis.text}`}
                    >
                      {cVis.label}
                    </span>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-emerald-100/70 sm:grid-cols-3">
                    <div>
                      Bid: <span className="font-bold text-amber-300">{computerBid ?? '—'}</span>
                    </div>
                    <div>
                      Tricks: <span className="font-bold text-amber-300">{computerTricks}</span>
                    </div>
                    <div>
                      Cards left: <span className="font-bold text-amber-300">{computerHand.length}</span>
                    </div>
                  </div>
                  <div className="mt-3 flex min-h-[3rem] flex-wrap gap-1.5">
                    {computerHand.length === 0 ? (
                      <span className="text-xs text-emerald-100/40">No cards remaining</span>
                    ) : (
                      computerHand.map(c => (
                        <div
                          key={c.id}
                          className="relative h-12 w-8 rounded-md border border-amber-400/30 bg-gradient-to-br from-rose-900 via-rose-800 to-rose-950 shadow"
                        >
                          <div className="absolute inset-0.5 rounded border border-amber-400/20" />
                          <div className="absolute inset-0 flex items-center justify-center text-amber-300/30 font-heading text-[10px] font-bold">
                            ?
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* TRICK AREA */}
              <div className="relative mx-4 mb-4 rounded-xl border border-amber-400/20 bg-gradient-to-br from-emerald-950 via-emerald-900 to-black p-4 md:mx-6 md:mb-6">
                <div className="absolute top-2 left-3 text-xs font-medium uppercase tracking-wider text-amber-300/60">
                  Trick
                </div>
                {currentTrick.length === 0 && phase === 'playing' && (
                  <div className="flex h-32 items-center justify-center pt-6 text-sm text-emerald-100/50">
                    Waiting for a card…
                  </div>
                )}
                <div className="grid grid-cols-2 gap-4 pt-4">
                  <div className="flex flex-col items-center">
                    <div className="mb-2 text-xs font-medium text-emerald-100/60">Computer</div>
                    {(() => {
                      const t = currentTrick.find(x => x.playedBy === 'computer');
                      if (t) {
                        return (
                          <PlayingCard
                            card={t.card}
                            faceUp
                            highlight={lastTrickWinner === 'computer'}
                          />
                        );
                      }
                      return (
                        <div className="flex h-24 w-16 items-center justify-center rounded-lg border-2 border-dashed border-emerald-700/40">
                          {computerThinking && phase === 'playing' ? <ThinkingDots /> : <span className="text-xs text-emerald-100/30">—</span>}
                        </div>
                      );
                    })()}
                  </div>
                  <div className="flex flex-col items-center">
                    <div className="mb-2 text-xs font-medium text-emerald-100/60">You</div>
                    {(() => {
                      const t = currentTrick.find(x => x.playedBy === 'player');
                      if (t) {
                        return (
                          <PlayingCard
                            card={t.card}
                            faceUp
                            highlight={lastTrickWinner === 'player'}
                          />
                        );
                      }
                      return (
                        <div className="flex h-24 w-16 items-center justify-center rounded-lg border-2 border-dashed border-emerald-700/40">
                          <span className="text-xs text-emerald-100/30">—</span>
                        </div>
                      );
                    })()}
                  </div>
                </div>

                {phase === 'trickReveal' && lastTrickWinner && (
                  <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/65 backdrop-blur-sm">
                    <div className="rounded-xl border border-amber-400 bg-amber-400/20 px-6 py-3 text-center">
                      <div className="text-xs uppercase tracking-wider text-amber-300/80">Trick won by</div>
                      <div className="font-heading text-2xl font-bold text-amber-300">
                        {lastTrickWinner === 'player' ? 'You' : 'Computer'}
                      </div>
                    </div>
                  </div>
                )}

                {phase === 'lockedIn' && (
                  <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/70 backdrop-blur-sm">
                    <div className="text-center">
                      <div className="font-heading text-3xl font-bold text-amber-400 animate-pulse">
                        Bids Locked In
                      </div>
                      <div className="mt-2 text-sm text-emerald-100/70">
                        Play begins in a moment…
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* PLAYER PANEL */}
              <div className="px-4 pb-4 md:px-6 md:pb-6">
                <div className="rounded-xl border border-amber-400/30 bg-emerald-950/60 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-heading text-sm font-bold text-amber-300">Your Hand</span>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-100/70">
                      <span>
                        Bid: <span className="font-bold text-amber-300">{playerBid ?? '—'}</span>
                      </span>
                      <span>
                        Tricks: <span className="font-bold text-amber-300">{playerTricks}</span>
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-xs font-medium ${pVis.bg} ${pVis.text}`}
                      >
                        {pVis.label}
                      </span>
                    </div>
                  </div>
                  {playerHand.length > 0 ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {playerHand.map(c => {
                        const illegal =
                          !!leadSuit &&
                          currentTrick.length === 1 &&
                          playerHand.some(h => h.suit === leadSuit) &&
                          c.suit !== leadSuit;
                        const disabled = phase !== 'playing' || illegal;
                        return (
                          <button
                            key={c.id}
                            onClick={() => playMyCard(c.id)}
                            disabled={disabled}
                            title={illegal ? `Must follow ${SUIT_NAMES[leadSuit!]}` : `Play ${c.rank}${SUIT_GLYPH[c.suit]}`}
                            className={`transition-transform ${
                              disabled
                                ? 'cursor-not-allowed opacity-30 grayscale'
                                : 'cursor-pointer hover:-translate-y-2'
                            }`}
                          >
                            <PlayingCard card={c} faceUp />
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="mt-3 rounded-lg border border-dashed border-emerald-700/40 p-6 text-center text-sm text-emerald-100/50">
                      No cards in hand
                    </div>
                  )}
                  {phase === 'playing' && computerThinking && (
                    <div className="mt-3 flex items-center gap-2 text-xs text-emerald-100/70">
                      <ThinkingDots />
                      <span>Computer is thinking…</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* ===== ACTION PANEL ===== */}
            {phase === 'bidding' && (
              <div className="rounded-2xl border border-amber-400/30 bg-emerald-900/40 p-6">
                <h3 className="font-heading text-lg font-bold text-amber-300">
                  Your Bid — Round {roundIndex + 1}
                </h3>
                <p className="mt-1 text-sm text-emerald-100/70">
                  How many tricks will you win? {cardsThisRound} card{cardsThisRound !== 1 ? 's' : ''} dealt.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {Array.from({ length: cardsThisRound + 1 }, (_, i) => i).map(v => (
                    <button
                      key={v}
                      onClick={() => submitPlayerBid(v)}
                      disabled={computerThinking}
                      className="h-12 w-12 rounded-lg border border-amber-400/40 bg-emerald-950 font-heading text-lg font-bold text-amber-300 transition hover:bg-amber-400 hover:text-emerald-950 disabled:opacity-50"
                    >
                      {v}
                    </button>
                  ))}
                </div>
                {computerThinking && (
                  <div className="mt-4 flex items-center gap-2 text-sm text-emerald-100/70">
                    <ThinkingDots />
                    <span>Computer is bidding…</span>
                  </div>
                )}
              </div>
            )}

            {phase === 'blindBid' && (
              <div className="rounded-2xl border-2 border-amber-400/40 bg-gradient-to-br from-emerald-900/60 to-emerald-950/60 p-6">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-amber-400 px-2 py-0.5 text-xs font-bold uppercase text-emerald-950">
                    Blind Round
                  </span>
                  <h3 className="font-heading text-lg font-bold text-amber-300">Round 7 — Judge Blind</h3>
                </div>
                <p className="mt-2 text-sm text-emerald-100/70">
                  Each of you holds one card face-down. Bid whether you'll win the trick. After both bids, cards reveal.
                </p>
                <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div className="flex flex-col items-center rounded-lg border border-emerald-700/40 bg-emerald-950/50 p-4">
                    <div className="mb-2 text-xs font-medium text-emerald-100/60">Your card (face-down)</div>
                    <PlayingCard card={playerHand[0]} faceUp={false} />
                  </div>
                  <div className="flex flex-col items-center rounded-lg border border-emerald-700/40 bg-emerald-950/50 p-4">
                    <div className="mb-2 text-xs font-medium text-emerald-100/60">Their card (face-down)</div>
                    <PlayingCard card={computerHand[0]} faceUp={false} />
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  {([0, 1] as const).map(v => (
                    <button
                      key={v}
                      onClick={() => submitBlindBid(v)}
                      disabled={computerThinking}
                      className="rounded-xl border border-amber-400/40 bg-emerald-950 px-6 py-3 font-heading text-lg font-bold text-amber-300 transition hover:bg-amber-400 hover:text-emerald-950 disabled:opacity-50"
                    >
                      Bid {v}
                    </button>
                  ))}
                </div>
                {computerThinking && (
                  <div className="mt-4 flex items-center justify-center gap-2 text-sm text-emerald-100/70">
                    <ThinkingDots />
                    <span>Computer is bidding…</span>
                  </div>
                )}
              </div>
            )}

            {phase === 'blindReveal' && (
              <div className="rounded-2xl border border-amber-400/40 bg-emerald-900/40 p-6">
                <h3 className="font-heading text-lg font-bold text-amber-300">Cards Reveal</h3>
                <div className="mt-4 grid grid-cols-2 gap-6">
                  <div className="text-center">
                    <div className="mb-2 text-xs uppercase text-emerald-100/60">
                      Computer — Bid {computerBid}
                    </div>
                    <div className="flex justify-center">
                      <PlayingCard
                        card={computerHand[0]}
                        faceUp
                        highlight={computerTricks > playerTricks}
                      />
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="mb-2 text-xs uppercase text-emerald-100/60">
                      You — Bid {playerBid}
                    </div>
                    <div className="flex justify-center">
                      <PlayingCard
                        card={playerHand[0]}
                        faceUp
                        highlight={playerTricks > computerTricks}
                      />
                    </div>
                  </div>
                </div>
                <div className="mt-6 text-center">
                  <div className="font-heading text-xl text-amber-300">
                    {playerTricks > computerTricks
                      ? 'You win the trick!'
                      : computerTricks > playerTricks
                        ? 'Computer wins the trick.'
                        : 'Tied — house rules apply.'}
                  </div>
                </div>
              </div>
            )}

            {phase === 'roundEnd' && (
              <div className="rounded-2xl border border-amber-400/30 bg-emerald-900/40 p-6">
                <h3 className="font-heading text-xl font-bold text-amber-300">
                  Round {roundIndex + 1} Complete
                </h3>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-lg border border-emerald-700/40 bg-emerald-950/60 p-3 text-sm">
                    <div className="text-xs uppercase tracking-wider text-emerald-100/60">You</div>
                    <div className="mt-1">
                      Bid {playerBid} · Tricks {playerTricks}
                    </div>
                    <div className="font-heading text-lg text-amber-300">
                      +{history[history.length - 1]?.playerPoints ?? 0} pts
                    </div>
                  </div>
                  <div className="rounded-lg border border-emerald-700/40 bg-emerald-950/60 p-3 text-sm">
                    <div className="text-xs uppercase tracking-wider text-emerald-100/60">Computer</div>
                    <div className="mt-1">
                      Bid {computerBid} · Tricks {computerTricks}
                    </div>
                    <div className="font-heading text-lg text-amber-300">
                      +{history[history.length - 1]?.computerPoints ?? 0} pts
                    </div>
                  </div>
                </div>
                <div className="mt-4 text-center text-sm text-emerald-100/70">
                  Running totals — You:{' '}
                  <span className="font-bold text-amber-300">{playerScore}</span> · Computer:{' '}
                  <span className="font-bold text-amber-300">{computerScore}</span>
                </div>
                <div className="mt-5 text-center">
                  <button
                    onClick={nextRound}
                    className="rounded-lg bg-amber-400 px-6 py-2 font-heading font-bold text-emerald-950 transition hover:bg-amber-300"
                  >
                    Next Round →
                  </button>
                </div>
              </div>
            )}

            {phase === 'gameOver' && (
              <div className="rounded-2xl border-2 border-amber-400/50 bg-gradient-to-br from-emerald-900/70 to-emerald-950/70 p-6 text-center shadow-2xl md:p-8">
                <h3 className="font-heading text-3xl font-bold text-amber-400">
                  {playerScore > computerScore
                    ? 'You Win!'
                    : playerScore < computerScore
                      ? 'Computer Wins'
                      : "It's a Tie!"}
                </h3>
                <p className="mt-2 text-sm text-emerald-100/70">
                  All 13 rounds played at <span className="capitalize text-amber-300">{difficulty}</span> difficulty.
                </p>
                <div className="mx-auto mt-6 grid max-w-md grid-cols-2 gap-4">
                  <div className="rounded-xl border border-emerald-700/40 bg-emerald-950/60 p-4">
                    <div className="text-xs uppercase tracking-wider text-emerald-100/60">You</div>
                    <div className="font-heading text-3xl text-amber-300">{playerScore}</div>
                  </div>
                  <div className="rounded-xl border border-emerald-700/40 bg-emerald-950/60 p-4">
                    <div className="text-xs uppercase tracking-wider text-emerald-100/60">Computer</div>
                    <div className="font-heading text-3xl text-amber-300">{computerScore}</div>
                  </div>
                </div>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button
                    onClick={playAgain}
                    className="rounded-lg bg-amber-400 px-6 py-2 font-heading font-bold text-emerald-950 transition hover:bg-amber-300"
                  >
                    Play Again ({difficulty})
                  </button>
                  <button
                    onClick={startNew}
                    className="rounded-lg border border-amber-400/40 bg-emerald-900/60 px-6 py-2 font-heading font-bold text-amber-300 transition hover:bg-emerald-800"
                  >
                    Change Difficulty
                  </button>
                </div>
              </div>
            )}

            {/* ===== ROUND HISTORY ===== */}
            <div className="overflow-hidden rounded-2xl border border-emerald-700/40 bg-emerald-900/40">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-400/20 p-4">
                <h3 className="font-heading text-lg font-bold text-amber-300">Round History</h3>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-emerald-100/60">Sort:</span>
                  <button
                    onClick={() => setHistorySortNewest(true)}
                    className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                      historySortNewest
                        ? 'bg-amber-400 text-emerald-950'
                        : 'bg-emerald-950 text-emerald-100 hover:bg-emerald-800'
                    }`}
                  >
                    Newest first
                  </button>
                  <button
                    onClick={() => setHistorySortNewest(false)}
                    className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                      !historySortNewest
                        ? 'bg-amber-400 text-emerald-950'
                        : 'bg-emerald-950 text-emerald-100 hover:bg-emerald-800'
                    }`}
                  >
                    Oldest first
                  </button>
                </div>
              </div>
              {history.length === 0 ? (
                <div className="p-8 text-center text-sm text-emerald-100/50">
                  No rounds completed yet. Finish your first round to see it logged here.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-emerald-950/60 text-xs uppercase tracking-wider text-emerald-100/70">
                      <tr>
                        <th className="px-3 py-2 text-left font-medium">#</th>
                        <th className="px-3 py-2 text-left font-medium">Trump</th>
                        <th className="px-3 py-2 text-left font-medium">Cards</th>
                        <th className="px-3 py-2 text-left font-medium">Your bid</th>
                        <th className="px-3 py-2 text-left font-medium">Your tricks</th>
                        <th className="px-3 py-2 text-left font-medium">Pts</th>
                        <th className="px-3 py-2 text-left font-medium">CPU bid</th>
                        <th className="px-3 py-2 text-left font-medium">CPU tricks</th>
                        <th className="px-3 py-2 text-left font-medium">Pts</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedHistory.map(r => {
                        const pHit = r.playerBid === r.playerTricks;
                        const cHit = r.computerBid === r.computerTricks;
                        return (
                          <tr key={r.round} className="border-t border-emerald-800/40 text-emerald-100/90">
                            <td className="px-3 py-2 font-heading text-amber-300">{r.round}</td>
                            <td className="px-3 py-2">
                              <span style={{ color: SUIT_COLORS[r.trump] }} className="font-bold">
                                {SUIT_GLYPH[r.trump]}
                              </span>{' '}
                              <span className="text-xs text-emerald-100/60">
                                {SUIT_NAMES[r.trump]}
                              </span>
                            </td>
                            <td className="px-3 py-2">{r.cardsCount}</td>
                            <td className="px-3 py-2">{r.playerBid}</td>
                            <td className="px-3 py-2">
                              {r.playerTricks}{' '}
                              <span className={pHit ? 'text-emerald-300' : 'text-red-300'}>
                                {pHit ? '✓' : '✗'}
                              </span>
                            </td>
                            <td className="px-3 py-2 font-bold text-amber-300">
                              +{r.playerPoints}
                            </td>
                            <td className="px-3 py-2">{r.computerBid}</td>
                            <td className="px-3 py-2">
                              {r.computerTricks}{' '}
                              <span className={cHit ? 'text-emerald-300' : 'text-red-300'}>
                                {cHit ? '✓' : '✗'}
                              </span>
                            </td>
                            <td className="px-3 py-2 font-bold text-amber-300">
                              +{r.computerPoints}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    );
}
