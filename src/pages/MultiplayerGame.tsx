import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/lib/toast';
import {
    gamesService,
    type GamesNextRoundParams,
    type GamesNextRoundResponse,
    type GamesPlayCardParams,
    type GamesPlayCardResponse,
    type GamesStateParams,
    type GamesStateResponse,
    type GamesSubmitBidBlindParams,
    type GamesSubmitBidBlindResponse,
    type GamesSubmitBidParams,
    type GamesSubmitBidResponse,
} from '@/lib/api/gamesService';

import {
    AlertTriangle,
    ArrowLeft,
    CheckCircle2,
    Club,
    Copy,
    Diamond,
    Hand,
    Heart,
    History,
    Loader2,
    MoreVertical,
    RefreshCw,
    Spade,
    Trophy,
    XCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';


export default function MultiplayerGame() {
    const navigate = useNavigate();

    // Detail state — GET /games/state
    const [gamesItem, setGamesItem] = useState<GamesStateResponse['data'] | null>(null);
    const [loadingGamesItem, setLoadingGamesItem] = useState(false);
    // ↑ Game is the singular row type

    async function loadGamesItem(targetId: string) {
        try {
            setLoadingGamesItem(true);
            const res = await gamesService.state({ game_id: targetId });
            setGamesItem(res?.data ?? null);
        } catch (err) {
            toast.error('Failed to load detail');
            console.error('[loadGamesItem]', err);
        } finally {
            setLoadingGamesItem(false);
        }
    }
    // POST /games/submit-bid
    async function handleSubmitBid(data: GamesSubmitBidParams) {
        try {
            await gamesService.submitBid(data);
            toast.success('Done');
        } catch (err) {
            toast.error('Action failed');
            console.error('[handleSubmitBid]', err);
        }
    }
    // POST /games/submit-bid-blind
    async function handleSubmitBidBlind(data: GamesSubmitBidBlindParams) {
        try {
            await gamesService.submitBidBlind(data);
            toast.success('Done');
        } catch (err) {
            toast.error('Action failed');
            console.error('[handleSubmitBidBlind]', err);
        }
    }
    // POST /games/play-card
    async function handlePlayCard(data: GamesPlayCardParams) {
        try {
            await gamesService.playCard(data);
            toast.success('Done');
        } catch (err) {
            toast.error('Action failed');
            console.error('[handlePlayCard]', err);
        }
    }
    // POST /games/next-round
    async function handleNextRound(data: GamesNextRoundParams) {
        try {
            await gamesService.nextRound(data);
            toast.success('Done');
        } catch (err) {
            toast.error('Action failed');
            console.error('[handleNextRound]', err);
        }
    }

    function gotoPage_3() {
        navigate('/multiplayer-lobby');
    }
    function gotoPage_2() {
        navigate('/play-vs-computer');
    }

    /* ----- SCAFFOLD UI HINTS (page-builder agent: READ these, then replace the slot in the JSX below. This comment is guidance only and is never rendered.) -----
        PAGE: Multiplayer Game
        DESCRIPTION: This page is the live online match board where two players bid, play tricks, and see round results driven entirely by authoritative server state, including the blind round card-reveal, per-player trick and bid status, waiting-for-opponent states at round end, and score history across all 13 rounds.

        AVAILABLE STATE & HANDLERS (already wired to real services — prefer these, but feel free to add more local state, derived values, or rename for clarity):
          - gamesItem (object or null)  — detail data
          - loadingGamesItem (boolean)
          - loadGamesItem(id: string) — call to (re)load
          - handleSubmitBid(data: GamesSubmitBidParams) — POST /games/submit-bid
          - handleSubmitBidBlind(data: GamesSubmitBidBlindParams) — POST /games/submit-bid-blind
          - handlePlayCard(data: GamesPlayCardParams) — POST /games/play-card
          - handleNextRound(data: GamesNextRoundParams) — POST /games/next-round

        FORM FIELD HINTS (suggested fields from the API contract — group, hide, reorder, or add UX-only fields as the design calls for; keep the final payload keys aligned with the service param type):
          POST /games/submit-bid:
            - game_id: Injected from the current route params/session state — not a user input. Same game_id used for polling GET /games/state on this page.
            - bid: From a bid selector (button group or number stepper) offering integer values from 0 up to cards_this_round (the number of cards dealt this round, sourced from GET /games/state on this page), required. If the current player is the dealer, the UI disables whichever single value would make the total of all bids equal cards_this_round, mirroring the server-side dealer constraint; on submit the isBusy flag disables the control to prevent double submission.
          POST /games/submit-bid-blind:
            - game_id: Injected from the current route params/session state — not a user input. Same game_id used for polling GET /games/state on this page.
            - bid: From a bid selector (two large buttons: 0 or 1) since the blind round deals exactly one card, required. The player chooses based solely on the opponent's face-out card shown on screen (blind_opponent_card from GET /games/state) — the player's own card_id is never revealed to them before bidding; the isBusy flag disables the buttons on submit to prevent double submission.
          POST /games/play-card:
            - game_id: Injected from the current route params/session state — not a user input. Same game_id used for polling GET /games/state on this page.
            - card_id: From the player clicking one of their own cards rendered from my_hand (returned by GET /games/state on this page) — not a text/dropdown input. The client visually disables/greys out cards that cannot legally be played (must-follow-suit rule derived from the current trick's lead suit and the player's hand) as a UX hint, but the server independently validates legality and rejects illegal plays with a structured error; the isBusy flag blocks a second click until the play resolves.
          POST /games/next-round:
            - game_id: Injected from the current route params/session state — not a user input. Sent automatically when the player clicks the 'Next Round' button shown on the round_end screen; the button becomes a 'Waiting for opponent...' disabled state (guarded by the isBusy flag) until the server reports both p1_ready_next and p2_ready_next are true.

        OUTGOING NAVIGATION (every edge below MUST be wired):
          - back_button -> /multiplayer-lobby ('Leave Game' back control at top of Multiplayer Game board)
          - button_click -> /play-vs-computer (In-app mode selector 'Play vs Computer' option for backing out of an online game)
          Prefer the emitted `goto{TargetPageId}` helper for each edge (it wraps navigate + substitutes params); calling the `navigate` function directly is also fine. For row/card clicks pass the entity id into the route.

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
    // ---------- Local additions (state, polling, helpers, sub-components) ----------

    // Track the game_id for this session. The lobby stored it in sessionStorage
    // after create-room / join-room; fall back to a minimal in-memory id if absent
    // so the polling effect has something to query.
    const [gameId, setGameId] = useState<string | null>(() => {
        try {
            return sessionStorage.getItem('multiplayer_game_id');
        } catch {
            return null;
        }
    });

    // Guard against double submission for any of the four mutating endpoints.
    const [isBusy, setIsBusy] = useState(false);
    const [selectedBid, setSelectedBid] = useState<number | null>(null);

    // Pull the active game_id from the URL (?game_id=...) when present so a
    // page refresh or shared link still works.
    useEffect(() => {
        if (typeof window === 'undefined') return;
        const params = new URLSearchParams(window.location.search);
        const fromQuery = params.get('game_id');
        if (fromQuery && fromQuery !== gameId) {
            setGameId(fromQuery);
            try {
                sessionStorage.setItem('multiplayer_game_id', fromQuery);
            } catch {
                /* ignore */
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Poll authoritative server state every 2s.
    useEffect(() => {
        if (!gameId) return;
        let cancelled = false;
        const tick = async () => {
            if (cancelled) return;
            await loadGamesItem(gameId);
        };
        tick();
        const handle = window.setInterval(tick, 2000);
        return () => {
            cancelled = true;
            window.clearInterval(handle);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [gameId]);

    // ---------- Derived values ----------

    const status = gamesItem?.status ?? 'waiting';
    const myBid = (gamesItem?.bids as Record<string, any> | undefined)?.p1 ?? null;
    const oppBid = (gamesItem?.bids as Record<string, any> | undefined)?.p2 ?? null;
    const myTricks = (gamesItem?.tricks_won as Record<string, any> | undefined)?.p1 ?? 0;
    const oppTricks = (gamesItem?.tricks_won as Record<string, any> | undefined)?.p2 ?? 0;
    const myScore = (gamesItem?.scores as Record<string, any> | undefined)?.p1 ?? 0;
    const oppScore = (gamesItem?.scores as Record<string, any> | undefined)?.p2 ?? 0;
    const myHand: string[] = gamesItem?.my_hand ?? [];

    type PlayerStatus = 'on_track' | 'over_bid' | 'cannot_reach' | 'idle';
    const deriveStatus = (bid: any, tricks: number): PlayerStatus => {
        if (bid === null || bid === undefined) return 'idle';
        const numericBid = Number(bid);
        if (Number.isNaN(numericBid)) return 'idle';
        if (tricks > numericBid) return 'over_bid';
        if (tricks === numericBid) return 'on_track';
        return 'cannot_reach';
    };
    const myStatusKey: PlayerStatus = deriveStatus(myBid, Number(myTricks ?? 0));
    const oppStatusKey: PlayerStatus = deriveStatus(oppBid, Number(oppTricks ?? 0));

    const isDealer = (gamesItem?.dealer ?? '') === 'p1';
    const otherBidsTotal =
        (myBid !== null && myBid !== undefined ? Number(myBid) : 0) +
        (oppBid !== null && oppBid !== undefined ? Number(oppBid) : 0);
    const forbiddenBid =
        isDealer && gamesItem?.cards_this_round
            ? gamesItem.cards_this_round - otherBidsTotal
            : null;
    const bidOptions = Array.from(
        { length: Math.max(0, (gamesItem?.cards_this_round ?? 0) + 1) },
        (_, i) => i,
    );

    // ---------- Card helpers ----------
    // Card IDs look like "H-A", "S-10", "C-K", "D-2". Falls back gracefully when
    // the server emits a richer object instead.
    type ParsedCard = { rank: string; suit: string; color: 'red' | 'black' };
    const parseCard = (cardId: any): ParsedCard => {
        const raw: string =
            typeof cardId === 'string'
                ? cardId
                : cardId?.card_id ?? cardId?.id ?? '';
        const upper = raw.toUpperCase();
        const suitChar = upper[0] ?? '';
        const rankPart = upper.slice(1) || '?';
        const suitMap: Record<string, string> = {
            H: 'hearts',
            S: 'spades',
            C: 'clubs',
            D: 'diamonds',
        };
        const suit = suitMap[suitChar] ?? suitChar.toLowerCase() ?? 'spades';
        const color: 'red' | 'black' =
            suit === 'hearts' || suit === 'diamonds' ? 'red' : 'black';
        return { rank: rankPart, suit, color };
    };

    const suitGlyph: Record<string, string> = {
        hearts: '♥',
        spades: '♠',
        clubs: '♣',
        diamonds: '♦',
        H: '♥',
        S: '♠',
        C: '♣',
        D: '♦',
        h: '♥',
        s: '♠',
        c: '♣',
        d: '♦',
    };

    const trumpIcon = (suit: string | undefined) => {
        const key = (suit ?? '').toLowerCase();
        const className = 'inline h-4 w-4 align-text-bottom';
        if (key.startsWith('h')) return <Heart className={`${className} text-rose-400 fill-rose-400`} />;
        if (key.startsWith('s')) return <Spade className={`${className} text-slate-100 fill-slate-100`} />;
        if (key.startsWith('c')) return <Club className={`${className} text-slate-100 fill-slate-100`} />;
        if (key.startsWith('d')) return <Diamond className={`${className} text-rose-400 fill-rose-400`} />;
        return <span className="text-amber-200">{suitGlyph[key] ?? '♠'}</span>;
    };

    const statusLabel = (s: string | undefined) => {
        switch (s) {
            case 'waiting':
            case 'waiting_for_opponent':
                return 'Waiting for opponent';
            case 'bidding':
                return 'Bidding';
            case 'bidding_blind':
            case 'blind':
                return 'Blind bid';
            case 'playing':
                return 'Playing';
            case 'round_end':
                return 'Round ended';
            case 'game_end':
            case 'finished':
                return 'Game over';
            default:
                return 'Idle';
        }
    };

    // ---------- Hand legality (must-follow-suit) ----------
    const leadSuit = (() => {
        const trick = (gamesItem?.trick ?? []) as Array<Record<string, any>>;
        if (trick.length === 0) return null;
        const first = trick[0];
        const firstCard = first?.card_id ?? first?.id ?? '';
        return parseCard(firstCard).suit;
    })();
    const legalCardIds: string[] = (() => {
        if (!leadSuit) return myHand;
        const haveLead = myHand.some((c) => parseCard(c).suit === leadSuit);
        if (!haveLead) return myHand;
        return myHand.filter((c) => parseCard(c).suit === leadSuit);
    })();

    // ---------- Wrapped handlers with isBusy guard ----------
    async function safeAction(fn: () => Promise<void>) {
        if (isBusy || !gameId) return;
        setIsBusy(true);
        try {
            await fn();
        } finally {
            // Give the server a brief moment to update state, then re-fetch.
            if (gameId) await loadGamesItem(gameId);
            setIsBusy(false);
        }
    }

    function submitBidClick(bid: number) {
        if (!gameId) {
            toast.error('No active game');
            return;
        }
        setSelectedBid(bid);
        safeAction(() => handleSubmitBid({ game_id: gameId, bid }));
    }
    function submitBlindBidClick(bid: number) {
        if (!gameId) {
            toast.error('No active game');
            return;
        }
        if (bid !== 0 && bid !== 1) return;
        safeAction(() => handleSubmitBidBlind({ game_id: gameId, bid }));
    }
    function playCardClick(cardId: string) {
        if (!gameId) {
            toast.error('No active game');
            return;
        }
        if (!legalCardIds.includes(cardId)) {
            toast.error('You must follow suit if possible');
            return;
        }
        safeAction(() => handlePlayCard({ game_id: gameId, card_id: cardId }));
    }
    function nextRoundClick() {
        if (!gameId) {
            toast.error('No active game');
            return;
        }
        safeAction(() => handleNextRound({ game_id: gameId }));
    }
    function handleLeaveGame() {
        try {
            sessionStorage.removeItem('multiplayer_game_id');
        } catch {
            /* ignore */
        }
        gotoPage_3();
    }
    function copyRoomCode() {
        const code = gamesItem?.room_code ?? '';
        if (!code) return;
        try {
            navigator.clipboard?.writeText(code);
            toast.success('Room code copied');
        } catch {
            toast.error('Copy failed');
        }
    }

    const winnerLabel = (() => {
        if (myScore > oppScore) return 'You';
        if (oppScore > myScore) return 'Opponent';
        return 'Tie';
    })();

    const lastTrickSummary = (() => {
        const lt = (gamesItem?.last_trick ?? null) as Record<string, any> | null;
        if (!lt) return 'Tricks resolved.';
        const winner = lt?.winner ?? lt?.won_by ?? '';
        const cards = Array.isArray(lt?.cards) ? lt.cards.length : 0;
        return `Last trick: ${cards} card${cards === 1 ? '' : 's'} — won by ${winner || '?'}`;
    })();

    const historyRows = (() => {
        const rows = Array.isArray(gamesItem?.history) ? gamesItem.history : [];
        return rows.map((h: Record<string, any>, idx: number) => {
            const round = h?.round ?? h?.round_number ?? idx + 1;
            const bidsBlock = h?.bids ?? {};
            const tricksBlock = h?.tricks_won ?? h?.tricks ?? {};
            const scoresBlock = h?.scores ?? h?.points ?? {};
            return {
                round,
                myBid: bidsBlock?.p1 ?? h?.p1_bid,
                oppBid: bidsBlock?.p2 ?? h?.p2_bid,
                myTricks: tricksBlock?.p1 ?? h?.p1_tricks,
                oppTricks: tricksBlock?.p2 ?? h?.p2_tricks,
                myPoints: scoresBlock?.p1 ?? h?.p1_points ?? h?.p1_score,
                oppPoints: scoresBlock?.p2 ?? h?.p2_points ?? h?.p2_score,
            };
        });
    })();

    // ---------- Sub-components ----------
    function CardFace({ cardId }: { cardId: string }) {
        const parsed = parseCard(cardId);
        const colorClass = parsed.color === 'red' ? 'text-rose-600' : 'text-slate-900';
        return (
            <span className={`flex items-center gap-1 font-mono ${colorClass}`}>
                <span>{parsed.rank}</span>
                <span aria-hidden>{suitGlyph[parsed.suit] ?? '♠'}</span>
            </span>
        );
    }

    function CardView({
        cardId,
        playedBy,
    }: {
        cardId: string;
        playedBy?: string;
    }) {
        const parsed = parseCard(cardId);
        const colorClass =
            parsed.color === 'red' ? 'text-rose-600' : 'text-slate-900';
        const label =
            playedBy === 'p1'
                ? 'You'
                : playedBy === 'p2'
                    ? 'Opponent'
                    : playedBy ?? '';
        return (
            <div className="flex flex-col items-center gap-1">
                <div className="flex h-20 w-14 flex-col items-center justify-center rounded-md border border-amber-300/60 bg-gradient-to-br from-white to-amber-50 text-lg shadow-md">
                    <span className={`font-mono text-base ${colorClass}`}>
                        {parsed.rank}
                    </span>
                    <span className={`text-2xl ${colorClass}`} aria-hidden>
                        {suitGlyph[parsed.suit] ?? '♠'}
                    </span>
                </div>
                {label ? (
                    <span className="text-[10px] uppercase tracking-wide text-emerald-200/80">
                        {label}
                    </span>
                ) : null}
            </div>
        );
    }

    function PlayerStatusPanel({
        name,
        accentClass,
        bid,
        tricksWon,
        statusKey,
    }: {
        name: string;
        accentClass: string;
        bid: any;
        tricksWon: any;
        statusKey: PlayerStatus;
    }) {
        const tone =
            statusKey === 'over_bid'
                ? {
                    icon: <AlertTriangle className="h-4 w-4 text-amber-300" />,
                    label: 'Over bid',
                    badgeClass: 'border-amber-500/50 bg-amber-500/15 text-amber-100',
                }
                : statusKey === 'cannot_reach'
                    ? {
                        icon: <XCircle className="h-4 w-4 text-rose-300" />,
                        label: 'Cannot reach bid',
                        badgeClass: 'border-rose-500/50 bg-rose-500/15 text-rose-100',
                    }
                    : statusKey === 'on_track'
                        ? {
                            icon: <CheckCircle2 className="h-4 w-4 text-emerald-300" />,
                            label: 'On track',
                            badgeClass: 'border-emerald-500/50 bg-emerald-500/15 text-emerald-100',
                        }
                        : {
                            icon: <Loader2 className="h-4 w-4 animate-spin text-emerald-300" />,
                            label: 'Waiting...',
                            badgeClass: 'border-slate-500/40 bg-slate-500/10 text-slate-200',
                        };

        const bidDisplay = bid === null || bid === undefined ? '—' : String(bid);
        const tricksDisplay =
            tricksWon === null || tricksWon === undefined ? '0' : String(tricksWon);

        return (
            <div className={`rounded-lg border p-4 backdrop-blur-md ${accentClass}`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <p className="text-xs uppercase tracking-wide opacity-80">
                            {name}
                        </p>
                        <p className="text-2xl font-semibold">
                            Tricks won: {tricksDisplay}
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Badge variant="outline" className="border-current/40 bg-black/20 px-3 py-1">
                            Bid: {bidDisplay}
                        </Badge>
                        <Badge variant="outline" className={`px-3 py-1 ${tone.badgeClass}`}>
                            <span className="mr-1 inline-flex">{tone.icon}</span>
                            {tone.label}
                        </Badge>
                    </div>
                </div>
            </div>
        );
    }

    function BiddingPanel({
        cardsThisRound,
        bids,
        dealer,
        disabled,
        selectedBid,
        onSelect,
        onSubmit,
    }: {
        cardsThisRound: number;
        bids: Record<string, any>;
        dealer: string;
        disabled: boolean;
        selectedBid: number | null;
        onSelect: (n: number) => void;
        onSubmit: (n: number) => void;
    }) {
        const mySubmitted = bids?.p1 !== undefined && bids?.p1 !== null;
        const oppSubmitted = bids?.p2 !== undefined && bids?.p2 !== null;
        const options = Array.from({ length: cardsThisRound + 1 }, (_, i) => i);

        const isForbidden = (n: number) =>
            forbiddenBid !== null && n === forbiddenBid;

        return (
            <Card className="border-amber-500/40 bg-amber-950/30 backdrop-blur-md">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-amber-100">
                        <Hand className="h-5 w-5" /> Place your bid
                    </CardTitle>
                    <CardDescription className="text-amber-200/80">
                        Pick how many tricks you will win this round
                        (0 to {cardsThisRound}).
                        {isDealer
                            ? ' As dealer, the value that would total the bids exactly equals cards_this_round is disabled.'
                            : ''}
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex flex-wrap items-center gap-2">
                        {options.map((n) => {
                            const forbidden = isForbidden(n);
                            const isSelected = selectedBid === n;
                            return (
                                <Button
                                    key={n}
                                    variant={isSelected ? 'default' : 'outline'}
                                    disabled={disabled || forbidden}
                                    onClick={() => onSelect(n)}
                                    className={
                                        forbidden
                                            ? 'border-rose-500/60 bg-rose-950/40 text-rose-300 line-through'
                                            : isSelected
                                                ? 'bg-amber-500 text-emerald-950 hover:bg-amber-400'
                                                : 'border-amber-500/40 bg-emerald-950/40 text-amber-100 hover:bg-emerald-900/60'
                                    }
                                >
                                    {n}
                                </Button>
                            );
                        })}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-xs text-amber-200/70">
                            You: {mySubmitted ? 'submitted' : 'pending'} • Opponent:{' '}
                            {oppSubmitted ? 'submitted' : 'pending'}
                        </p>
                        <Button
                            disabled={disabled || selectedBid === null}
                            onClick={() => selectedBid !== null && onSubmit(selectedBid)}
                            className="bg-amber-500 text-emerald-950 hover:bg-amber-400"
                        >
                            {disabled ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Submitting...
                                </>
                            ) : (
                                <>Submit bid</>
                            )}
                        </Button>
                    </div>
                </CardContent>
            </Card>
        );
    }

    function BlindBiddingPanel({
        opponentCard,
        disabled,
        onSubmit,
    }: {
        opponentCard: string;
        disabled: boolean;
        onSubmit: (n: number) => void;
    }) {
        const parsed = parseCard(opponentCard);
        return (
            <Card className="border-amber-500/40 bg-amber-950/30 backdrop-blur-md">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-amber-100">
                        <Hand className="h-5 w-5" /> Blind round bid
                    </CardTitle>
                    <CardDescription className="text-amber-200/80">
                        Your card is hidden. Choose whether you think your hidden
                        card beats the opponent's shown card.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex flex-col items-center gap-3">
                        <p className="text-xs uppercase tracking-wide text-amber-200/70">
                            Opponent's card
                        </p>
                        <div className="flex h-32 w-24 flex-col items-center justify-center rounded-lg border-2 border-amber-300/70 bg-gradient-to-br from-white to-amber-50 text-3xl shadow-xl">
                            <span
                                className={
                                    parsed.color === 'red'
                                        ? 'font-mono text-2xl text-rose-600'
                                        : 'font-mono text-2xl text-slate-900'
                                }
                            >
                                {parsed.rank}
                            </span>
                            <span
                                className={
                                    parsed.color === 'red'
                                        ? 'text-5xl text-rose-600'
                                        : 'text-5xl text-slate-900'
                                }
                                aria-hidden
                            >
                                {suitGlyph[parsed.suit] ?? '♠'}
                            </span>
                        </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-4">
                        <Button
                            size="lg"
                            variant="outline"
                            disabled={disabled}
                            onClick={() => onSubmit(0)}
                            className="h-20 w-32 border-emerald-500/50 bg-emerald-950/50 text-2xl text-emerald-100 hover:bg-emerald-900/70"
                        >
                            {disabled ? (
                                <Loader2 className="h-6 w-6 animate-spin" />
                            ) : (
                                'Lose (0)'
                            )}
                        </Button>
                        <Button
                            size="lg"
                            disabled={disabled}
                            onClick={() => onSubmit(1)}
                            className="h-20 w-32 bg-amber-500 text-2xl text-emerald-950 hover:bg-amber-400"
                        >
                            {disabled ? (
                                <Loader2 className="h-6 w-6 animate-spin" />
                            ) : (
                                'Win (1)'
                            )}
                        </Button>
                    </div>
                </CardContent>
            </Card>
        );
    }

    // ---------- JSX ----------
    return (
        <div className="space-y-6 p-6 md:p-8">
            {/* Top bar: back button, round info, scores, kebab menu */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <Button
                    variant="outline"
                    onClick={handleLeaveGame}
                    className="border-emerald-700/40 bg-emerald-950/40 text-emerald-100 hover:bg-emerald-900/60 hover:text-emerald-50"
                >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Leave Game
                </Button>

                <div className="flex flex-wrap items-center justify-center gap-2">
                    <Badge
                        variant="outline"
                        className="border-amber-500/40 bg-amber-500/10 px-3 py-1 text-sm font-medium text-amber-200"
                    >
                        Round {gamesItem?.round ?? 1} / 13
                    </Badge>
                    <Badge
                        variant="outline"
                        className="flex items-center gap-1 border-amber-500/40 bg-amber-500/10 px-3 py-1 text-sm font-medium text-amber-200"
                    >
                        <span>Trump:</span>
                        {trumpIcon(gamesItem?.trump_suit)}
                    </Badge>
                    <Badge
                        variant="secondary"
                        className="bg-sky-900/60 px-3 py-1 text-sm text-sky-100"
                    >
                        Cards: {gamesItem?.cards_this_round ?? 0}
                    </Badge>
                    <Badge
                        variant="outline"
                        className="border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-sm text-emerald-200"
                    >
                        You: {myScore}
                    </Badge>
                    <Badge
                        variant="outline"
                        className="border-rose-500/40 bg-rose-500/10 px-3 py-1 text-sm text-rose-200"
                    >
                        Opp: {oppScore}
                    </Badge>
                </div>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="outline"
                            size="icon"
                            aria-label="More options"
                            className="border-emerald-700/40 bg-emerald-950/40 text-emerald-100 hover:bg-emerald-900/60"
                        >
                            <MoreVertical className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        align="end"
                        className="border-emerald-700/40 bg-emerald-950/95 text-emerald-100 backdrop-blur-md"
                    >
                        <DropdownMenuLabel className="text-emerald-200">
                            Switch mode
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator className="bg-emerald-700/40" />
                        <DropdownMenuItem
                            onClick={gotoPage_2}
                            className="cursor-pointer text-emerald-100 focus:bg-emerald-900/60 focus:text-emerald-50"
                        >
                            Play vs Computer
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            {/* Loading skeleton */}
            {loadingGamesItem && !gamesItem ? (
                <Card className="border-emerald-700/40 bg-emerald-950/40 backdrop-blur-md">
                    <CardContent className="flex items-center gap-3 p-6">
                        <Loader2 className="h-5 w-5 animate-spin text-emerald-300" />
                        <span className="text-emerald-100">
                            Loading game state...
                        </span>
                    </CardContent>
                </Card>
            ) : null}

            {/* Waiting-for-opponent banner */}
            {gamesItem && (status === 'waiting' || status === 'waiting_for_opponent') ? (
                <Card className="border-sky-700/40 bg-sky-950/40 backdrop-blur-md">
                    <CardContent className="flex flex-wrap items-center gap-3 p-4">
                        <Loader2 className="h-5 w-5 animate-spin text-sky-300" />
                        <div className="flex-1">
                            <p className="font-medium text-sky-100">
                                Waiting for opponent...
                            </p>
                            <p className="text-sm text-sky-300/80">
                                Share the room code{' '}
                                <button
                                    type="button"
                                    onClick={copyRoomCode}
                                    className="inline-flex items-center gap-1 rounded bg-sky-900/60 px-1.5 py-0.5 font-mono text-xs text-sky-100 hover:bg-sky-800/60"
                                >
                                    {gamesItem?.room_code ?? '------'}{' '}
                                    <Copy className="h-3 w-3" />
                                </button>{' '}
                                to invite a friend.
                            </p>
                        </div>
                    </CardContent>
                </Card>
            ) : null}

            {/* Game-over banner */}
            {gamesItem && (status === 'game_end' || status === 'finished') ? (
                <Card className="border-amber-500/50 bg-amber-950/40 backdrop-blur-md">
                    <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
                        <div className="flex items-center gap-3">
                            <Trophy className="h-6 w-6 text-amber-300" />
                            <div>
                                <p className="font-medium text-amber-100">
                                    Game over — winner is {winnerLabel}
                                </p>
                                <p className="text-sm text-amber-300/90">
                                    Final scores are below. See round history for the full breakdown.
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <Badge className="bg-emerald-700/60 px-3 py-1 text-emerald-100">
                                You {myScore}
                            </Badge>
                            <Badge className="bg-rose-700/60 px-3 py-1 text-rose-100">
                                Opp {oppScore}
                            </Badge>
                        </div>
                    </CardContent>
                </Card>
            ) : null}

            {/* Main game board */}
            <Card className="border-emerald-700/40 bg-emerald-950/40 backdrop-blur-md">
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2 text-emerald-100">
                            <Hand className="h-5 w-5 text-amber-300" />
                            {status === 'playing' && gamesItem
                                ? `Trick ${gamesItem.current_trick_number ?? 1} of ${gamesItem.cards_this_round ?? 0}`
                                : 'Game board'}
                        </CardTitle>
                        <span className="text-xs uppercase tracking-wide text-emerald-300/70">
                            {statusLabel(status)}
                        </span>
                    </div>
                    <CardDescription className="flex flex-wrap items-center gap-3 text-emerald-300/80">
                        <span className="inline-flex items-center gap-1">
                            Trump {trumpIcon(gamesItem?.trump_suit)}
                        </span>
                        <span>Dealer: {gamesItem?.dealer ?? '—'}</span>
                        <span>Turn: {gamesItem?.turn ?? '—'}</span>
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* Opponent panel */}
                    <PlayerStatusPanel
                        name="Opponent"
                        accentClass="border-rose-700/40 bg-rose-950/30 text-rose-100"
                        bid={oppBid}
                        tricksWon={oppTricks}
                        statusKey={oppStatusKey}
                    />

                    {/* Trick display */}
                    <div className="rounded-lg border border-emerald-700/30 bg-emerald-900/40 p-4">
                        <div className="mb-3 flex items-center justify-between">
                            <h4 className="text-sm font-medium uppercase tracking-wide text-emerald-200">
                                Current trick
                            </h4>
                            <span className="text-xs text-emerald-300/70">
                                {(gamesItem?.trick ?? []).length > 0
                                    ? `${(gamesItem?.trick ?? []).length} card${(gamesItem?.trick ?? []).length === 1 ? '' : 's'} played`
                                    : 'No cards played yet'}
                            </span>
                        </div>
                        <div className="flex flex-wrap items-center justify-center gap-4">
                            {(gamesItem?.trick ?? []).length === 0 ? (
                                <span className="text-sm italic text-emerald-300/60">
                                    Awaiting lead...
                                </span>
                            ) : (
                                (gamesItem?.trick ?? []).map((t, idx) => (
                                    <CardView
                                        key={`${t?.card_id ?? 'card'}-${idx}`}
                                        cardId={t?.card_id ?? ''}
                                        playedBy={t?.player ?? ''}
                                    />
                                ))
                            )}
                        </div>
                    </div>

                    {/* You panel */}
                    <PlayerStatusPanel
                        name="You"
                        accentClass="border-emerald-700/40 bg-emerald-900/40 text-emerald-50"
                        bid={myBid}
                        tricksWon={myTricks}
                        statusKey={myStatusKey}
                    />

                    {/* Your hand */}
                    {status === 'playing' && myHand.length > 0 ? (
                        <div className="rounded-lg border border-amber-500/30 bg-amber-950/30 p-4">
                            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                <h4 className="text-sm font-medium uppercase tracking-wide text-amber-200">
                                    Your hand
                                </h4>
                                <span className="text-xs text-amber-300/70">
                                    {leadSuit
                                        ? 'Tap a card to play (follow-suit required)'
                                        : 'Lead any card'}
                                </span>
                            </div>
                            <div className="flex flex-wrap justify-center gap-3">
                                {myHand.map((cardId) => {
                                    const legal = legalCardIds.includes(cardId);
                                    return (
                                        <button
                                            type="button"
                                            key={cardId}
                                            disabled={!legal || isBusy}
                                            onClick={() => playCardClick(cardId)}
                                            title={
                                                legal
                                                    ? `Play ${cardId}`
                                                    : `Cannot play ${cardId} (must follow suit)`
                                            }
                                            className={`flex h-24 w-20 flex-col items-center justify-center rounded-lg border bg-gradient-to-br from-white to-amber-50 text-2xl font-bold shadow-md transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100 ${
                                                legal
                                                    ? 'border-amber-400'
                                                    : 'border-slate-400 grayscale'
                                            }`}
                                        >
                                            <CardFace cardId={cardId} />
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    ) : null}
                </CardContent>
            </Card>

            {/* Action panels per status */}
            {gamesItem && status === 'bidding' ? (
                <BiddingPanel
                    cardsThisRound={gamesItem.cards_this_round ?? 0}
                    bids={gamesItem.bids ?? {}}
                    dealer={gamesItem.dealer ?? ''}
                    disabled={isBusy}
                    selectedBid={selectedBid}
                    onSelect={setSelectedBid}
                    onSubmit={submitBidClick}
                />
            ) : null}

            {gamesItem && (status === 'bidding_blind' || status === 'blind') ? (
                <BlindBiddingPanel
                    opponentCard={gamesItem.blind_opponent_card ?? ''}
                    disabled={isBusy}
                    onSubmit={submitBlindBidClick}
                />
            ) : null}

            {gamesItem && status === 'round_end' ? (
                <Card className="border-amber-500/40 bg-amber-950/30 backdrop-blur-md">
                    <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
                        <div>
                            <p className="font-medium text-amber-100">
                                Round complete
                            </p>
                            <p className="text-sm text-amber-300/80">
                                {lastTrickSummary}
                            </p>
                        </div>
                        <Button
                            disabled={isBusy}
                            onClick={nextRoundClick}
                            className="bg-amber-500 text-emerald-950 hover:bg-amber-400"
                        >
                            {isBusy ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Waiting for opponent...
                                </>
                            ) : (
                                <>
                                    Next Round <RefreshCw className="ml-2 h-4 w-4" />
                                </>
                            )}
                        </Button>
                    </CardContent>
                </Card>
            ) : null}

            {/* Score history */}
            <Card className="border-emerald-700/40 bg-emerald-950/30 backdrop-blur-md">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-emerald-100">
                        <History className="h-5 w-5 text-amber-300" />
                        Round history
                    </CardTitle>
                    <CardDescription className="text-emerald-300/80">
                        All 13 rounds, bids, tricks won, and points scored.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {historyRows.length === 0 ? (
                        <p className="text-sm italic text-emerald-300/60">
                            No rounds completed yet.
                        </p>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow className="border-emerald-700/40 hover:bg-transparent">
                                    <TableHead className="text-emerald-200">
                                        Round
                                    </TableHead>
                                    <TableHead className="text-emerald-200">
                                        Your bid
                                    </TableHead>
                                    <TableHead className="text-emerald-200">
                                        Your tricks
                                    </TableHead>
                                    <TableHead className="text-emerald-200">
                                        Opp bid
                                    </TableHead>
                                    <TableHead className="text-emerald-200">
                                        Opp tricks
                                    </TableHead>
                                    <TableHead className="text-emerald-200">
                                        Your pts
                                    </TableHead>
                                    <TableHead className="text-emerald-200">
                                        Opp pts
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {historyRows.map((row) => (
                                    <TableRow
                                        key={row.round}
                                        className="border-emerald-700/30 hover:bg-emerald-900/30"
                                    >
                                        <TableCell className="text-emerald-100">
                                            {row.round}
                                        </TableCell>
                                        <TableCell className="text-emerald-100">
                                            {row.myBid ?? '—'}
                                        </TableCell>
                                        <TableCell className="text-emerald-100">
                                            {row.myTricks ?? '—'}
                                        </TableCell>
                                        <TableCell className="text-emerald-100">
                                            {row.oppBid ?? '—'}
                                        </TableCell>
                                        <TableCell className="text-emerald-100">
                                            {row.oppTricks ?? '—'}
                                        </TableCell>
                                        <TableCell className="text-emerald-100">
                                            {row.myPoints ?? '—'}
                                        </TableCell>
                                        <TableCell className="text-emerald-100">
                                            {row.oppPoints ?? '—'}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
