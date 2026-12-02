import ViewportVideo from './ViewportVideo.jsx';
import { pennyWebsiteMailto } from './penny-contact-email.js';
import './PennyCoinHub.css';

export default function PennyCoinHub({ active }) {
  return (
    <div className="pennycoin-hub">
      <header className="pennycoin-hub__hero">
        <div>
          <p className="pennycoin-hub__overline">WILDCARD DEV // CHAMBER SEVEN</p>
          <h2>The Bank of Penny</h2>
          <p className="pennycoin-hub__tagline">Currency without captivity.</p>
          <p>Meet PennyCoin (PNY): our parody of the financial system, built for fun, not profit.</p>
          <strong className="pennycoin-hub__grant">6,666 PNY</strong>
          <p>Planned complimentary balance for every registered user. The wallet and shared economy are in development.</p>
        </div>
        <ViewportVideo className="pennycoin-hub__video" src="/static/PennyCoinBanker.mp4" poster="/static/PennyCoinBanker.webp"
          active={active} loop budgeted respectReducedMotion aria-label="Penny presents PennyCoin in her neon bank vault" />
      </header>
      <section className="pennycoin-hub__section">
        <h3>The PennyCoin Charter</h3>
        <p>Monopoly money with a real digital ledger behind it. No real-money purchases, cash-outs, cryptocurrency conversion, expiring balances or mandatory advertising. Ask the Owner for more coins when you need them. Donations stay entirely separate.</p>
        <div className="pennycoin-hub__grid">
          <article><h4>Penny's Black Book</h4><p>Planned shared wallet and transaction history.</p></article>
          <article><h4>Kandy's Casino</h4><p>Planned fictional-credit games and payouts.</p><a href="/dice">Visit the Dice Chamber</a></article>
          <article><h4>Skinner Box Monopoly</h4><p>Planned satirical game rewards and optional parody commercials.</p></article>
          <article><h4>Bonus content</h4><p>Planned fictional purchases and unlocks. Essential features remain free.</p></article>
        </div>
      </section>
      <section className="pennycoin-hub__section">
        <h3>WildCard DEV // Financial Technology Services</h3>
        <p>We build custom financial software: digital wallets, transaction ledgers, payment integrations, account dashboards and secure client-specific workflows. Bring us your idea.</p>
        <div className="pennycoin-hub__grid">
          <article><img className="pennycoin-hub__bitcoin" src="/static/bitcoin-logo.svg" alt="Bitcoin" width="307" height="64" loading="lazy" decoding="async" /><h4>Bitcoin and digital assets</h4><p>Discuss Bitcoin-compatible interfaces and integrations. PennyCoin is separate from Bitcoin and has no real-world monetary value.</p></article>
          <article><h4>Tor Browser and privacy</h4><p>Privacy-focused browser environments and Tor-compatible client workflows. Contact us to discuss your requirements or arrange a demonstration.</p><a href="https://www.torproject.org/download/" target="_blank" rel="noopener noreferrer">Official Tor Browser</a></article>
        </div>
        <p>Software development services, not a bank, investment service or cryptocurrency exchange.</p>
        <a className="pennycoin-hub__contact" href={pennyWebsiteMailto('WildCard DEV Financial Technology Inquiry\r\n\r\nHi Penny,\r\n\r\n')}>Discuss your project with Penny</a>
      </section>
    </div>
  );
}
