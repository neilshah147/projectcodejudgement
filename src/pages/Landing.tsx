import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
    Bot,
    Users,
    ArrowRight,
    Sparkles,
    CheckCircle2,
    Target,
    Coins,
    EyeOff,
    Trophy,
    Layers,
    Crown,
    Shuffle,
    Lightbulb,
} from 'lucide-react';

// Game-definition constants (used by the marketing page to teach the rules).
// These are not "service data" — they describe the shape of the Judgement card game itself.
const TOTAL_ROUNDS = 13;
const TRUMP_SUITS = ['♠', '♥', '♣', '♦'] as const;
const TRUMP_COLORS = ['text-amber-300', 'text-rose-400', 'text-emerald-300', 'text-amber-300'];

export default function Landing() {
    const navigate = useNavigate();

    function gotoPage_2() {
        navigate('/play-vs-computer');
    }
    function gotoPage_3() {
        navigate('/multiplayer-lobby');
    }

    // Derived from TOTAL_ROUNDS — wave shape: 7,6,5,4,3,2,1,2,3,4,5,6,7
    const roundSequence = useMemo(
        () => Array.from({ length: TOTAL_ROUNDS }, (_, i) => (i < 6 ? 7 - i : i - 5)),
        []
    );

    /* ----- SCAFFOLD UI HINTS (page-builder agent: READ these, then replace the slot in the JSX below. This comment is guidance only and is never rendered.) -----
        PAGE: Landing
        DESCRIPTION: This is the public marketing page for the Judgement card game, showing a hero section with dark green felt styling, feature highlights explaining trick-taking rules and scoring, a how-it-works summary of the 13 rounds, and primary call-to-action buttons for 'Play vs Computer' and 'Play Online'. Visitors learn what the game is before jumping into a match.

        AVAILABLE STATE & HANDLERS (already wired to real services — prefer these, but feel free to add more local state, derived values, or rename for clarity):

        OUTGOING NAVIGATION (every edge below MUST be wired):
          - header_cta -> /play-vs-computer (Hero 'Play vs Computer' call-to-action button)
          - header_cta -> /multiplayer-lobby (Hero 'Play Online' call-to-action button)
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
        <div className="app-bg min-h-screen w-full text-foreground">
            {/* ===== HERO ===== */}
            <section className="relative w-full overflow-hidden">
                {/* Felt gradient backdrop */}
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800" />
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(251,191,36,0.18),_transparent_55%)]" />
                <div className="absolute inset-0 opacity-[0.08] [background-image:radial-gradient(circle_at_center,_#fbbf24_1px,_transparent_1px)] [background-size:18px_18px]" />

                <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-6 py-24 md:grid-cols-2 md:py-32 lg:px-10">
                    <div className="flex flex-col gap-6">
                        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-amber-400/40 bg-amber-400/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-amber-300 backdrop-blur">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.8)]" />
                            The classic card game · reimagined
                        </div>

                        <h1 className="font-heading text-5xl font-extrabold leading-[1.05] tracking-tight text-emerald-50 md:text-6xl lg:text-7xl">
                            Read the room.<br/>
                            <span className="bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 bg-clip-text text-transparent">
                                Bid the hand.
                            </span>
                            <br/>
                            Take the tricks.
                        </h1>

                        <p className="max-w-xl text-lg leading-relaxed text-emerald-100/80">
                            Judgement is a thrilling trick‑taking card game of bids, bluffs, and bold plays.
                            Predict how many tricks you'll win across thirteen escalating rounds — guess exact and
                            reap <span className="font-semibold text-amber-300">10× the bid</span>, miss it and score
                            nothing. Outwit the table before the trump runs out.
                        </p>

                        {/* HERO CTAS — both edges required */}
                        <div className="mt-2 flex flex-col gap-3 sm:flex-row">
                            <Button
                                size="lg"
                                onClick={gotoPage_2}
                                className="group relative h-14 overflow-hidden rounded-xl bg-gradient-to-br from-amber-300 to-amber-500 px-8 text-base font-bold text-emerald-950 shadow-[0_10px_30px_-10px_rgba(251,191,36,0.7)] transition-all hover:scale-[1.03] hover:shadow-[0_15px_40px_-10px_rgba(251,191,36,0.9)]"
                            >
                                <Bot className="mr-2 h-5 w-5 transition-transform group-hover:rotate-12" />
                                Play vs Computer
                                <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                            </Button>
                            <Button
                                size="lg"
                                onClick={gotoPage_3}
                                className="group h-14 rounded-xl border-2 border-amber-400/60 bg-emerald-900/40 px-8 text-base font-bold text-amber-300 backdrop-blur-md transition-all hover:scale-[1.03] hover:border-amber-300 hover:bg-amber-400/10 hover:text-amber-200"
                            >
                                <Users className="mr-2 h-5 w-5 transition-transform group-hover:scale-110" />
                                Play Online
                                <Sparkles className="ml-2 h-4 w-4 text-amber-400" />
                            </Button>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-6 text-sm text-emerald-200/70">
                            <div className="flex items-center gap-2">
                                <CheckCircle2 className="h-4 w-4 text-amber-400" />
                                Free to play
                            </div>
                            <div className="flex items-center gap-2">
                                <CheckCircle2 className="h-4 w-4 text-amber-400" />
                                No download
                            </div>
                            <div className="flex items-center gap-2">
                                <CheckCircle2 className="h-4 w-4 text-amber-400" />
                                Play in your browser
                            </div>
                        </div>
                    </div>

                    {/* 3D perspective-tilted product photo */}
                    <div className="relative flex items-center justify-center">
                        <div
                            className="relative w-full max-w-[560px] [perspective:1400px]"
                            style={{ transformStyle: 'preserve-3d' }}
                        >
                            <div
                                className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-amber-400/30 shadow-[0_35px_80px_-20px_rgba(0,0,0,0.7)] ring-1 ring-emerald-950/40 [transform:perspective(1400px)_rotateX(8deg)_rotateY(-14deg)] transition-transform duration-700 hover:[transform:perspective(1400px)_rotateX(4deg)_rotateY(-8deg)]"
                                style={{ transformStyle: 'preserve-3d' }}
                            >
                                <img
                                    src="https://images.unsplash.com/photo-1511193311914-0346f16efe90?w=1200&q=80&auto=format&fit=crop"
                                    alt="A spread of playing cards arranged on a green felt table"
                                    className="h-full w-full object-cover"
                                    loading="eager"
                                />
                                <div className="absolute inset-0 bg-gradient-to-tr from-emerald-950/70 via-transparent to-amber-500/15" />
                                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-emerald-950/90 to-transparent" />

                                {/* Floating glass chips on the photo */}
                                <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full border border-amber-400/40 bg-emerald-950/60 px-3 py-1.5 text-xs font-semibold text-amber-300 backdrop-blur-md [transform:translateZ(40px)]">
                                    <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]" />
                                    Live match
                                </div>
                                <div className="absolute bottom-6 right-6 rounded-2xl border border-amber-400/30 bg-emerald-950/70 px-4 py-3 backdrop-blur-xl [transform:translateZ(60px)]">
                                    <div className="text-[10px] uppercase tracking-widest text-amber-300/80">Round</div>
                                    <div className="font-heading text-2xl font-bold text-emerald-50">7 of 13</div>
                                    <div className="text-xs text-emerald-200/70">Blind bid · Trump: ♠</div>
                                </div>
                                <div className="absolute bottom-6 left-6 rounded-2xl border border-amber-400/30 bg-emerald-950/70 px-4 py-3 backdrop-blur-xl [transform:translateZ(50px)]">
                                    <div className="text-[10px] uppercase tracking-widest text-amber-300/80">Your bid</div>
                                    <div className="font-heading text-3xl font-bold text-amber-300">3</div>
                                </div>
                            </div>

                            {/* Decorative counter-card behind */}
                            <div className="pointer-events-none absolute -right-6 -top-8 -z-10 h-40 w-28 rotate-[14deg] rounded-xl bg-gradient-to-br from-amber-300 to-amber-500 shadow-2xl ring-2 ring-amber-200/40" />
                            <div className="pointer-events-none absolute -bottom-6 -left-6 -z-10 h-32 w-24 -rotate-[12deg] rounded-xl bg-gradient-to-br from-emerald-700 to-emerald-900 shadow-2xl ring-2 ring-emerald-400/30" />
                        </div>
                    </div>
                </div>

                {/* Bottom fade into next section */}
                <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-b from-transparent to-emerald-950" />
            </section>

            {/* ===== FEATURE GRID: trick-taking & scoring ===== */}
            <section className="relative w-full bg-emerald-950 px-6 py-20 lg:px-10">
                <div className="mx-auto w-full max-w-7xl">
                    <div className="mb-12 max-w-2xl">
                        <Badge className="mb-4 border-amber-400/40 bg-amber-400/10 text-amber-300">
                            <Trophy className="mr-1.5 h-3.5 w-3.5" /> How scoring works
                        </Badge>
                        <h2 className="font-heading text-4xl font-bold text-emerald-50 md:text-5xl">
                            Trick‑taking with a twist of risk.
                        </h2>
                        <p className="mt-4 text-lg text-emerald-200/70">
                            Each round you bid exactly how many tricks you'll win. Call it right and the points roll in
                            fat. Call it wrong and the whole round scores zero. That's the whole game — and it's
                            anything but simple.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                        <Card className="border-border/40 bg-card/60 backdrop-blur-md transition-all hover:-translate-y-1 hover:border-amber-400/50">
                            <CardHeader>
                                <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/30">
                                    <Target className="h-6 w-6" />
                                </div>
                                <CardTitle className="font-heading text-emerald-50">Bid the exact number</CardTitle>
                                <CardDescription className="text-emerald-200/70">
                                    Before play begins, every player declares how many tricks they expect to win.
                                    Nothing is hidden after the cards are out — only your judgment is on trial.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ul className="space-y-2 text-sm text-emerald-100/80">
                                    <li className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" /> Highest bid sets a target</li>
                                    <li className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" /> Others must collectively pass the total</li>
                                    <li className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" /> You'll see each bid table‑side</li>
                                </ul>
                            </CardContent>
                        </Card>

                        <Card className="border-border/40 bg-card/60 backdrop-blur-md transition-all hover:-translate-y-1 hover:border-amber-400/50">
                            <CardHeader>
                                <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/30">
                                    <Coins className="h-6 w-6" />
                                </div>
                                <CardTitle className="font-heading text-emerald-50">Score <span className="text-amber-300">N × 10</span></CardTitle>
                                <CardDescription className="text-emerald-200/70">
                                    Hit your bid exactly? The pot is yours, multiplied by ten points per trick. A
                                    modest guess of <span className="font-semibold text-emerald-50">2 tricks</span> can
                                    still net you twenty points.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-2 rounded-lg bg-emerald-950/50 p-4 font-mono text-sm">
                                    <div className="flex justify-between text-emerald-100/70">
                                        <span>Bid 1 · Made 1</span>
                                        <span className="font-bold text-amber-300">+10</span>
                                    </div>
                                    <div className="flex justify-between text-emerald-100/70">
                                        <span>Bid 3 · Made 3</span>
                                        <span className="font-bold text-amber-300">+30</span>
                                    </div>
                                    <div className="flex justify-between text-emerald-100/70">
                                        <span>Bid 5 · Missed</span>
                                        <span className="font-bold text-rose-400">+0</span>
                                    </div>
                                    <div className="flex justify-between text-emerald-100/70">
                                        <span>Bid 7 · Made 7</span>
                                        <span className="font-bold text-amber-300">+70</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border-border/40 bg-card/60 backdrop-blur-md transition-all hover:-translate-y-1 hover:border-amber-400/50">
                            <CardHeader>
                                <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/30">
                                    <EyeOff className="h-6 w-6" />
                                </div>
                                <CardTitle className="font-heading text-emerald-50">The blind round</CardTitle>
                                <CardDescription className="text-emerald-200/70">
                                    On round <span className="font-semibold text-amber-300">7</span>, bids are placed
                                    blindly — no peeking at your cards. Gut, table talk, and pattern memory are the
                                    only tools you've got.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-emerald-100/80">
                                    It's the round that flips a comfortable lead into chaos. Get it right and you'll
                                    rattle the table. Get it wrong and you'll wish you'd bid zero.
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </section>

            {/* ===== 13 ROUNDS SEQUENCE ===== */}
            <section className="relative w-full bg-gradient-to-b from-emerald-950 via-emerald-900 to-emerald-950 px-6 py-24 lg:px-10">
                <div className="mx-auto w-full max-w-7xl">
                    <div className="mb-14 max-w-2xl">
                        <Badge className="mb-4 border-amber-400/40 bg-amber-400/10 text-amber-300">
                            <Layers className="mr-1.5 h-3.5 w-3.5" /> Thirteen rounds
                        </Badge>
                        <h2 className="font-heading text-4xl font-bold text-emerald-50 md:text-5xl">
                            Climbs up, then back down.
                        </h2>
                        <p className="mt-4 text-lg text-emerald-200/70">
                            Tricks per round ride a wave — seven, six, five… down to one… and then back up to seven.
                            The middle is where matches are won or lost.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-stretch justify-center gap-3">
                        {roundSequence.map((count, idx) => {
                            const isBlind = count === 7 && idx === 6;
                            const isPeak = count === 7 && (idx === 0 || idx === 12);
                            const isZero = count === 0;
                            return (
                                <div
                                    key={idx}
                                    className={[
                                        'group relative flex h-24 w-20 flex-col items-center justify-between rounded-xl border px-2 py-3 backdrop-blur-md transition-all',
                                        isPeak
                                            ? 'border-amber-400/70 bg-gradient-to-b from-amber-400/30 to-amber-500/10 text-amber-200 shadow-[0_0_25px_rgba(251,191,36,0.35)]'
                                            : isBlind
                                                ? 'border-rose-400/60 bg-rose-500/15 text-rose-200 shadow-[0_0_25px_rgba(244,63,94,0.35)]'
                                                : 'border-emerald-400/30 bg-emerald-900/60 text-emerald-100 hover:-translate-y-1 hover:border-amber-400/50',
                                    ].join(' ')}
                                >
                                    <div className="text-[10px] font-semibold uppercase tracking-widest opacity-80">
                                        R{idx + 1}
                                    </div>
                                    <div className="font-heading text-3xl font-extrabold leading-none">
                                        {count}
                                    </div>
                                    <div className="text-[9px] uppercase tracking-wider opacity-70">
                                        {isBlind ? 'blind' : isPeak ? 'peak' : 'tricks'}
                                    </div>
                                    {isBlind && (
                                        <EyeOff className="absolute right-1.5 top-1.5 h-3.5 w-3.5 opacity-80" />
                                    )}
                                    {isPeak && !isBlind && (
                                        <Crown className="absolute right-1.5 top-1.5 h-3.5 w-3.5 opacity-80" />
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-sm text-emerald-200/70">
                        <div className="flex items-center gap-2">
                            <span className="h-3 w-3 rounded-sm bg-amber-400/80 shadow-[0_0_10px_rgba(251,191,36,0.5)]" />
                            Peak rounds (7)
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="h-3 w-3 rounded-sm bg-rose-500/80 shadow-[0_0_10px_rgba(244,63,94,0.5)]" />
                            Blind bid round
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="h-3 w-3 rounded-sm bg-emerald-700" />
                            Standard rounds
                        </div>
                    </div>
                </div>
            </section>

            {/* ===== TRUMP ROTATION ===== */}
            <section className="relative w-full bg-emerald-950 px-6 py-24 lg:px-10">
                <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 md:grid-cols-2">
                    <div>
                        <Badge className="mb-4 border-amber-400/40 bg-amber-400/10 text-amber-300">
                            <Shuffle className="mr-1.5 h-3.5 w-3.5" /> Trump rotation
                        </Badge>
                        <h2 className="font-heading text-4xl font-bold text-emerald-50 md:text-5xl">
                            The suit shifts. The math shifts with it.
                        </h2>
                        <p className="mt-4 max-w-xl text-lg text-emerald-200/70">
                            After every round, the trump suit steps one place around the table. Read your hand against
                            the dominant suit before you bid — your guess only counts if it lines up with the trump
                            that's actually in play.
                        </p>
                        <div className="mt-8 grid grid-cols-4 gap-3 max-w-md">
                            {TRUMP_SUITS.map((suit, idx) => (
                                <div
                                    key={suit}
                                    className={[
                                        'flex items-center justify-center rounded-xl border border-border/40 bg-card/60 py-5 text-3xl backdrop-blur-md transition-all',
                                        TRUMP_COLORS[idx],
                                        idx === 0 ? 'shadow-[0_0_25px_rgba(251,191,36,0.4)] ring-2 ring-amber-400/70' : 'hover:-translate-y-1',
                                    ].join(' ')}
                                >
                                    <span className="font-heading">{suit}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="relative">
                        <Card className="border-border/40 bg-card/70 p-8 backdrop-blur-xl">
                            <div className="mb-4 flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-400/20 text-amber-300 ring-1 ring-amber-400/40">
                                    <Lightbulb className="h-5 w-5" />
                                </div>
                                <h3 className="font-heading text-2xl font-bold text-emerald-50">Pro tip</h3>
                            </div>
                            <p className="text-emerald-100/80">
                                When the trump is short, leading it aggressively usually flushes out the opponents'
                                high cards and clears the path for your off‑suit winners. Hold back when you suspect
                                someone is loaded with trumps — your one trump is worth more in the late game.
                            </p>
                            <div className="mt-6 grid grid-cols-3 gap-3">
                                <div className="rounded-lg border border-emerald-700/50 bg-emerald-950/60 p-3 text-center">
                                    <div className="font-heading text-2xl font-bold text-amber-300">1310</div>
                                    <div className="text-[10px] uppercase tracking-widest text-emerald-300/60">Max round score</div>
                                </div>
                                <div className="rounded-lg border border-emerald-700/50 bg-emerald-950/60 p-3 text-center">
                                    <div className="font-heading text-2xl font-bold text-amber-300">13</div>
                                    <div className="text-[10px] uppercase tracking-widest text-emerald-300/60">Hands per match</div>
                                </div>
                                <div className="rounded-lg border border-emerald-700/50 bg-emerald-950/60 p-3 text-center">
                                    <div className="font-heading text-2xl font-bold text-amber-300">4</div>
                                    <div className="text-[10px] uppercase tracking-widest text-emerald-300/60">Suits on the wheel</div>
                                </div>
                            </div>
                        </Card>
                    </div>
                </div>
            </section>

            {/* ===== FINAL CTA ===== */}
            <section className="relative w-full overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-950 px-6 py-24 lg:px-10">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(251,191,36,0.16),_transparent_55%)]" />
                <div className="relative mx-auto w-full max-w-5xl rounded-3xl border border-amber-400/30 bg-gradient-to-br from-emerald-900/80 to-emerald-950/80 p-10 text-center backdrop-blur-xl md:p-16">
                    <Badge className="mx-auto mb-5 w-fit border-amber-400/50 bg-amber-400/15 text-amber-300">
                        <Sparkles className="mr-1.5 h-3.5 w-3.5" /> Ready when you are
                    </Badge>
                    <h2 className="font-heading text-4xl font-extrabold text-emerald-50 md:text-5xl lg:text-6xl">
                        The table is set. <span className="bg-gradient-to-r from-amber-300 to-amber-500 bg-clip-text text-transparent">Deal you in?</span>
                    </h2>
                    <p className="mx-auto mt-5 max-w-2xl text-lg text-emerald-100/80">
                        Sharpen your bids against the bot in a few minutes, or jump straight into the lobby against
                        real players. Either way, judgement starts now.
                    </p>
                    <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
                        <Button
                            size="lg"
                            onClick={gotoPage_2}
                            className="group h-14 rounded-xl bg-gradient-to-br from-amber-300 to-amber-500 px-10 text-base font-bold text-emerald-950 shadow-[0_15px_40px_-10px_rgba(251,191,36,0.7)] transition-all hover:scale-105"
                        >
                            <Bot className="mr-2 h-5 w-5" />
                            Play vs Computer
                            <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                        </Button>
                        <Button
                            size="lg"
                            onClick={gotoPage_3}
                            className="group h-14 rounded-xl border-2 border-amber-400/60 bg-transparent px-10 text-base font-bold text-amber-300 transition-all hover:scale-105 hover:border-amber-300 hover:bg-amber-400/10"
                        >
                            <Users className="mr-2 h-5 w-5" />
                            Play Online
                        </Button>
                    </div>
                </div>
            </section>
        </div>
    );
}
