/**
 * Auto-fills the Author field from the currently logged-in Sanity editor.
 *
 * Privacy tip: If a streamer logs in with a personal Google account and wants
 * their Twitch handle shown instead of their real Google name, add their email
 * to AUTHOR_ALIASES below and re-run `npx sanity deploy`.
 */

export const AUTHOR_ALIASES = {
  // "dets.email@gmail.com": "Dets",
  // "biller.email@gmail.com": "Biller",
  // "bunny.email@gmail.com": "Bunnyvixeh",
  // "baz.email@gmail.com": "BAZ1NGA",
  // "howling.email@gmail.com": "howlingW",
  // "evelina.email@gmail.com": "ev3liinaa",
};

export function resolveAuthor(context) {
  const user = context?.currentUser;
  if (!user) return "Superbia Mentis Team";

  const emailKey = (user.email || "").trim().toLowerCase();
  if (emailKey && AUTHOR_ALIASES[emailKey]) {
    return AUTHOR_ALIASES[emailKey];
  }

  return user.name || "Superbia Mentis Team";
}
