import words from './data/words.json';

export const FPS = 30;
export const VOICE_LEN = 69.64;
export const TAIL = 1.0;
export const DURATION = Math.ceil((VOICE_LEN + TAIL) * FPS);

type Word = {w: string; s: number; e: number};
const W: Word[] = words as Word[];
const norm = (s: string) =>
	s
		.toLowerCase()
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.replace(/[^a-z0-9-]/g, '');

/** Start time (s) of the n-th occurrence (1-based) of a word, searched after `after` seconds. */
export const at = (word: string, after = 0, n = 1): number => {
	const k = norm(word);
	let c = 0;
	for (const x of W) {
		if (x.s < after) continue;
		if (norm(x.w) === k) {
			c++;
			if (c === n) return x.s;
		}
	}
	throw new Error('word not found: ' + word + ' after ' + after);
};
export const end = (word: string, after = 0): number => {
	const k = norm(word);
	for (const x of W) if (x.s >= after && norm(x.w) === k) return x.e;
	throw new Error('word not found: ' + word);
};

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lin = (t: number, t0: number, t1: number) => clamp((t - t0) / (t1 - t0));
export const smooth = (x: number) => {
	x = clamp(x);
	return x * x * x * (x * (x * 6 - 15) + 10);
};
export const ss = (t: number, t0: number, t1: number) => smooth(lin(t, t0, t1));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** Overshoot pop 0→1 (back-out). */
export const pop = (t: number, t0: number, dur = 0.3) => {
	const x = clamp((t - t0) / dur);
	if (x <= 0) return 0;
	const c1 = 2.2;
	const c3 = c1 + 1;
	return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
/** Damped wobble starting at t0. */
export const wob = (t: number, t0: number, freq = 3, decay = 4) =>
	t < t0 ? 0 : Math.sin((t - t0) * freq * Math.PI * 2) * Math.exp(-(t - t0) * decay);
/** Deterministic hash noise. */
export const hash = (n: number) => {
	const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
	return s - Math.floor(s);
};
