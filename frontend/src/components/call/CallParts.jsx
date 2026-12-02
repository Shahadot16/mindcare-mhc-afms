import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { ArrowLeft, Send, X } from 'lucide-react';
import api, { errMsg } from '@/api/client';
import { useAuth } from '@/context/AuthContext';
import { useRealtime } from '@/context/RealtimeContext';
import { Button, cx } from '@/components/ui';

// Small building blocks of the video call page: the page frame, a video element, round control
// buttons, the microphone level meter and the side chat.

export function CallShell({ title, subtitle, onBack, children }) {
  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-5 flex items-center gap-3">
        <Button variant="ghost" icon={ArrowLeft} onClick={onBack}>Back</Button>
        <div className="min-w-0"><h1 className="truncate text-xl font-bold">{title}</h1>{subtitle && <p className="truncate text-sm text-slate-500">{subtitle}</p>}</div>
      </div>
      {children}
    </div>
  );
}

export function VideoView({ stream, muted, mirror, className }) {
  const ref = useRef(null);
  useEffect(() => { if (ref.current) ref.current.srcObject = stream || null; }, [stream]);
  return <video ref={ref} autoPlay playsInline muted={muted} className={cx(className, mirror && '-scale-x-100')} />;
}

export function RoundBtn({ on, onClick, icon: Icon, label }) {
  return (
    <button type="button" onClick={onClick} title={label} aria-label={label}
      className={cx('grid size-12 place-items-center rounded-full transition cursor-pointer', on ? 'bg-white/15 text-white hover:bg-white/25' : 'bg-white text-slate-900 hover:bg-slate-200')}>
      <Icon className="size-5" />
    </button>
  );
}

/** Live microphone level, so people can see their mic works before joining. */
export function MicMeter({ stream }) {
  const [level, setLevel] = useState(0);
  useEffect(() => {
    const track = stream?.getAudioTracks()[0];
    if (!track || !window.AudioContext) return undefined;
    const ctx = new AudioContext();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    ctx.createMediaStreamSource(new MediaStream([track])).connect(analyser);
    const data = new Uint8Array(analyser.frequencyBinCount);
    let raf;
    const loop = () => {
      analyser.getByteFrequencyData(data);
      setLevel(Math.min(1, data.reduce((s, v) => s + v, 0) / data.length / 50));
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => { cancelAnimationFrame(raf); ctx.close(); };
  }, [stream]);
  return (
    <span className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
      <span className="block h-full rounded-full bg-emerald-500 transition-[width] duration-100" style={{ width: `${Math.round(level * 100)}%` }} />
    </span>
  );
}

/** The normal doctor–patient chat, shown next to the video. */
export function CallChat({ otherId, otherName, onClose }) {
  const { user } = useAuth();
  const { socket } = useRealtime();
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    api.get(`/messages/${otherId}`).then(({ data }) => setMsgs(data)).catch(() => {});
  }, [otherId]);

  useEffect(() => {
    if (!socket) return undefined;
    const onMsg = (m) => {
      const mine = String(m.from) === String(user._id) && String(m.to) === String(otherId);
      const theirs = String(m.from) === String(otherId) && String(m.to) === String(user._id);
      if (mine || theirs) setMsgs((l) => (l.some((x) => x._id === m._id) ? l : [...l, m]));
    };
    socket.on('chat:message', onMsg);
    return () => socket.off('chat:message', onMsg);
  }, [socket, otherId, user._id]);

  useEffect(() => { endRef.current?.scrollIntoView({ block: 'end' }); }, [msgs]);

  const send = async (e) => {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;
    setText('');
    try { await api.post(`/messages/${otherId}`, { text: body }); } catch (err) { toast.error(errMsg(err)); setText(body); }
  };

  return (<>
    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
      <p className="text-sm font-bold">Chat with {otherName}</p>
      <button onClick={onClose} className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 cursor-pointer" aria-label="Close chat"><X className="size-4" /></button>
    </div>
    <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-4">
      {msgs.slice(-50).map((m) => {
        const mine = String(m.from) === String(user._id);
        return <p key={m._id} className={cx('max-w-[85%] rounded-2xl px-3 py-2 text-sm', mine ? 'ml-auto bg-brand-600 text-white' : 'bg-slate-100')}>{m.text}</p>;
      })}
      <div ref={endRef} />
    </div>
    <form onSubmit={send} className="flex gap-2 border-t border-slate-100 p-3">
      <input className="input flex-1" value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message…" />
      <Button type="submit" icon={Send} aria-label="Send" />
    </form>
  </>);
}
