import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Copy, Users, Loader2, Hash, ArrowLeft, Check, Sparkles } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from '@/lib/toast';
import { cn } from '@/lib/utils';
import {
    gamesService,
    type GamesCreateRoomParams,
    type GamesCreateRoomResponse,
    type GamesJoinRoomParams,
    type GamesJoinRoomResponse,
    type GamesStateParams,
    type GamesStateResponse,
} from '@/lib/api/gamesService';


export default function MultiplayerLobby() {
    const navigate = useNavigate();

    // Detail state — GET /games/state
    const [gamesItem, setGamesItem] = useState<GamesStateResponse['data'] | null>(null);
    const [loadingGamesItem, setLoadingGamesItem] = useState(false);
    // ↑ Game is the singular row type

    // Page-local lobby state
    const [createRoomResult, setCreateRoomResult] = useState<GamesCreateRoomResponse['data'] | null>(null);
    const [joinedGameId, setJoinedGameId] = useState<string | null>(null);
    const [joinCodeInput, setJoinCodeInput] = useState('');
    const [isBusy, setIsBusy] = useState(false);
    const [isPolling, setIsPolling] = useState(false);
    const [copied, setCopied] = useState(false);
    const pollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const joinCodeTrimmed = joinCodeInput.trim().toUpperCase();
    const isJoinCodeValid = /^[A-Z0-9]{6}$/.test(joinCodeTrimmed);

    // POST /games/create-room
    async function handleCreateRoom(data: GamesCreateRoomParams) {
        try {
            setIsBusy(true);
            const res = await gamesService.createRoom(data);
            const payload = res?.data ?? null;
            setCreateRoomResult(payload);
            if (payload?.game_id) {
                setJoinedGameId(payload.game_id);
                setIsPolling(true);
            }
            toast.success('Room created', {
                description: payload?.room_code
                    ? `Share code ${payload.room_code} with a friend to start.`
                    : 'Share the code with a friend to start.',
            });
        } catch (err) {
            toast.error('Failed to create room');
            console.error('[handleCreateRoom]', err);
        } finally {
            setIsBusy(false);
        }
    }
    // POST /games/join-room
    async function handleJoinRoom(data: GamesJoinRoomParams) {
        try {
            setIsBusy(true);
            const res = await gamesService.joinRoom(data);
            const payload = res?.data ?? null;
            if (payload?.game_id) {
                setJoinedGameId(payload.game_id);
                setIsPolling(true);
            }
            toast.success('Joined room', {
                description: 'Waiting for the host to start the game…',
            });
        } catch (err) {
            toast.error('Failed to join room');
            console.error('[handleJoinRoom]', err);
        } finally {
            setIsBusy(false);
        }
    }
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

    // Poll the server for the second player to join and game state transition
    useEffect(() => {
        if (!isPolling || !joinedGameId) return;
        const tick = async () => {
            try {
                const res = await gamesService.state({ game_id: joinedGameId });
                const next = res?.data ?? null;
                setGamesItem(next);
                if (next?.status && next.status !== 'waiting') {
                    setIsPolling(false);
                    toast.success('Opponent joined!', {
                        description: 'Starting the bidding phase…',
                    });
                    gotoPage_4();
                }
            } catch (err) {
                console.error('[pollState]', err);
            }
        };
        // Fire immediately, then on a 3s interval
        tick();
        pollIntervalRef.current = setInterval(tick, 3000);
        return () => {
            if (pollIntervalRef.current) {
                clearInterval(pollIntervalRef.current);
                pollIntervalRef.current = null;
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isPolling, joinedGameId]);

    function gotoPage_4() {
        if (pollIntervalRef.current) {
            clearInterval(pollIntervalRef.current);
            pollIntervalRef.current = null;
        }
        setIsPolling(false);
        navigate('/multiplayer-game');
    }

    function handleCopyCode() {
        const code = createRoomResult?.room_code;
        if (!code) return;
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
            navigator.clipboard
                .writeText(code)
                .then(() => {
                    setCopied(true);
                    toast.success('Copied!', { description: `Room code ${code} copied to clipboard.` });
                    setTimeout(() => setCopied(false), 2000);
                })
                .catch(() => {
                    toast.error('Could not copy code');
                });
        }
    }

    function handleLeaveLobby() {
        if (pollIntervalRef.current) {
            clearInterval(pollIntervalRef.current);
            pollIntervalRef.current = null;
        }
        setIsPolling(false);
        setJoinedGameId(null);
        setCreateRoomResult(null);
        navigate('/');
    }

    function handleSubmitJoin(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!isJoinCodeValid || isBusy) return;
        handleJoinRoom({ room_code: joinCodeTrimmed });
    }

    function handleSubmitCreate() {
        if (isBusy) return;
        handleCreateRoom({});
    }

    /* ----- SCAFFOLD UI HINTS (page-builder agent: READ these, then replace the slot in the JSX below. This comment is guidance only and is never rendered.) -----
        PAGE: Multiplayer Lobby
        DESCRIPTION: This page lets a signed-in-anonymously user either create a new online room, receiving a 6-character alphanumeric room code to share, or join an existing room by entering a friend's code. Users wait here until a second player joins and the server transitions the game into the bidding phase.

        AVAILABLE STATE & HANDLERS (already wired to real services — prefer these, but feel free to add more local state, derived values, or rename for clarity):
          - handleCreateRoom(data: GamesCreateRoomParams) — POST /games/create-room
          - handleJoinRoom(data: GamesJoinRoomParams) — POST /games/join-room
          - gamesItem (object or null)  — detail data
          - loadingGamesItem (boolean)
          - loadGamesItem(id: string) — call to (re)load

        FORM FIELD HINTS (suggested fields from the API contract — group, hide, reorder, or add UX-only fields as the design calls for; keep the final payload keys aligned with the service param type):
          POST /games/join-room:
            - room_code: From a text input field in the Join Room form with required validation, exactly 6 alphanumeric characters (regex ^[A-Za-z0-9]{6}$). Input is auto-uppercased as the user types to match the server-generated room code format; the Join button is disabled and guarded by the isBusy flag until a valid 6-char code is entered to prevent double submission.

        OUTGOING NAVIGATION (every edge below MUST be wired):
          - post_action_redirect -> /multiplayer-game (Automatic transition once a second player joins the room and server moves game state from 'waiting' to 'bidding')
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
    return (
        <div className="space-y-6 p-6 md:p-8">
            {/* Page header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <div className="flex items-center gap-2">
                        <Sparkles className="h-5 w-5 text-amber-400" aria-hidden="true" />
                        <span className="text-xs uppercase tracking-[0.18em] text-amber-300/80">
                            Online Multiplayer
                        </span>
                    </div>
                    <h1 className="mt-1 text-3xl font-bold text-foreground md:text-4xl">
                        Play Online Lobby
                    </h1>
                    <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                        Spin up a new room and share the code with a friend, or drop into an existing
                        room. The bidding phase starts as soon as the second player connects.
                    </p>
                </div>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleLeaveLobby}
                    className="self-start text-muted-foreground hover:text-foreground sm:self-auto"
                    aria-label="Leave lobby and return home"
                >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Leave Lobby
                </Button>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                {/* CREATE ROOM */}
                <Card className="border-amber-500/20 bg-card/60 backdrop-blur-md shadow-xl shadow-black/30 rounded-2xl">
                    <CardHeader>
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300">
                                <Hash className="h-5 w-5" aria-hidden="true" />
                            </div>
                            <div>
                                <CardTitle className="text-xl text-foreground">Create New Room</CardTitle>
                                <CardDescription className="text-muted-foreground">
                                    Generate a 6-character code to share with a friend.
                                </CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-5">
                        {!createRoomResult ? (
                            <Button
                                type="button"
                                onClick={handleSubmitCreate}
                                disabled={isBusy}
                                className="w-full bg-amber-500 text-emerald-950 hover:bg-amber-400 focus-visible:ring-amber-400"
                                size="lg"
                                aria-label="Create a new multiplayer room"
                            >
                                {isBusy ? (
                                    <>
                                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                        Creating room…
                                    </>
                                ) : (
                                    <>
                                        <Users className="mr-2 h-5 w-5" />
                                        Create New Room
                                    </>
                                )}
                            </Button>
                        ) : (
                            <div className="space-y-4">
                                <div className="rounded-xl border border-amber-500/30 bg-emerald-950/40 p-5">
                                    <p className="text-xs uppercase tracking-[0.18em] text-amber-300/80">
                                        Your room code
                                    </p>
                                    <div className="mt-2 flex items-center justify-between gap-3">
                                        <code
                                            data-testid="room-code"
                                            className="select-all font-mono text-3xl font-bold tracking-[0.4em] text-amber-300"
                                        >
                                            {createRoomResult.room_code}
                                        </code>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon"
                                            onClick={handleCopyCode}
                                            className="border-amber-500/40 bg-emerald-950/50 text-amber-300 hover:bg-amber-500/10 hover:text-amber-200"
                                            aria-label="Copy room code to clipboard"
                                        >
                                            {copied ? (
                                                <Check className="h-5 w-5" />
                                            ) : (
                                                <Copy className="h-5 w-5" />
                                            )}
                                        </Button>
                                    </div>
                                    <p className="mt-3 text-xs text-muted-foreground">
                                        Share this code with your opponent. The game starts automatically
                                        once they join.
                                    </p>
                                </div>
                                {createRoomResult.player_number != null && (
                                    <p className="text-xs text-muted-foreground">
                                        You are <span className="font-semibold text-foreground">Player {createRoomResult.player_number}</span> in this room.
                                    </p>
                                )}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* JOIN ROOM */}
                <Card className="border-emerald-500/20 bg-card/60 backdrop-blur-md shadow-xl shadow-black/30 rounded-2xl">
                    <CardHeader>
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300">
                                <Users className="h-5 w-5" aria-hidden="true" />
                            </div>
                            <div>
                                <CardTitle className="text-xl text-foreground">Join Existing Room</CardTitle>
                                <CardDescription className="text-muted-foreground">
                                    Enter the 6-character code your friend shared with you.
                                </CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmitJoin} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="room-code-input" className="text-foreground">
                                    Room code
                                </Label>
                                <Input
                                    id="room-code-input"
                                    name="room_code"
                                    type="text"
                                    inputMode="text"
                                    autoComplete="off"
                                    autoCapitalize="characters"
                                    spellCheck={false}
                                    maxLength={6}
                                    placeholder="ABC123"
                                    value={joinCodeInput}
                                    onChange={(e) =>
                                        setJoinCodeInput(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))
                                    }
                                    disabled={isBusy}
                                    className={cn(
                                        'font-mono text-lg tracking-[0.4em] text-center uppercase',
                                        'bg-emerald-950/40 border-emerald-500/30 text-foreground',
                                        'placeholder:text-muted-foreground/60 focus-visible:ring-emerald-400'
                                    )}
                                    aria-describedby="room-code-help"
                                    aria-invalid={joinCodeInput.length > 0 && !isJoinCodeValid}
                                />
                                <p
                                    id="room-code-help"
                                    className={cn(
                                        'text-xs',
                                        joinCodeInput.length > 0 && !isJoinCodeValid
                                            ? 'text-red-400'
                                            : 'text-muted-foreground'
                                    )}
                                >
                                    {joinCodeInput.length > 0 && !isJoinCodeValid
                                        ? 'Code must be exactly 6 alphanumeric characters.'
                                        : '6 characters, letters and digits only.'}
                                </p>
                            </div>
                            <Button
                                type="submit"
                                disabled={!isJoinCodeValid || isBusy}
                                className="w-full bg-emerald-500 text-emerald-950 hover:bg-emerald-400 focus-visible:ring-emerald-400"
                                size="lg"
                                aria-label="Join the room with the entered code"
                            >
                                {isBusy ? (
                                    <>
                                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                        Joining…
                                    </>
                                ) : (
                                    <>
                                        <Users className="mr-2 h-5 w-5" />
                                        Join Room
                                    </>
                                )}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>

            {/* Polling / waiting state */}
            {(isPolling || (joinedGameId && gamesItem?.status === 'waiting')) && (
                <Card className="border-amber-500/30 bg-card/70 backdrop-blur-md shadow-xl shadow-black/30 rounded-2xl">
                    <CardContent className="flex flex-col items-center gap-4 py-10 text-center">
                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-500/15 text-amber-300">
                            <Loader2 className="h-7 w-7 animate-spin" aria-hidden="true" />
                        </div>
                        <div>
                            <h2 className="text-xl font-semibold text-foreground">Waiting for opponent…</h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                {createRoomResult?.room_code
                                    ? `Share code ${createRoomResult.room_code}. The bidding phase begins as soon as someone joins.`
                                    : 'Hold tight — we’ll drop you into the bidding phase the moment the room fills.'}
                            </p>
                        </div>
                        <div className="flex items-center gap-2" aria-hidden="true">
                            <span className="h-2 w-2 rounded-full bg-amber-300 animate-pulse [animation-delay:-0.3s]" />
                            <span className="h-2 w-2 rounded-full bg-amber-300 animate-pulse [animation-delay:-0.15s]" />
                            <span className="h-2 w-2 rounded-full bg-amber-300 animate-pulse" />
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
