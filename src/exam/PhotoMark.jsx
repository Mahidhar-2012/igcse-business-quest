import { useRef, useState } from 'react';
import { Camera, ImagePlus, Trash2, AlertTriangle, Loader2, Send, ShieldCheck } from 'lucide-react';
import { MAX_PHOTOS, UPLOAD_LONG_SIDE, toGrey, photoProblems, uploadSize } from './photoQuality.js';
import { markAnswer } from './markClient.js';

const ANALYSE_SIDE = 320; // px: small copy used for the brightness and blur checks
const MAX_BYTES = 1_400_000;

/** Reads a photo, checks it, and makes the JPEG that is sent (at most 1600 px on the long side). */
async function preparePhoto(file) {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const size = { width: bmp.width, height: bmp.height };
  const small = uploadSize(size, ANALYSE_SIDE);
  const a = document.createElement('canvas');
  a.width = small.width;
  a.height = small.height;
  a.getContext('2d').drawImage(bmp, 0, 0, small.width, small.height);
  const px = a.getContext('2d').getImageData(0, 0, small.width, small.height).data;
  const problems = photoProblems({ grey: toGrey(px, small.width, small.height), width: small.width, height: small.height, size });

  const up = uploadSize(size, UPLOAD_LONG_SIDE);
  const c = document.createElement('canvas');
  c.width = up.width;
  c.height = up.height;
  c.getContext('2d').drawImage(bmp, 0, 0, up.width, up.height);
  bmp.close?.();
  let quality = 0.85;
  let url = c.toDataURL('image/jpeg', quality);
  while (url.length * 0.75 > MAX_BYTES && quality > 0.5) {
    quality -= 0.1;
    url = c.toDataURL('image/jpeg', quality);
  }
  return { url, data: url.slice(url.indexOf(',') + 1), problems };
}

/**
 * Photo marking: up to 3 photos of the written answer (plus anything typed), checked on the phone, then sent to the
 * marking server. onMarked(serverReply) gets { id, status, result } back.
 */
export default function PhotoMark({ question, answers = {}, work = null, onCancel, onMarked }) {
  const [photos, setPhotos] = useState([]);
  const [busy, setBusy] = useState(false);
  const [reading, setReading] = useState(false);
  const [err, setErr] = useState('');
  const camRef = useRef(null);
  const fileRef = useRef(null);
  const typedCount = Object.values(answers).filter((v) => v?.trim()).length;

  const add = async (files) => {
    setErr('');
    const room = MAX_PHOTOS - photos.length;
    const list = [...files].slice(0, room);
    if (files.length > room) setErr(`Up to ${MAX_PHOTOS} photos.`);
    setReading(true);
    try {
      const done = [];
      for (const f of list) {
        if (!f.type.startsWith('image/')) { setErr('That file is not a photo.'); continue; }
        done.push(await preparePhoto(f));
      }
      setPhotos((p) => [...p, ...done].slice(0, MAX_PHOTOS));
    } catch {
      setErr('Could not open that photo. Try taking it again.');
    } finally {
      setReading(false);
    }
  };

  const send = async () => {
    setBusy(true);
    setErr('');
    try {
      const reply = await markAnswer({ questionId: question.id, photos: photos.map((p) => p.data), typed: answers, work });
      onMarked(reply);
    } catch (e) {
      setErr(e.message);
      setBusy(false);
    }
  };

  const anyProblem = photos.some((p) => p.problems.length);
  const ready = photos.length > 0 || typedCount > 0;

  if (busy) {
    return (
      <div className="card p-8 text-center" role="status" aria-live="polite">
        <Loader2 className="mx-auto mb-3 h-10 w-10 animate-spin text-violet-600" aria-hidden />
        <p className="text-lg font-extrabold">Marking your answer…</p>
        <p className="mt-1 text-sm font-semibold text-slate-500">Reading your working and checking it against the mark scheme. This usually takes under a minute.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold">Mark from a photo</h1>
        <p className="text-sm font-semibold text-slate-600">{question.title} · photograph your whole written answer, every part, flat and in good light.</p>
      </div>

      <ul className="grid grid-cols-3 gap-2">
        {photos.map((p, i) => (
          <li key={i} className="relative">
            <img src={p.url} alt={`Photo ${i + 1} of your answer`} className={`aspect-[3/4] w-full rounded-xl border-2 object-cover ${p.problems.length ? 'border-amber-400' : 'border-emerald-300'}`} />
            <button type="button" onClick={() => setPhotos((ps) => ps.filter((_, j) => j !== i))} aria-label={`Remove photo ${i + 1}`} className="absolute right-1 top-1 rounded-lg bg-white/90 p-1 text-rose-600 shadow"><Trash2 className="h-4 w-4" /></button>
          </li>
        ))}
        {photos.length < MAX_PHOTOS && (
          <li>
            <button type="button" onClick={() => camRef.current?.click()} disabled={reading} className="grid aspect-[3/4] w-full place-items-center rounded-xl border-2 border-dashed border-violet-300 text-violet-700 hover:bg-violet-50">
              <span className="flex flex-col items-center gap-1 text-sm font-extrabold">{reading ? <Loader2 className="h-7 w-7 animate-spin" aria-hidden /> : <Camera className="h-7 w-7" aria-hidden />}{photos.length ? 'Add a page' : 'Take a photo'}</span>
            </button>
          </li>
        )}
      </ul>
      <input ref={camRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => { add(e.target.files); e.target.value = ''; }} />
      <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => { add(e.target.files); e.target.value = ''; }} />
      {photos.length < MAX_PHOTOS && (
        <button type="button" onClick={() => fileRef.current?.click()} className="flex items-center gap-1 text-sm font-extrabold text-violet-700 hover:underline"><ImagePlus className="h-4 w-4" aria-hidden /> Choose from gallery</button>
      )}

      {photos.map((p, i) => p.problems.length > 0 && (
        <div key={i} className="flex gap-2 rounded-xl border-2 border-amber-200 bg-amber-50 p-3 text-sm font-semibold text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <div><b>Photo {i + 1}:</b> {p.problems.join(' ')} Retake it for a fair mark.</div>
        </div>
      ))}
      {typedCount > 0 && <p className="text-sm font-semibold text-slate-600">Your typed answers ({typedCount} part{typedCount > 1 ? 's' : ''}) are sent too.</p>}
      {err && <p className="rounded-xl bg-rose-50 p-3 text-sm font-bold text-rose-700" role="alert">{err}</p>}

      <p className="flex items-start gap-2 text-xs font-semibold text-slate-500">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        {work ? 'This is set work: your teacher checks the marks before they count. ' : ''}Photos are kept for your teacher to see and deleted automatically after about four months. The AI can misread handwriting; if it does, you can tell us.
      </p>

      <div className="flex flex-wrap justify-end gap-3">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Back</button>
        <button type="button" className="btn btn-green" disabled={!ready || reading} onClick={send}>
          <Send className="h-5 w-5" aria-hidden /> {anyProblem ? 'Send anyway' : 'Send for marking'}
        </button>
      </div>
    </div>
  );
}
