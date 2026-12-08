import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, MessageCircle, Send, Sparkles, X, ChevronDown } from 'lucide-react';
import { useApp } from '../lib/context';
import { dealer, money, type Car } from '../lib/data';
import { supabase } from '../lib/supabase';
type Message = { role: 'user' | 'assistant'; text: string; cars?: Car[] };
export function Chat() {
  const { cars } = useApp();
  const [open, setOpen] = useState(false),
    [input, setInput] = useState(''),
    [busy, setBusy] = useState(false),
    [messages, setMessages] = useState<Message[]>([
      {
        role: 'assistant',
        text: 'Hi, I’m your car concierge. Tell me your budget and what you need from your next car — or I can help you plan a visit.',
      },
    ]);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener('open-chat', handler);
    return () => window.removeEventListener('open-chat', handler);
  }, []);
  useEffect(() => {
    if (open) end.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, open, busy]);
  async function send(text: string) {
    if (!text.trim() || busy) return;
    const next: Message[] = [...messages, { role: 'user', text: text.trim().slice(0, 1000) }];
    setMessages(next);
    setInput('');
    setBusy(true);
    try {
      if (import.meta.env.VITE_AI_CONCIERGE_ENABLED === 'true' && supabase) {
        const { data, error } = await supabase.functions.invoke('car-concierge', {
          body: { messages: next.map((m) => ({ role: m.role, content: m.text })).slice(-10) },
        });
        if (error || !data?.reply) throw new Error('AI unavailable');
        setMessages([...next, { role: 'assistant', text: data.reply }]);
      } else {
        const lower = text.toLowerCase();
        let response: Message;
        if (/dealer|contact|phone|email|human/.test(lower)) {
          response = {
            role: 'assistant',
            text: `Talk directly to Clemxod Auto: ${dealer.email} or ${dealer.phone}. We’re in ${dealer.address}. Use “Book a visit” below to send a request.`,
          };
        } else if (
          /book|tour|visit|test|checkup|check.up|inspect|service|maintenance/.test(lower)
        ) {
          response = {
            role: 'assistant',
            text: 'Let’s plan your next step. Book a viewing and test drive, request a vehicle health check, or arrange maintenance using “Book a visit” below. Pick a preferred date and the dealer will confirm. I can’t confirm appointments in chat.',
          };
        } else {
          const budgetMatch = lower.match(
            /(?:\$|under|budget|below|up to)\s*([\d,.]+)\s*(k|thousand)?/,
          );
          const budget = budgetMatch
            ? Number(budgetMatch[1].replace(/,/g, '')) * (budgetMatch[2] ? 1000 : 1)
            : Infinity;
          const mentioned = cars.filter(
            (c) => lower.includes(c.brand.toLowerCase()) || lower.includes(c.model.toLowerCase()),
          );
          const results = (mentioned.length ? mentioned : cars)
            .filter(
              (c) =>
                c.status === 'available' &&
                (!Number.isFinite(budget) || (c.price !== null && c.price <= budget)) &&
                (!/suv|family/.test(lower) || c.body === 'SUV') &&
                (!/hybrid/.test(lower) || c.fuel === 'Hybrid'),
            )
            .slice(0, 3);
          response = results.length
            ? {
                role: 'assistant',
                text: `Here are ${results.length} options to explore${Number.isFinite(budget) ? ` within ${money(budget)}` : ''}. ${results.some((c) => c.sample) ? 'These are sample listings; the dealer must confirm actual prices, specifications, and availability.' : 'Confirm availability with the dealer. Prices marked as estimates need dealer approval.'} What matters most: space, fuel economy, or a particular brand?`,
                cars: results,
              }
            : {
                role: 'assistant',
                text: 'I couldn’t find a match in the current catalogue. Try a wider budget, or contact the dealer about sourcing a car. What brand or body type do you have in mind?',
              };
        }
        setMessages([...next, response]);
      }
    } catch {
      setMessages([
        ...next,
        {
          role: 'assistant',
          text: `The AI service isn’t available right now. You can still explore cars and book a visit below, or contact ${dealer.email}.`,
        },
      ]);
    } finally {
      setBusy(false);
    }
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    send(input);
  }
  return (
    <div className="chat-widget">
      {open && (
        <section className="chat-panel" role="dialog" aria-label="Car concierge">
          <div className="chat-header">
            <span className="chat-avatar">
              <Sparkles size={22} />
            </span>
            <div>
              <strong>Your car concierge</strong>
              <span>
                {import.meta.env.VITE_AI_CONCIERGE_ENABLED === 'true'
                  ? 'AI shopping assistant'
                  : 'Guided shopping assistant'}
              </span>
            </div>
            <button
              className="icon-button"
              onClick={() => setOpen(false)}
              aria-label="Close concierge"
            >
              <X size={20} />
            </button>
          </div>
          <div className="chat-messages" aria-live="polite">
            {messages.map((m, i) => (
              <div className={`chat-message ${m.role}`} key={i}>
                <p>{m.text}</p>
                {m.cars?.map((c) => (
                  <Link
                    to={`/cars/${c.id}`}
                    key={c.id}
                    className="chat-car"
                    onClick={() => setOpen(false)}
                  >
                    <img src={c.images[0]} alt="" />
                    <span>
                      <strong>
                        {c.brand} {c.model}
                      </strong>
                      {money(c.price)}
                    </span>
                    <ArrowUpRight size={16} />
                  </Link>
                ))}
              </div>
            ))}
            {busy && <p className="chat-thinking">Finding your way forward…</p>}
            <div ref={end} />
          </div>
          <div className="chat-suggestions">
            {['Show me SUVs', 'Book a test drive', 'Contact dealer'].map((s) => (
              <button key={s} onClick={() => send(s)} disabled={busy}>
                {s}
              </button>
            ))}
          </div>
          <div className="chat-links">
            <Link to="/cars" onClick={() => setOpen(false)}>
              Explore cars
            </Link>
            <Link to="/book" onClick={() => setOpen(false)}>
              Book a visit <ArrowUpRight size={12} />
            </Link>
          </div>
          <form onSubmit={submit} className="chat-input">
            <input
              aria-label="Message the concierge"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tell me what you’re looking for…"
              maxLength={1000}
            />
            <button aria-label="Send message" disabled={busy || !input.trim()}>
              <Send size={18} />
            </button>
          </form>
          <div className="chat-disclaimer">
            Shopping guidance · Always confirm details with the dealer.
          </div>
        </section>
      )}
      <button
        className={`chat-toggle ${open ? 'opened' : ''}`}
        onClick={() => setOpen(!open)}
        aria-label={open ? 'Minimise car concierge' : 'Open car concierge'}
        aria-expanded={open}
      >
        {open ? (
          <ChevronDown size={24} />
        ) : (
          <>
            <span className="chat-toggle-icon">
              <Sparkles size={22} />
            </span>
            <span>
              Let’s find your car<span>Your personal car concierge</span>
            </span>
            <MessageCircle size={19} />
            <i />
          </>
        )}
      </button>
    </div>
  );
}
