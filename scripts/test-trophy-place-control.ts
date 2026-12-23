// Regression test (#117): Orcus/Lich "take a trophy and place it" must update
// site control. Previously the token was written straight onto the board, so
// G.siteControl stayed stale and end-game scoring missed the site.
import { InitializeGame } from 'boardgame.io/internal';
import { TyrantsGame, type TyrantsState } from '../src/game';
import { takeTrophyAndPlace } from '../src/engine/handler-helpers';
import { scorePlayer } from '../src/engine/scoring';
import { sitesSpaces } from '../src/data/troop-spaces';

let ok = true;
const check = (label: string, cond: boolean) => {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${label}`);
  if (!cond) ok = false;
};

const init = (InitializeGame({ game: TyrantsGame, numPlayers: 2 }) as unknown as { G: TyrantsState }).G;
const G = structuredClone(init);
const me = G.players['0'].color;
// Take my own colour back from the opponent's trophy hall (as in the report).
G.players['1'].trophyHall[me] = 1;
// Pick an active site and clear it entirely so a single troop controls it.
const siteId = Object.keys(G.siteControl).find(s => sitesSpaces(s).every(sp => sp.id in G.troops))!;
for (const sp of sitesSpaces(siteId)) G.troops[sp.id] = null;
G.siteControl[siteId] = null;
const target = sitesSpaces(siteId)[0].id;
const before = scorePlayer(G, '0').sites;

const h = takeTrophyAndPlace({ count: 1 });
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const ctx: any = { G, actorId: '0', card: null, handlerState: null, pendingChoice: null, paused: false };
h(ctx);
const opts = ctx.pendingChoice.options as { label: string }[];
ctx.pendingChoice.response = 0;
check('one trophy offered', opts.length === 1);
h(ctx);
check('placement prompt offers the target space', (ctx.pendingChoice.options as string[]).includes(target));
ctx.pendingChoice.response = target;
h(ctx);
check('troop placed', G.troops[target] === me);
check('trophy hall decremented', G.players['1'].trophyHall[me] === 0);
check('site control updated to placing player', G.siteControl[siteId] === me);
check('site VP now counts in score', scorePlayer(G, '0').sites > before);

console.log(ok ? '\nALL TROPHY-PLACE-CONTROL TESTS PASSED' : '\nTESTS FAILED');
process.exit(ok ? 0 : 1);
