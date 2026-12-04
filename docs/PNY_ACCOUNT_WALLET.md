# PennyCoin account wallet

PNY is fictional, nonredeemable play money. The account wallet uses WildCard Party's existing account database and HttpOnly session cookie. The main site never receives the session token or database credentials.

- One initial 6,666 PNY balance per account, created when the wallet is first opened.
- Guest balances remain separate under the original browser storage key. No automatic import or reset.
- Connect account is explicit; the selected mode is remembered per browser tab. Account failures never silently switch to local wagering. Free practice remains available.
- The server computes both game outcomes. Clients send only game selection, stake, expected account identity, revision, and unique action ID.
- A revision-guarded SQL update and action receipt commit in one statement. Duplicate IDs replay the original outcome; stale revisions require refresh.
- The recent wallet history is limited to 30 settlement entries; full account action receipts are retained and exportable in revision order.
- Refresh account retrieves current balances and held craps wagers. Owner-only issuance is available from the Party member administration screen, with explicit confirmation and unique request IDs. No automated rewards.
- The copied server engines must remain in sync with the approved client rules.

## Release order

1. Verify the SQL schema and authenticated API in an isolated database/test account. Never use an existing user's balance as a test fixture.
2. Release the Party backend before the main frontend, retaining the existing database destination and auth configuration.
3. Verify the actual production-origin CORS, signed-out 401, signed-in wallet, and account isolation.
4. Release the reviewed frontend and verify the Bank, Black Book PNY tab, Lucky 666 and Craps, plus the local and practice modes.
5. Confirm export and held point persistence.

Local tests used a synthetic identity and in-memory wallet store with the actual API handler and built browser UI. This does not replace real PostgreSQL and session-cookie verification.

Expanded table: legacy held line bets migrate into the new table on its first roll. All table changes and outcomes settle together; old account clients cannot start a legacy roll while an expanded table is active. House conventions: 3x odds, double field 2/12, 5% win-only commission, integer profit rounded down, commission rounded up, resolved stakes removed. Guest and practice modes stay separate.
