import PerformanceStillSource from './PerformanceStillSource.jsx';
import ViewportVideo from './ViewportVideo.jsx';
import PanelCaption from './PanelCaption.jsx';
import { pennyWebsiteMailto } from './penny-contact-email.js';
import './PennyCoinHub.css';
import PennyAccountWallet from './PennyAccountWallet.jsx';

export default function PennyCoinHub({ active, captionActive = false }) {
  return (
    <div className="pennycoin-hub">
      <header className="pennycoin-hub__hero">
        <div>
          <p className="pennycoin-hub__overline">WILDCARD DEV // CHAMBER SEVEN</p>
          <h2>The Bank of Penny</h2>
          <PanelCaption className="pennycoin-hub__tagline" active={captionActive} text="Currency without captivity." />
          <p>Meet PennyCoin (PNY): our parody of the financial system, built for fun, not profit.</p>
          <strong className="pennycoin-hub__grant">6,666 PNY</strong>
          <p>Complimentary starting balance when you open your account wallet. Guest play remains browser-local.</p>
        </div>
        <ViewportVideo className="pennycoin-hub__video" src="/static/PennyCoinBanker.mp4" poster="/static/PennyCoinBanker.webp"
          active={active} loop budgeted respectReducedMotion aria-label="Penny presents PennyCoin in her neon bank vault" />
      </header>
      <section className="pennycoin-hub__section">
        <PennyAccountWallet />
        <h3>The PennyCoin Charter</h3>
        <p>Monopoly money with a real digital ledger behind it. No real-money purchases, cash-outs, cryptocurrency conversion, expiring balances or mandatory advertising. Ask the Owner for more coins when you need them. Donations stay entirely separate.</p>
        <div className="pennycoin-hub__grid">
          <article><h4>Penny's Black Book</h4><p>Shared account wallet and transaction history.</p></article>
          <article><h4>Penny's Casino</h4><p>Lucky 666 and Craps share your selected PNY wallet.</p><a href="/dice">Visit the Dice Chamber</a></article>
          <article><h4>Skinner Box Monopoly</h4><p>Planned satirical game rewards and optional parody commercials.</p></article>
          <article><h4>Bonus content</h4><p>Planned fictional purchases and unlocks. Essential features remain free.</p></article>
        </div>
      </section>
      <section className="pennycoin-hub__section">
        <h3>WildCard DEV // Financial Technology Services</h3>
        <p>We build custom financial software: digital wallets, transaction ledgers, payment integrations, account dashboards and secure client-specific workflows. Bring us your idea.</p>
        <div className="pennycoin-hub__grid">
          <article><picture><PerformanceStillSource media="(prefers-reduced-motion: reduce), (max-width: 240px)" srcSet="/static/Bitcoin_Neon_Animated.webp" /><img className="pennycoin-hub__bitcoin" src="/static/Bitcoin_Neon_Animated.gif" alt="Bitcoin" width="384" height="168" loading="lazy" decoding="async" /></picture><h4>Bitcoin and digital assets</h4><p>Discuss Bitcoin-compatible interfaces and integrations. PennyCoin is separate from Bitcoin and has no real-world monetary value.</p></article>
          <article><h4>Tor Browser and privacy</h4><p>Our local Raspberry Pi workstation runs a functional Tor Browser, as confirmed by the Owner. We offer privacy-focused browser environments and Tor-compatible client workflows. Contact us to discuss your requirements or arrange a demonstration.</p><a href="https://www.torproject.org/download/" target="_blank" rel="noopener noreferrer">Official Tor Browser</a></article>
          <article><h4>Penny recommends Tangem Wallet</h4><p>Keep control of your cryptocurrency keys. Tangem is a self-custody hardware wallet card that works with compatible NFC-enabled smartphones. Keep a secure backup and research the risks before using any crypto wallet. Tangem is for real digital assets, not PennyCoin.</p><a href="https://tangem.com/en/usa/" target="_blank" rel="noopener noreferrer">Explore Tangem Wallet</a><p>Independent recommendation; no partnership or affiliate relationship is implied.</p></article>
        </div>
        <p>Software development services, not a bank, investment service or cryptocurrency exchange.</p>
        <a className="pennycoin-hub__contact" href={pennyWebsiteMailto('WildCard DEV Financial Technology Inquiry\r\n\r\nHi Penny,\r\n\r\n')}>Discuss your project with Penny</a>
      </section>
    </div>
  );
}
