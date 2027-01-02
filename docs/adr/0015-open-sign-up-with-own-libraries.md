# Anyone can sign up, and each User has their own Library

The app signs Users in itself with better-auth (email and password), storing its tables in D1. Sign-up is open to anyone, and every User gets one private Library: Games and Tags have an owner, and everything else belongs to a User through its Game. The API answers nothing without a session, and treats another User's Game as not found. We use no third parties for signing in or sending email, and stay on Cloudflare's free plan.

## Considered Options

- **One account with sign-up closed.** This was the earlier decision, and dropped before it was built, because we want a proper way for others to sign up. Opening sign-up without separate Libraries would give every new account full access to the same one.
- **Invited accounts sharing one Library.** Rejected: everyone could edit and delete everything. Sharing a Library may come later, as its own feature.
- **Cloudflare Access in front of the whole Worker.** No auth code at all, but login is then outside the app and can't grow into a Library per User.
- **Google sign-in.** No passwords to hash or reset. Rejected to avoid depending on a third party and requiring a Google account.
- **Workers' paid plan.** Would take away the doubt about hashing below. Rejected for now, because this is a personal app.
- **An email service for verification and password resets.** Rejected until it's needed, because it is a third party too.

## Consequences

- better-auth's default hash (scrypt) took about 55 ms of CPU on a laptop, and the free plan allows 10 ms per request, with room for infrequent overruns. We rely on signing in being rare, and keep scrypt at its default strength, run through `node:crypto`. This has to be tested on Cloudflare before sign-in is built on it. If it fails, or the number of Users grows, the options are doing the slow hash in the browser or the paid plan. Weakening the hash is not one of them.
- Sessions last 90 days and are renewed with use, so signing in at the table is rare. Changing the password signs out the other devices, which also covers a lost phone.
- Without email, an address is never verified, and a forgotten password is reset by hand with a script.
- Signing in and signing up each allow 5 attempts per IP address, and then a wait of 5 minutes. better-auth's default of 3 per 10 seconds leaves far more room for guessing, and runs the slow hash more often. Attempts that work count too, and people on the same network share the limit.
- Attempts are counted in D1 by the address in `CF-Connecting-IP`, because memory isn't shared between Worker instances. There is no account lockout, which a stranger could use to lock a User out.
- The offline cache (ADR 0005) stays readable when the session expires, so that never locks a User out of the rules at the table. It belongs to one User: signing out clears it, and so does signing in as someone else.
- When the session expires while writing, the User signs in over the open editor, only as the same User. Otherwise text from one Library could be saved into another.
