/**
 * RADAR — LE FILTRE D'ENTRÉE d'un compte. Règles pures (les écritures : convex/radarVet).
 *
 * Pourquoi : jusqu'au 13/11/2026, UNE vidéo qui cite une app suffisait à faire entrer son auteur dans le réseau de
 * l'app — il était relevé tout de suite (1 crédit), montré partout, et ne sortait qu'après 9 vidéos lues sans
 * aucune citation. Le fondateur, ce jour-là, devant le compte d'une émission de télé-réalité rangé sous « declic »
 * et un compte de médecine sous « Hyper » : « beaucoup, beaucoup de déchets ».
 *
 * Un compte qui POUSSE une app en parle plus d'une fois. Avant d'entrer, il est donc lu sur sa page publique
 * (gratuite : sa bio et ses 10 à 13 dernières vidéos avec leur légende) et n'entre que PROUVÉ :
 *  - son pseudo porte l'app, ou sa bio la nomme ;
 *  - ou au moins 2 de ses dernières vidéos la citent ; ou une seule, si elle fait au moins le tiers de ce qu'il
 *    a publié (un compte tout neuf).
 *
 * Mesuré le 13/11/2026 sur 570 comptes suivis, relus sur leur page publique :
 *  - comptes des réseaux anciens : 85 % prouvés (96 % citent au moins une fois) ; les autres sont des mentions
 *    isolées — une page d'extraits de télé-réalité sous Snitchy (1 vidéo sur 11), une thérapeute sous Finch ;
 *  - comptes des apps entrées ce jour-là sous leur bon motif : 66 % prouvés, 20 % ne citent plus du tout l'app ;
 *  - comptes rattachés par un motif trop large (« hush », « hyper », « guardian »…) : 4 % prouvés ;
 *  - apps dont le nom est un mot courant (« equals », « aisance », « arkose ») : 27 %.
 * Un compte non prouvé n'est pas rattaché, donc jamais relevé : c'est aussi la première économie de crédits.
 */
import { bioNamesApp, citesNormalized, MEDIAN_WINDOW, normalize, type AppRule } from "./radarNetworkMath";
import { parseFreeProfile } from "./radarFreeMath";

const HOUR = 3_600_000;

/** Vidéos qui citent l'app, parmi les dernières, pour qu'un compte soit prouvé. */
export const VET_MIN_VIDEOS = 2;
/** Une seule suffit si elle fait au moins cette part de ce qu'il a publié (un compte de 1 à 3 vidéos). */
export const VET_MIN_SHARE = 1 / 3;

export type Proof = "handle" | "bio" | "videos";

/**
 * Ce qui prouve qu'un compte pousse l'app, ou `null`. `texts` : le texte de chacune de ses dernières vidéos (sa
 * légende sur la page publique ; légende et texte à l'écran après un relevé).
 */
export function accountProof(handle: string, bio: string | null | undefined, texts: readonly string[], rule: AppRule): Proof | null {
  if (citesNormalized(normalize(handle), rule)) return "handle";
  if (bioNamesApp(bio, rule)) return "bio";
  const cites = texts.filter((t) => citesNormalized(normalize(t), rule)).length;
  return cites >= VET_MIN_VIDEOS || (cites >= 1 && cites >= texts.length * VET_MIN_SHARE) ? "videos" : null;
}

/**
 * Ce qui relie un compte à son app, tel qu'on peut le montrer : la preuve (`by`), et combien de ses dernières vidéos
 * citent l'app (`cites` sur `of`). `by` vaut « seed » ou « manual » pour un compte choisi à la main que ses vidéos
 * rangées ne prouvent pas, `null` pour un compte entré par une légende qu'elles ne prouvent plus.
 */
export type ProofDetail = { by: Proof | "seed" | "manual" | null; cites: number; of: number };

export function proofDetail(
  handle: string,
  bio: string | null | undefined,
  texts: readonly string[],
  rule: AppRule,
  matchedBy: "caption" | "manual" | "seed",
): ProofDetail {
  const cites = texts.filter((t) => citesNormalized(normalize(t), rule)).length;
  const proof = accountProof(handle, bio, texts, rule);
  return { by: proof ?? (matchedBy === "caption" ? null : matchedBy), cites, of: texts.length };
}

// ─── L'âge d'une preuve par vidéos ───────────────────────────────────────────

const DAY = 24 * HOUR;

/**
 * Une preuve par vidéos a un âge (24/11/2026). Le fondateur, devant une créatrice de recettes rangée sous
 * Solaia : ses vidéos ne poussent pas Solaia. Elles l'ont poussée : six, du 20/09 au 09/10, qui la nomment comme l'app
 * qu'elle utilise ; puis cinq autres jusqu'au 18/11 sans la nommer. Six de ses douze dernières vidéos la citaient encore :
 * la règle des deux vidéos la prouvait, et l'aurait prouvée tant que ces six restaient parmi ses trente dernières.
 *
 * Sur la prod du 24/11 (11 942 créateurs montrés), ~600 comptes reliés par leurs seules vidéos ne nommaient plus leur
 * app depuis plus de 42 jours tout en ayant publié au moins deux vidéos depuis — des comptes UGC passés à une autre app
 * (PCOS Pal → Noise, DealSeek → TendWell, Margins → SlowRead), des créateurs dont la campagne est finie, et des
 * homonymes entrés avant le filtre (« #houseappliances » sous House AI, la classe « 7mo B » sous 7mob).
 *
 * 42 jours : la fenêtre la plus longue que Kopycat montre d'une app (son historique jour par jour, radarModels.DAYS).
 * Une vidéo plus ancienne ne compte déjà plus dans ses vues : retirer son auteur n'en enlève aucune.
 */
export const PROOF_FRESH_MS = 42 * DAY;
/**
 * Un nom d'app d'au moins 4 lettres, sans espaces, est cherché tel quel dans les vidéos publiées après la dernière
 * citation. Ses motifs sont parfois plus étroits que ce qu'écrivent ses créateurs (« faithmode.app » quand une vidéo
 * dit « Search "Faith Mode" ») : un compte qui nomme encore l'app la pousse encore. Le nom ne sert qu'à garder.
 */
export const NAME_MIN = 4;

/** Le texte d'une vidéo et sa date de publication. */
export type DatedText = { text: string; at: number };

/** Le texte nomme-t-il l'app, par un motif ou par son nom ? */
function namesApp(text: string, rule: AppRule, name: string): boolean {
  const n = normalize(text);
  if (citesNormalized(n, rule)) return true;
  const key = normalize(name).compact;
  return key.length >= NAME_MIN && citesNormalized(n, { strong: [key], ...(rule.not ? { not: rule.not } : {}) });
}

/**
 * Sa preuve par vidéos est-elle PÉRIMÉE ? `texts` : ses dernières vidéos, les plus récentes d'abord. Oui quand sa
 * dernière vidéo qui cite l'app a plus de 42 jours ET qu'il a publié depuis au moins deux vidéos avec du texte (autant
 * qu'il en faut pour le prouver, `VET_MIN_VIDEOS`), dont aucune ne nomme l'app. Non quand aucune ne la cite (ce
 * n'est pas une preuve périmée, c'est une preuve absente), ni quand il n'a rien publié depuis (un compte qui ne publie
 * plus : rien de ce qu'on montre de lui ne parle d'autre chose). Une vidéo sans légende ni texte à l'écran ne dit rien :
 * elle ne compte pas. Rejoué sur la prod du 24/11, une seule vidéo après la campagne retirait aussi des créateurs qui
 * la poussaient encore sans la nommer (« My new obsession: having to stalk a missing girl… » d'un compte ColdTrace).
 */
export function staleVideoProof(texts: readonly DatedText[], rule: AppRule, name: string, now: number): boolean {
  const last = texts.findIndex((t) => citesNormalized(normalize(t.text), rule));
  if (last < 0 || now - texts[last].at <= PROOF_FRESH_MS) return false;
  const since = texts.slice(0, last).filter((t) => t.text.trim().length > 0);
  return since.length >= VET_MIN_VIDEOS && !since.some((t) => namesApp(t.text, rule, name));
}

/**
 * Un compte relié à son app par ses SEULES vidéos, et dont cette preuve est périmée (staleVideoProof) : l'export Kopycat
 * le montre en pause (#37) ; le Radar le met en pause à son relevé et ne le relance pas au rejugement
 * (convex/radar/radarNetworks). Décision du fondateur, 24/11/2026 (« arrêt complet ») : plus aucun relevé, gratuit,
 * payant ni Instagram, pour ces ~600 comptes ; il ne revient qu'à la main (`keptByHand`). Pseudo, bio, liste de départ,
 * ajout à la main et placement payé ne s'usent pas. `recent` : ses vidéos rangées, les plus récentes d'abord.
 */
export function staleLink(
  acc: { handle: string; bio?: string | null; matchedBy: "caption" | "manual" | "seed"; placement?: boolean },
  app: AppRule & { name: string },
  recent: readonly { platform?: string; caption?: string | null; hook?: string | null; publishedAt: number }[],
  now: number,
): boolean {
  if (acc.placement) return false;
  if (proofDetail(acc.handle, acc.bio, [], app, acc.matchedBy).by !== null) return false;
  const texts = recent.filter((r) => !r.platform).map((r) => ({ text: `${r.caption ?? ""} ${r.hook ?? ""}`, at: r.publishedAt }));
  return staleVideoProof(texts, app, app.name, now);
}

// ─── Le lien d'un compte à son app par ses vidéos rangées (export vers Kopycat) ─

/**
 * Ce que l'export vers Kopycat (swarmExportPage.videoLink) lit des dernières vidéos rangées d'un compte que rien d'autre
 * ne relie à son app : prouvé (la règle des vidéos d'accountProof), périmé (staleVideoProof), ou rien. Jusqu'au
 * 15/12/2026, chaque synchro relisait jusqu'à 30 vidéos de chacun de ces comptes. Le relevé, qui a ces vidéos en main, en
 * range le résumé sur le compte (radarTracked.videoLink) : ce qui ne dépend pas de l'heure. L'export en tire le même
 * verdict à son heure (`linkVerdict`), et relit les vidéos comme avant quand le résumé manque ou ne vaut plus pour son
 * app (`linkKey`). Une seule règle pour les deux chemins : `linkScanner`.
 */

/** Une vidéo rangée, telle que la lecture du lien la voit. */
export type LinkVideo = { platform?: string; caption?: string | null; hook?: string | null; publishedAt: number };

/** Le résumé, sans l'heure. */
export type LinkFacts = {
  /** La date de publication de la plus récente vidéo TikTok qui cite l'app ; null : aucune. */
  citeAt: number | null;
  /** Plus récentes qu'elle : au moins VET_MIN_VIDEOS vidéos avec du texte, dont aucune ne nomme l'app (staleVideoProof). */
  quiet: boolean;
  /** La règle des vidéos d'accountProof, sur toutes les vidéos lues. */
  proven: boolean;
};

/** Vidéos rangées lues pour le lien : les MEDIAN_WINDOW dernières (Reels compris, qui ne disent rien). */
export const LINK_WINDOW = MEDIAN_WINDOW;

/**
 * La lecture des vidéos d'un compte, des plus récentes aux plus anciennes, une à une. `settled(now)` : le verdict est
 * déjà sûr, quoi que disent les suivantes (l'export s'arrête là, comme il l'a toujours fait) ; `facts()` : le résumé.
 * Ce que staleVideoProof regarde (la plus récente qui cite, et ce qui a été publié depuis) est fixé dès la première
 * vidéo qui cite l'app ; la preuve, dès la deuxième.
 */
export function linkScanner(rule: AppRule, name: string) {
  let read = 0;
  let texts = 0;
  let cites = 0;
  let citeAt: number | null = null;
  let since = 0;
  let named = false;
  const quiet = () => since >= VET_MIN_VIDEOS && !named;
  const stale = (now: number) => citeAt !== null && now - citeAt > PROOF_FRESH_MS && quiet();
  return {
    /** Les LINK_WINDOW vidéos sont lues : les suivantes ne comptent pas. */
    full: () => read >= LINK_WINDOW,
    add(v: LinkVideo): void {
      read++;
      if (v.platform) return;
      const text = `${v.caption ?? ""} ${v.hook ?? ""}`;
      texts++;
      if (citesNormalized(normalize(text), rule)) {
        if (++cites === 1) citeAt = v.publishedAt;
      } else if (cites === 0 && text.trim().length > 0) {
        since++;
        if (namesApp(text, rule, name)) named = true;
      }
    },
    settled(now: number): "proven" | "stale" | null {
      if (stale(now)) return "stale";
      return cites >= VET_MIN_VIDEOS ? "proven" : null;
    },
    facts: (): LinkFacts => ({ citeAt, quiet: quiet(), proven: cites >= VET_MIN_VIDEOS || (cites >= 1 && cites >= texts * VET_MIN_SHARE) }),
  };
}

/** Le résumé des vidéos d'un compte (les plus récentes d'abord ; au-delà de LINK_WINDOW, ignorées). */
export function linkFacts(videos: readonly LinkVideo[], rule: AppRule, name: string): LinkFacts {
  const scan = linkScanner(rule, name);
  for (const v of videos) {
    if (scan.full()) break;
    scan.add(v);
  }
  return scan.facts();
}

/**
 * Le verdict à l'heure `now`, d'un compte que ni son pseudo ni sa bio ne relient à son app (c'est le cas de tout compte
 * dont l'export lit les vidéos) : périmé, prouvé par ses vidéos, ou rien.
 */
export function linkVerdict(f: LinkFacts, now: number): "proven" | "stale" | "none" {
  if (f.citeAt === null) return "none";
  if (now - f.citeAt > PROOF_FRESH_MS && f.quiet) return "stale";
  return f.proven ? "proven" : "none";
}

/**
 * La version de la règle du lien. À MONTER dès que ce qu'elle lit change de sens (citesNormalized, normalize, namesApp,
 * accountProof, staleVideoProof, PROOF_FRESH_MS, VET_MIN_VIDEOS, VET_MIN_SHARE, NAME_MIN, LINK_WINDOW) : chaque résumé
 * rangé avant ne vaut plus, l'export relit les vidéos jusqu'au relevé suivant du compte. Un test garde l'empreinte du
 * code de ces règles (tests/radar/radar-leviers-moyens.test.ts).
 */
export const LINK_VERSION = 1;

/** Empreinte de 53 bits d'un texte (cyrb53). */
function hash53(s: string): number {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}

/**
 * Pour qui vaut un résumé : l'app du compte (son id), ses motifs et son nom tels qu'ils étaient au relevé, et la version
 * de la règle. Le compte change d'app, ses motifs ou son nom changent : la clé change, l'export relit ses vidéos.
 */
export function linkKey(appId: string, app: AppRule & { name: string }): number {
  return hash53(JSON.stringify([LINK_VERSION, appId, app.strong, app.weak ?? null, app.context ?? null, app.not ?? null, app.name]));
}

/**
 * Les relevés du compte que le résumé a vus : `readAt` (relevé TikTok) et `igReadAt` (relevé Instagram) du compte tels
 * que le relevé qui range le résumé les écrit. Seuls ces deux relevés insèrent des vidéos rangées et ils écrivent chacun
 * le sien : un relevé qui ne refait pas le résumé (celui du code d'avant le 15/12/2026, après un retour arrière) le
 * change, et le résumé ne vaut plus (`linkStillHolds`).
 */
export type LinkStamp = { readAt?: number; igReadAt?: number };

/** Le résumé tel que le compte le range (radarTracked.videoLink) : les drapeaux à faux et une date absente sont omis. */
export type StoredLink = LinkStamp & { key: number; citeAt?: number; quiet?: boolean; proven?: boolean };

export function storedLink(key: number, stamp: LinkStamp, f: LinkFacts): StoredLink {
  const at = { ...(stamp.readAt !== undefined ? { readAt: stamp.readAt } : {}), ...(stamp.igReadAt !== undefined ? { igReadAt: stamp.igReadAt } : {}) };
  if (f.citeAt === null) return { key, ...at };
  return { key, ...at, citeAt: f.citeAt, ...(f.quiet ? { quiet: true } : {}), ...(f.proven ? { proven: true } : {}) };
}

export const factsOfStored = (s: StoredLink): LinkFacts => ({ citeAt: s.citeAt ?? null, quiet: s.quiet === true, proven: s.proven === true });

/**
 * Le résumé rangé sur ce compte vaut-il encore pour cette app ? Même app, mêmes motifs, même nom, même règle (`linkKey`),
 * et aucun relevé du compte depuis le sien (`readAt`, `igReadAt`).
 */
export function linkStillHolds(
  s: StoredLink | undefined,
  account: LinkStamp,
  app: AppRule & { _id: string; name: string },
): s is StoredLink {
  return !!s && s.key === linkKey(app._id, app) && s.readAt === account.readAt && s.igReadAt === account.igReadAt;
}

/**
 * Le résumé à ranger sur un compte, de ses vidéos rangées (les plus récentes d'abord), de son app et de ses relevés
 * tels que ce relevé les écrit ; sans app, aucun.
 */
export function linkOfAccount(app: (AppRule & { _id: string; name: string }) | null, recent: readonly LinkVideo[], stamp: LinkStamp): StoredLink | undefined {
  return app ? storedLink(linkKey(app._id, app), stamp, linkFacts(recent, app, app.name)) : undefined;
}

// ─── Un passage du filtre ────────────────────────────────────────────────────

/** Comptes vérifiés au plus par passage (un passage toutes les 5 minutes, une page par compte). */
export const VET_PER_RUN = 120;
/** Durée d'un passage, au plus. */
export const VET_MAX_MS = 4 * 60_000;
/** Pages refusées d'affilée qui arrêtent le passage. */
export const VET_BREAKER = 5;
/** Verdicts écrits d'un coup. */
export const VET_APPLY_BATCH = 20;
/**
 * Un compte qui attend sa vérification depuis 6 heures (TikTok ne sert pas sa page) entre quand même : son premier
 * relevé, payant, le prouvera ou le mettra en pause (`needsProof`).
 */
export const VET_MAX_WAIT_MS = 6 * HOUR;
/** Un compte écarté n'est pas revérifié pour la même app avant 30 jours. */
export const REJECTED_KEEP_MS = 30 * 24 * HOUR;

export type VetPage = { ok: true; text: string } | { ok: false; kind: "absent" | "suspect" };

export type VetOutcome =
  /** Prouvé : il entre, avec ses abonnés et sa bio lus sur sa page. */
  | { kind: "proven"; proof: Proof; fans: number; bio: string }
  /** Pas un compte qui pousse l'app : il n'entre pas. « stale » : il l'a poussée, il ne la nomme plus (staleVideoProof). */
  | { kind: "unproven"; why: "private" | "cites" | "stale" }
  /** Sa page publique ne dit rien (TikTok ne la sert pas pour ce compte, ou elle ne liste aucune vidéo) : son premier relevé tranchera. */
  | { kind: "paid" }
  /** TikTok a refusé la page : à redemander au passage suivant. */
  | { kind: "retry" };

/**
 * Ce que la page publique d'un compte dit de lui, pour l'app où on l'a trouvé. `app` : le nom de l'app et l'heure du
 * passage, qui disent si sa preuve par vidéos est encore fraîche.
 */
export function vetOutcome(page: VetPage, handle: string, rule: AppRule, app: { name: string; now: number }): VetOutcome {
  if (!page.ok) return page.kind === "absent" ? { kind: "paid" } : { kind: "retry" };
  const profile = parseFreeProfile(page.text);
  if (!profile) return { kind: "retry" };
  // Un compte privé ne se relève pas : il n'a rien à montrer.
  if (profile.private) return { kind: "unproven", why: "private" };
  const proof = accountProof(
    handle,
    profile.bio,
    profile.videos.map((v) => v.caption),
    rule,
  );
  // Prouvé par des vidéos d'il y a plus de 42 jours, et il a publié depuis sans nommer l'app : il ne la pousse plus.
  if (proof === "videos" && staleVideoProof(profile.videos.map((v) => ({ text: v.caption, at: v.publishedAt })), rule, app.name, app.now)) {
    return { kind: "unproven", why: "stale" };
  }
  if (proof) return { kind: "proven", proof, fans: profile.fans, bio: profile.bio };
  return profile.videos.length === 0 ? { kind: "paid" } : { kind: "unproven", why: "cites" };
}

/** Attend-il depuis trop longtemps (la page n'est jamais servie) ? Il entre alors par le relevé payant. */
export const waitedTooLong = (queuedAt: number, now: number): boolean => now - queuedAt >= VET_MAX_WAIT_MS;
