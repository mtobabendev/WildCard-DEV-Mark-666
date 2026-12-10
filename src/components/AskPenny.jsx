import { useEffect, useRef, useState } from 'react';
import './AskPenny.css';
import { usePennyProvider } from './use-penny-provider.js';
import { pennyProviderName, preparePennyMessages } from './penny-provider-client.js';
import PennyActiveAvatar from './PennyActiveAvatar.jsx';
import PennyPixelAvatar from './PennyPixelAvatar.jsx';
import { presentationForPath } from './penny-presentation.js';
import { interpretLocalMemory, performLocalMemory, withLocalMemory } from './penny-local-memory.js';
import { interpretConversationControl, readBrowserConversation, saveBrowserConversation } from './penny-conversation-client.js';

// Extracted from WildCard Party's Ask Penny experience.
// Calls the shared Party backend via this site's same-origin /api/penny relay.
const SESSION_KEY = 'wildcard-after-hours:ask-penny-v1';
const MEMORY_KEY = 'wildcard:ask-penny:browser-memories-v1';
function getBrowserNotes() {
  try { const value=JSON.parse(window.localStorage.getItem(MEMORY_KEY)||'[]'); return Array.isArray(value)?value.filter(x=>typeof x==='string').slice(0,20):[]; }
  catch { return []; }
}

function loadMessages(sessionKey) {
  try {
    const value = JSON.parse(window.sessionStorage.getItem(sessionKey) || '[]');
    return Array.isArray(value)
      ? value.filter((item) => (
        (item?.role === 'user' || item?.role === 'assistant')
        && typeof item.text === 'string'
      )).slice(-20)
      : [];
  } catch {
    return [];
  }
}

export default function AskPenny({ embedded = false, onClose } = {}) {
  const presentation = embedded ? 'standard' : presentationForPath(window.location.pathname);
  const cabaret = presentation === 'cabaret';
  const sessionKey = cabaret ? SESSION_KEY + ':cabaret' : SESSION_KEY;
  const continuityKey = sessionKey + ':continuity-v1';
  const [open, setOpen] = useState(embedded);
  const {provider,providerError}=usePennyProvider(open);
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState(() => {
    const session = loadMessages(sessionKey);
    if (session.length) return session;
    try { return readBrowserConversation(window.localStorage, continuityKey).messages; }
    catch { return []; }
  });
  const [continuityEnabled, setContinuityEnabled] = useState(() => {
    try { return readBrowserConversation(window.localStorage, continuityKey).enabled; }
    catch { return false; }
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const abortRef = useRef(null);
  const transcriptRef = useRef(null);
  const triggerRef = useRef(null);

  // Publish only the actual launcher height; placement remains in the existing CSS.
  useEffect(() => {
    const dock = triggerRef.current;
    if (embedded || !dock) return;
    const root = document.documentElement;
    const measure = () => root.style.setProperty('--wcd-ask-dock-height', dock.offsetHeight + 'px');
    measure();
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    observer?.observe(dock);
    if (!observer) window.addEventListener('resize', measure);
    return () => {
      observer?.disconnect();
      if (!observer) window.removeEventListener('resize', measure);
      root.style.removeProperty('--wcd-ask-dock-height');
    };
  }, [embedded]);

  useEffect(() => {
    if (busy) return;
    try {
      window.sessionStorage.setItem(
        sessionKey,
        JSON.stringify(messages.slice(-20).map(({ id, role, text }) => ({ id, role, text }))),
      );
    } catch {
      // Chat remains available when session storage is disabled.
    }
    if (continuityEnabled) {
      try { saveBrowserConversation(window.localStorage, continuityKey, messages); }
      catch { /* Browser may disable persistent storage. */ }
    }
  }, [busy, messages, sessionKey, continuityKey, continuityEnabled]);

  useEffect(() => {
    if (open && transcriptRef.current) {
      transcriptRef.current.scrollTop = transcriptRef.current.scrollHeight;
    }
  }, [messages, open]);

  useEffect(() => () => {
    abortRef.current?.abort();
  }, []);

  function closePanel() {
    abortRef.current?.abort();
    setOpen(false);
    triggerRef.current?.focus();
    if (embedded) onClose?.();
  }

  function clearSession() {
    if (busy) return;
    setMessages([]);
    setDraft('');
    setError('');
    try { window.sessionStorage.removeItem(sessionKey); } catch { /* optional */ }
    if (continuityEnabled) {
      try { saveBrowserConversation(window.localStorage, continuityKey, []); }
      catch { /* optional */ }
    }
  }

  async function sendMessage(event) {
    event?.preventDefault();
    const text = draft.trim();
    if (!text || busy) return;

    const stamp = Date.now();
    const incoming = { id: 'user-' + stamp, role: 'user', text };
    const continuityCommand = interpretConversationControl(text);
    if (continuityCommand) {
      let reply;
      if (continuityCommand === 'enable') {
        try {
          saveBrowserConversation(window.localStorage, continuityKey, messages);
          setContinuityEnabled(true);
          reply = "Conversation continuity is on in this browser, Honey. I'll keep our most recent exchanges for 24 hours. Say 'conversation off' to erase them.";
        } catch {
          reply = "Your browser blocked persistent storage, Honey. I couldn't enable continuity.";
        }
      } else if (continuityCommand === 'disable') {
        try { window.localStorage.removeItem(continuityKey); }
        catch { /* no more local persistence on this interface */ }
        setContinuityEnabled(false);
        reply = "Conversation continuity is off, Honey. I cleared the saved browser transcript.";
        setMessages([]);
      } else if (continuityCommand === 'clear') {
        try {
          if (continuityEnabled) saveBrowserConversation(window.localStorage, continuityKey, []);
        } catch { /* no persistence */ }
        reply = "Fresh start, Honey. I cleared our recent conversation.";
        setMessages([]);
      } else {
        reply = continuityEnabled
          ? "Our 24-hour conversation continuity is on in this browser, Honey."
          : "Our conversation continuity is off, Honey. Say 'keep our conversation' to enable it.";
      }
      setDraft('');
      setError('');
      setMessages([{ id:'penny-'+stamp,role:'assistant',text:reply }]);
      return;
    }
    const memoryCmd = interpretLocalMemory(text);
    if (memoryCmd) {
      const result = performLocalMemory(getBrowserNotes(), memoryCmd);
      let responseText = result.reply;
      if (result.changed) {
        try { window.localStorage.setItem(MEMORY_KEY, JSON.stringify(result.notes)); }
        catch { responseText = "Browser storage is unavailable, Honey. I couldn't save that change."; }
      }
      setDraft('');
      setError('');
      setMessages((current) => [...current, incoming, {id:'penny-'+stamp,role:'assistant',text:responseText}].slice(-20));
      return;
    }
    if (!provider) { setError(providerError || 'Penny provider is still connecting.'); return; }
    if (provider === 'local-pi' && text.length > 500) { setError('PennyzLair accepts up to 500 characters.'); return; }
    const responseId = 'penny-' + stamp;
    const outgoing = [...messages, incoming].slice(-10)
      .filter((item) => item.text.trim())
      .map((item) => ({ role: item.role, content: item.text }));
    if (outgoing.length) {
      const last = outgoing[outgoing.length - 1];
      const enriched = withLocalMemory(last.content, getBrowserNotes());
      if (provider !== 'local-pi' || enriched.length <= 500) last.content = enriched;
    }

    setDraft('');
    setError('');
    setBusy(true);
    setMessages((current) => [
      ...current,
      incoming,
      { id: responseId, role: 'assistant', text: '', pending: true, provider },
    ].slice(-20));

    const controller = new AbortController();
    abortRef.current = controller;
    let received = '';

    try {
      const response = await fetch('/api/penny', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: preparePennyMessages(outgoing,provider), presentation, provider }),
        signal: controller.signal,
      });

      if (!response.ok) {
        let message = "Penny's line is unavailable right now.";
        try {
          const payload = await response.json();
          if (typeof payload?.error === 'string') message = payload.error;
        } catch { /* retain fallback */ }
        throw new Error(message);
      }
      if (response.headers.get('X-Penny-Provider') !== provider) throw new Error('Penny provider mismatch.');
      if (!response.body) throw new Error('The reply stream did not open.');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        if (!chunk) continue;
        received += chunk;
        setMessages((current) => current.map((message) => (
          message.id === responseId
            ? { ...message, text: message.text + chunk }
            : message
        )));
      }
      const trailing = decoder.decode();
      if (trailing) {
        received += trailing;
        setMessages((current) => current.map((message) => (
          message.id === responseId
            ? { ...message, text: message.text + trailing }
            : message
        )));
      }
      if (!received.trim()) throw new Error('Penny answered with radio silence. Try again.');
      setMessages((current) => current.map((message) => (
        message.id === responseId ? { ...message, pending: false } : message
      )));
    } catch (cause) {
      const interrupted = cause?.name === 'AbortError';
      setMessages((current) => current.map((message) => (
        message.id === responseId
          ? {
              ...message,
              pending: false,
              failed: true,
              text: message.text || (interrupted
                ? 'Transmission interrupted.'
                : 'I lost the line before I could answer.'),
            }
          : message
      )));
      if (!interrupted) {
        setError(cause?.message || "Penny's line is unavailable right now.");
      }
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      setBusy(false);
    }
  }

  return (
    <div className="after-ask" data-embedded={embedded ? 'true' : undefined} data-presentation={presentation}>
      {open && (
        <section
          className="after-ask__panel"
          role="dialog"
          aria-label="Ask Penny"
          aria-modal="false"
          onKeyDown={(event) => {
            if (event.key === 'Escape') closePanel();
          }}
        >
          <header className="after-ask__header">
            <div className="after-ask__identity">
              <span className="after-ask__sigil" aria-hidden="true">
                <PennyActiveAvatar />
              </span>
              <div className="after-ask__identity-copy">
                <strong>ASK PENNY</strong>
                <small>{cabaret ? 'AFTER HOURS / CABARET CONCIERGE' : 'YOUR WILDCARD CONCIERGE'}</small>
              </div>
            </div>
            <div className="after-ask__header-actions">
              <button type="button" disabled={busy || messages.length === 0} onClick={clearSession}>
                Clear
              </button>
              <button type="button" onClick={closePanel} aria-label="Close Ask Penny">×</button>
            </div>
          </header>
          <div ref={transcriptRef} className="after-ask__transcript" aria-live="polite" aria-relevant="additions text">
            {messages.length === 0 && (
              <div className="after-ask__message after-ask__message--penny">
                <span>PENNY / LIVE CHAT</span>
                <p>{cabaret ? 'Welcome behind the velvet curtain. Pull up a chair, darling. What’s on your mind?' : "Door's open. What do you need?"}</p>
              </div>
            )}
            {messages.map((message) => (
              <div
                key={message.id}
                className={'after-ask__message ' + (
                  message.role === 'user' ? 'after-ask__message--user' : 'after-ask__message--penny'
                )}
              >
                <span>{message.role === 'user' ? 'YOU' : message.provider === 'local-pi' ? 'PENNY / PENNYZLAIR' : 'PENNY'}</span>
                <p>{message.text}{message.pending && <i className="after-ask__typing" aria-hidden="true" />}</p>
              </div>
            ))}
            {(error || providerError) && <p className="after-ask__error" role="alert">{error || providerError}</p>}
          </div>
          <form className="after-ask__input" onSubmit={sendMessage}>
            <textarea
              value={draft}
              disabled={busy}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  sendMessage(event);
                }
              }}
              aria-label="Message Penny"
              placeholder={busy ? 'Penny is answering…' : (cabaret ? 'Tell Penny what’s on your mind…' : 'Ask Penny anything…')}
              rows={2}
              maxLength={provider === 'local-pi' ? 500 : 2000}
            />
            <button type="submit" disabled={busy || !draft.trim()}>
              {busy ? 'LIVE' : 'SEND'}
            </button>
          </form>
          <p className="after-ask__disclaimer">{provider ? pennyProviderName(provider) : "Connecting to Penny…"} · {provider === "local-pi" ? "Local inference; short conversation context. No cloud fallback." : "This chat is kept in your current browser session."}</p>
        </section>
      )}
      {!embedded && <button
        ref={triggerRef}
        className="after-ask__dock"
        type="button"
        aria-label={open ? 'Close Ask Penny' : 'Open Ask Penny'}
        aria-expanded={open}
        onClick={() => open ? closePanel() : setOpen(true)}
      >
        <span className="after-ask__dock-avatar" aria-hidden="true">
          {open ? <span className="penny-pixel-avatar penny-pixel-avatar--still">♠</span> : <PennyPixelAvatar />}
        </span>
        <span className="after-ask__dock-copy">
          <strong>ASK PENNY</strong>
          <small>{open ? 'CLOSE CHAT' : 'LIVE CONCIERGE'}</small>
        </span>
        <span className="after-ask__dock-light" aria-hidden="true" />
      </button>}
    </div>
  );
}
