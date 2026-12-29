/* global io */
import Keycloak from '/vendor/keycloak.js';

const RESYNC_MS = 30_000;
const byId = (id) => document.getElementById(id);
const money = (amount) => `${amount.toLocaleString('en-US')} VND`;
const say = (text) => (byId('message').textContent = text);

const keycloak = new Keycloak({ url: 'http://localhost:9000', realm: 'auction', clientId: 'auction-web' });
let selected; // the auction on the screen
let version = -1;

// #region login
/** Authorization Code with PKCE. The password is only ever typed on the page of Keycloak. */
await keycloak.init({ pkceMethod: 'S256', checkLoginIframe: false });
// #endregion login

async function call(method, path, body, headers = {}) {
  if (keycloak.authenticated) {
    await keycloak.updateToken(30);
    headers.Authorization = `Bearer ${keycloak.token}`;
  }
  const response = await fetch(`/api/v1${path}`, {
    method,
    headers: { ...headers, ...(body && { 'Content-Type': 'application/json' }) },
    body: body && JSON.stringify(body),
  });
  const result = await response.json();
  if (!response.ok) {
    const lowest = result.minimumNextBid ? `. Lowest: ${money(result.minimumNextBid)}` : '';
    throw new Error((result.detail ?? 'Something went wrong') + lowest);
  }
  return result;
}

/** Runs a click handler and shows its error to the user. */
const onClick = (id, event, action) =>
  byId(id).addEventListener(event, (e) => {
    e.preventDefault();
    say('');
    action().catch((error) => say(error.message));
  });

// #region live
function show(auction) {
  // A message can arrive late. An older version never replaces a newer one.
  if (auction.version <= version) {
    return;
  }
  version = auction.version;
  const { currentPrice, minimumNextBid, highestBidderNo, bidCount, endsAt, status } = auction;
  byId('price').textContent = currentPrice ? money(currentPrice) : 'No bids yet';
  byId('facts').textContent =
    `${status}, bids: ${bidCount}, highest bidder: ${highestBidderNo ?? 'none'}, ` +
    `ends at ${new Date(endsAt).toLocaleTimeString('en-US')}`;
  byId('amount').min = minimumNextBid;
  byId('amount').value = minimumNextBid;
}

function connect() {
  const socket = io({
    transports: ['websocket'],
    // Asked again for every connection, so a reconnect brings a fresh token.
    auth: (send) => keycloak.updateToken(30).then(() => send({ token: keycloak.token })),
  });
  // Also after a reconnect: the server has forgotten the rooms.
  socket.on('connect', () => selected && watch(socket));
  // The client does not come back by itself when the server closed the connection.
  socket.on('disconnect', (reason) => reason === 'io server disconnect' && setTimeout(() => socket.connect(), 1_000));
  socket.on('auction', (state) => state.auctionId === selected && show(state));
  socket.on('notice', ({ type }) => byId('notices').prepend(item(type)));
  return socket;
}

async function watch(socket) {
  const answer = await socket.timeout(5_000).emitWithAck('watch', { auctionId: selected });
  answer.ok ? show(answer.auction) : say(answer.code);
}
// #endregion live

const item = (text) => Object.assign(document.createElement('li'), { textContent: text });

async function open(auction, socket) {
  if (selected) {
    socket?.emit('unwatch', { auctionId: selected });
  }
  selected = auction.id;
  version = -1;
  byId('detail').hidden = false;
  byId('title').textContent = auction.title;
  show(await call('GET', `/auctions/${auction.id}`));
  if (socket) {
    await watch(socket);
  }
}

async function list(socket) {
  const pages = await Promise.all(['LIVE', 'UPCOMING'].map((phase) => call('GET', `/auctions?phase=${phase}`)));
  const rows = pages.flatMap(({ items }) => items).map((auction) => {
    const button = Object.assign(document.createElement('button'), { textContent: auction.title });
    button.addEventListener('click', () => open(auction, socket).catch((error) => say(error.message)));
    const row = item(` opens at ${new Date(auction.startsAt).toLocaleTimeString('en-US')}`);
    row.prepend(button);
    return row;
  });
  byId('auctions').replaceChildren(...rows);
}

const signedIn = keycloak.authenticated;
byId('login').hidden = signedIn;
byId('logout').hidden = byId('create').hidden = !signedIn;
byId('user').textContent = keycloak.tokenParsed?.preferred_username ?? '';
const socket = signedIn ? connect() : undefined;

onClick('login', 'click', () => keycloak.login());
onClick('logout', 'click', () => keycloak.logout());
onClick('create', 'click', async () => {
  const start = Date.now() + 30_000;
  const { id } = await call('POST', '/my-auctions', {
    title: `Pocket watch ${new Date().toLocaleTimeString('en-US')}`,
    description: 'A test auction',
    startingPrice: 100_000,
    bidStep: 5_000,
    startsAt: new Date(start).toISOString(),
    endsAt: new Date(start + 5 * 60_000).toISOString(),
  });
  await call('POST', `/my-auctions/${id}/publish`);
  await list(socket);
});
onClick('deposit', 'click', async () => {
  const { payUrl } = await call('POST', `/auctions/${selected}/deposit`);
  window.open(payUrl, '_blank', 'noopener');
});
onClick('bid', 'submit', async () => {
  const amount = byId('amount').valueAsNumber;
  await call('POST', `/auctions/${selected}/bids`, { amount }, { 'Idempotency-Key': crypto.randomUUID() });
  say(`You bid ${money(amount)}`);
});

setInterval(() => selected && call('GET', `/auctions/${selected}`).then(show, () => undefined), RESYNC_MS);
await list(socket);
