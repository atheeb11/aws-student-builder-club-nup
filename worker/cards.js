import {check, identify, readClub} from './access.js';
import {officerCard, studentCard} from '../src/lib/cards.ts';

// Only authenticated issuance creates rows. A scan never grants a session,
// uses a registration number as a key or accepts identity data from the QR.
const schema = 'CREATE TABLE IF NOT EXISTS card_links (token TEXT PRIMARY KEY, kind TEXT NOT NULL, subject TEXT NOT NULL, scope TEXT UNIQUE NOT NULL)';

function eligible(state, kind, record) {
  if (!record) return false;
  const who = identify(record.email, state);
  if (kind === 'committee') return record.status === 'active' && who.accountId === record.id;
  return kind === 'member' && who.role === 'member' &&
    who.member?.registrationNumber === record.registrationNumber &&
    record.membershipStatus === 'active' && record.ktmVerification === 'approved';
}

function scope(hash, kind, record) {
  return hash(JSON.stringify([kind, record.id, record.email,
    kind === 'committee' ? record.activationRevision : [record.registrationNumber, record.verifiedAt]]));
}

export async function issueCard(db, state, actor, input, hash) {
  const {kind, number} = input ?? {};
  check(kind === 'committee' || kind === 'member', 400);
  const record = kind === 'committee'
    ? state.committee.find(c => c.id === number && (actor.role === 'admin' || actor.accountId === c.id))
    : state.members.find(m => m.email === actor.email && m.registrationNumber === number);
  check(eligible(state, kind, record), 403, 'An active card is required.');
  const key = await scope(hash, kind, record);
  await db.prepare(schema).run();
  const lookup = () => db.prepare('SELECT token FROM card_links WHERE scope=?').bind(key).first();
  const existing = await lookup();
  if (existing) return existing;
  // A simultaneous second tab must get the same printable link.
  await db.prepare('INSERT INTO card_links(token, kind, subject, scope) VALUES(?,?,?,?) ON CONFLICT(scope) DO NOTHING')
    .bind(crypto.randomUUID().replaceAll('-', ''), kind, record.id, key).run();
  return lookup();
}

export async function verifyCard(env, input, hash) {
  const token = input?.token;
  const invalid = {status:'invalid'};
  if (typeof token !== 'string' || !/^[a-f0-9]{32}$/.test(token)) return invalid;
  const db = env.DB;
  if (!await db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='card_links'").first()) return invalid;
  const link = await db.prepare('SELECT kind, subject, scope FROM card_links WHERE token=?').bind(token).first();
  if (!link) return invalid;
  const {state} = await readClub(env);
  const staff = link.kind === 'committee';
  const record = (staff ? state.committee : state.members).find(row => row.id === link.subject);
  if (!eligible(state, link.kind, record) || link.scope !== await scope(hash, link.kind, record)) {
    return {status:'inactive'};
  }
  // Keep the kit confirmation suffix, KTM and contact details private.
  const card = staff ? officerCard(record) :
    studentCard(record.fullName, record.registrationNumber.replace(/(?:[^-]+$)/, '••••'));
  const activatedAt = staff ? record.activatedAt : record.verifiedAt;
  return {status:'active', card, activatedAt:activatedAt || null, checkedAt:new Date().toISOString()};
}
