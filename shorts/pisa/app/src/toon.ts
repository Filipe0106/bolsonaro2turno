// Canvas2D cartoon character drawing: 600x1000 design canvas, soles at y = 975.
// Bean heads, stick limbs, plum ink outline, small face library.

export const INK = '#241726';
export const CW = 600;
export const CH = 1000;

export type Hat =
	| 'none'
	| 'beret'
	| 'feather'
	| 'helmet'
	| 'hardhat'
	| 'cap'
	| 'hood'
	| 'sunhat';

export type Spec = {
	skin: string;
	shirt: string;
	pants: string;
	shoes?: string;
	hat?: Hat;
	hatColor?: string;
	hair?: 'short' | 'bald' | 'long' | 'bun' | 'curly' | 'none';
	hairColor?: string;
	beard?: boolean;
	mustache?: boolean;
	cross?: 'pisa' | 'genoa';
	belly?: number; // 0..1
	glasses?: boolean;
	camera?: boolean;
	dress?: boolean;
	cape?: string;
	belt?: string;
	kid?: boolean;
	vest?: string; // hi-vis vest colour
};

export type Expr =
	| 'neutral'
	| 'happy'
	| 'proud'
	| 'shock'
	| 'worried'
	| 'angry'
	| 'laugh'
	| 'sheepish'
	| 'determined'
	| 'smug'
	| 'dazed';

export type Prop =
	| 'none'
	| 'sword'
	| 'hammer'
	| 'bag'
	| 'model'
	| 'scroll'
	| 'spoon'
	| 'spoonfull'
	| 'stick'
	| 'drill'
	| 'phone'
	| 'flag-pisa'
	| 'flag-genoa'
	| 'bucket';

export type Pose = {
	expr: Expr;
	aL: number; // arm angle from straight down, degrees, outward positive
	aR: number;
	eL?: number; // elbow bend, degrees (positive bends forearm upward/inward)
	eR?: number;
	walk?: number; // walk phase radians
	stride?: number; // 0..1
	blink?: boolean;
	prop?: Prop;
	propL?: Prop;
	look?: number; // -1..1 pupils
	dust?: number; // 0..1 grey dust coating
	sweat?: boolean;
	squash?: number; // vertical squash of whole body (1 = none)
};

const rad = (d: number) => (d * Math.PI) / 180;

function stroke(ctx: CanvasRenderingContext2D, w = 11) {
	ctx.lineWidth = w;
	ctx.strokeStyle = INK;
	ctx.lineJoin = 'round';
	ctx.lineCap = 'round';
	ctx.stroke();
}

function limb(
	ctx: CanvasRenderingContext2D,
	pts: [number, number][],
	w = 17
) {
	ctx.beginPath();
	ctx.moveTo(pts[0][0], pts[0][1]);
	for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
	ctx.lineWidth = w;
	ctx.strokeStyle = INK;
	ctx.lineCap = 'round';
	ctx.lineJoin = 'round';
	ctx.stroke();
}

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, c = INK) {
	ctx.beginPath();
	ctx.arc(x, y, r, 0, Math.PI * 2);
	ctx.fillStyle = c;
	ctx.fill();
}

function shade(hex: string, k: number) {
	const n = parseInt(hex.slice(1), 16);
	const r = Math.round(((n >> 16) & 255) * k);
	const g = Math.round(((n >> 8) & 255) * k);
	const b = Math.round((n & 255) * k);
	const c = (v: number) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0');
	return '#' + c(r) + c(g) + c(b);
}

function drawProp(
	ctx: CanvasRenderingContext2D,
	p: Prop,
	hx: number,
	hy: number,
	side: number
) {
	ctx.save();
	ctx.translate(hx, hy);
	switch (p) {
		case 'sword': {
			ctx.rotate(rad(-35 * side));
			ctx.beginPath();
			ctx.moveTo(-9, -10);
			ctx.lineTo(9, -10);
			ctx.lineTo(7, -190);
			ctx.lineTo(0, -215);
			ctx.lineTo(-7, -190);
			ctx.closePath();
			ctx.fillStyle = '#d9dde3';
			ctx.fill();
			stroke(ctx, 8);
			ctx.beginPath();
			ctx.rect(-34, -16, 68, 14);
			ctx.fillStyle = '#b8862e';
			ctx.fill();
			stroke(ctx, 7);
			break;
		}
		case 'hammer': {
			ctx.rotate(rad(-20 * side));
			limb(ctx, [
				[0, 20],
				[0, -120],
			], 14);
			ctx.beginPath();
			ctx.rect(-40, -150, 80, 36);
			ctx.fillStyle = '#8e939b';
			ctx.fill();
			stroke(ctx, 8);
			break;
		}
		case 'stick': {
			ctx.rotate(rad(25 * side));
			limb(ctx, [
				[0, -60],
				[0, 190],
			], 12);
			break;
		}
		case 'bag': {
			ctx.beginPath();
			ctx.moveTo(-10, 0);
			ctx.bezierCurveTo(-80, 10, -85, 120, 0, 125);
			ctx.bezierCurveTo(85, 120, 80, 10, 10, 0);
			ctx.closePath();
			ctx.fillStyle = '#9a6a3a';
			ctx.fill();
			stroke(ctx, 9);
			for (let i = 0; i < 3; i++) {
				dot(ctx, -30 + i * 30, -8 - (i % 2) * 14, 16, INK);
				dot(ctx, -30 + i * 30, -8 - (i % 2) * 14, 11, '#f2c230');
			}
			break;
		}
		case 'model': {
			// a small white tower model held up
			ctx.beginPath();
			ctx.rect(-32, -200, 64, 190);
			ctx.fillStyle = '#f3ecdc';
			ctx.fill();
			stroke(ctx, 8);
			for (let i = 1; i < 6; i++) {
				ctx.beginPath();
				ctx.moveTo(-32, -10 - i * 32);
				ctx.lineTo(32, -10 - i * 32);
				stroke(ctx, 5);
			}
			ctx.beginPath();
			ctx.rect(-22, -228, 44, 28);
			ctx.fillStyle = '#f3ecdc';
			ctx.fill();
			stroke(ctx, 7);
			break;
		}
		case 'scroll': {
			ctx.rotate(rad(-8 * side));
			ctx.beginPath();
			ctx.rect(-10, -150, 150 * side, 160);
			ctx.fillStyle = '#f1e2b8';
			ctx.fill();
			stroke(ctx, 8);
			// tower sketch on the plan (leaning lines, no text)
			ctx.save();
			ctx.translate(75 * side, -20);
			ctx.rotate(rad(10));
			ctx.strokeStyle = '#6b4a3a';
			ctx.lineWidth = 5;
			ctx.strokeRect(-16, -110, 32, 105);
			for (let i = 1; i < 5; i++) {
				ctx.beginPath();
				ctx.moveTo(-16, -5 - i * 21);
				ctx.lineTo(16, -5 - i * 21);
				ctx.stroke();
			}
			ctx.restore();
			break;
		}
		case 'spoon':
		case 'spoonfull': {
			ctx.rotate(rad(30 * side));
			limb(ctx, [
				[0, 30],
				[0, -150],
			], 14);
			ctx.beginPath();
			ctx.ellipse(0, -185, 42, 55, 0, 0, Math.PI * 2);
			ctx.fillStyle = '#c9ced6';
			ctx.fill();
			stroke(ctx, 9);
			if (p === 'spoonfull') {
				ctx.beginPath();
				ctx.ellipse(0, -205, 46, 34, 0, Math.PI, 0);
				ctx.fillStyle = '#7a5434';
				ctx.fill();
				stroke(ctx, 8);
			}
			break;
		}
		case 'drill': {
			ctx.beginPath();
			ctx.rect(-35, -40, 70, 120);
			ctx.fillStyle = '#e2b22a';
			ctx.fill();
			stroke(ctx, 8);
			limb(ctx, [
				[0, 80],
				[0, 200],
			], 12);
			break;
		}
		case 'phone': {
			ctx.beginPath();
			ctx.rect(-30, -70, 60, 100);
			ctx.fillStyle = '#2c3440';
			ctx.fill();
			stroke(ctx, 7);
			break;
		}
		case 'bucket': {
			ctx.beginPath();
			ctx.moveTo(-50, 20);
			ctx.lineTo(50, 20);
			ctx.lineTo(40, 110);
			ctx.lineTo(-40, 110);
			ctx.closePath();
			ctx.fillStyle = '#8b97a4';
			ctx.fill();
			stroke(ctx, 8);
			ctx.beginPath();
			ctx.ellipse(0, 22, 50, 16, 0, Math.PI, 0);
			ctx.fillStyle = '#7a5434';
			ctx.fill();
			stroke(ctx, 7);
			break;
		}
		case 'flag-pisa':
		case 'flag-genoa': {
			limb(ctx, [
				[0, 60],
				[0, -300],
			], 13);
			ctx.beginPath();
			ctx.rect(0, -300, 170 * side, 120);
			ctx.fillStyle = p === 'flag-pisa' ? '#c8262c' : '#f4f1ea';
			ctx.fill();
			stroke(ctx, 8);
			const cx = 85 * side;
			const cy = -240;
			ctx.fillStyle = p === 'flag-pisa' ? '#f4f1ea' : '#c8262c';
			if (p === 'flag-genoa') {
				ctx.fillRect(cx - 12, -300, 24, 120);
				ctx.fillRect(Math.min(0, 170 * side), cy - 12, 170, 24);
			} else {
				// Pisan cross (cross pattée with knobs)
				ctx.fillRect(cx - 9, cy - 46, 18, 92);
				ctx.fillRect(cx - 46, cy - 9, 92, 18);
				for (const [dx, dy] of [
					[0, -46],
					[0, 46],
					[-46, 0],
					[46, 0],
				]) {
					dot(ctx, cx + dx, cy + dy, 10, '#f4f1ea');
				}
			}
			break;
		}
		default:
			break;
	}
	ctx.restore();
}

function head(ctx: CanvasRenderingContext2D, s: Spec, p: Pose) {
	const cx = 300;
	// bean head: pointier crown, narrower chin (h/w ~ .94)
	ctx.beginPath();
	ctx.moveTo(cx, 26);
	ctx.bezierCurveTo(cx + 100, 24, cx + 150, 96, cx + 146, 164);
	ctx.bezierCurveTo(cx + 142, 252, cx + 82, 300, cx, 300);
	ctx.bezierCurveTo(cx - 82, 300, cx - 142, 252, cx - 146, 164);
	ctx.bezierCurveTo(cx - 150, 96, cx - 100, 24, cx, 26);
	ctx.closePath();
	ctx.fillStyle = s.skin;
	ctx.fill();
	if (p.dust) {
		ctx.globalAlpha = p.dust * 0.75;
		ctx.fillStyle = '#9b9a97';
		ctx.fill();
		ctx.globalAlpha = 1;
	}
	stroke(ctx, 12);

	// ears
	for (const sd of [-1, 1]) {
		ctx.beginPath();
		ctx.ellipse(cx + sd * 146, 175, 18, 28, 0, 0, Math.PI * 2);
		ctx.fillStyle = s.skin;
		ctx.fill();
		stroke(ctx, 9);
	}

	// hair
	const hc = s.hairColor ?? '#3b2a20';
	if (s.hair === 'short' || s.hair === 'curly') {
		ctx.beginPath();
		ctx.moveTo(cx - 146, 160);
		ctx.bezierCurveTo(cx - 150, 60, cx - 90, 20, cx, 22);
		ctx.bezierCurveTo(cx + 90, 20, cx + 150, 60, cx + 146, 160);
		ctx.bezierCurveTo(cx + 120, 110, cx + 60, 84, cx - 10, 92);
		ctx.bezierCurveTo(cx - 70, 96, cx - 120, 120, cx - 146, 160);
		ctx.closePath();
		ctx.fillStyle = hc;
		ctx.fill();
		stroke(ctx, 10);
	} else if (s.hair === 'long' || s.hair === 'bun') {
		ctx.beginPath();
		ctx.moveTo(cx - 150, 250);
		ctx.bezierCurveTo(cx - 175, 60, cx - 90, 14, cx, 18);
		ctx.bezierCurveTo(cx + 90, 14, cx + 175, 60, cx + 150, 250);
		ctx.bezierCurveTo(cx + 140, 150, cx + 80, 92, cx, 96);
		ctx.bezierCurveTo(cx - 80, 92, cx - 140, 150, cx - 150, 250);
		ctx.closePath();
		ctx.fillStyle = hc;
		ctx.fill();
		stroke(ctx, 10);
		if (s.hair === 'bun') {
			dot(ctx, cx, 6, 44, INK);
			dot(ctx, cx, 6, 36, hc);
		}
	}

	// face
	const ey = 170;
	const ex = 39;
	const lk = (p.look ?? 0) * 8;
	const e = p.expr;
	const big = e === 'shock';
	const closed = p.blink || e === 'laugh';
	for (const sd of [-1, 1]) {
		const x = cx + sd * ex + lk;
		if (closed) {
			ctx.beginPath();
			if (e === 'laugh') ctx.arc(x, ey + 6, 15, Math.PI * 1.1, Math.PI * 1.9);
			else {
				ctx.moveTo(x - 15, ey);
				ctx.lineTo(x + 15, ey);
			}
			stroke(ctx, 8);
		} else if (e === 'proud' || e === 'smug') {
			ctx.beginPath();
			ctx.arc(x, ey - 2, 14, Math.PI * 0.05, Math.PI * 0.95);
			stroke(ctx, 8);
		} else if (e === 'dazed') {
			ctx.beginPath();
			ctx.moveTo(x - 12, ey - 12);
			ctx.lineTo(x + 12, ey + 12);
			ctx.moveTo(x + 12, ey - 12);
			ctx.lineTo(x - 12, ey + 12);
			stroke(ctx, 7);
		} else {
			if (big) {
				dot(ctx, x, ey, 24, INK);
				dot(ctx, x, ey, 18, '#fbf7ef');
				dot(ctx, x, ey, 10, INK);
			} else dot(ctx, x, ey, 13, INK);
		}
		// brows
		ctx.beginPath();
		const by = ey - (big ? 52 : 38);
		let inner = 0;
		let outer = 0;
		if (e === 'angry' || e === 'determined') {
			inner = 12;
			outer = -8;
		} else if (e === 'worried' || e === 'sheepish') {
			inner = -12;
			outer = 6;
		} else if (e === 'happy' || e === 'laugh' || e === 'proud') {
			inner = -4;
			outer = -4;
		}
		ctx.moveTo(cx + sd * (ex - 20) + lk, by + inner);
		ctx.quadraticCurveTo(
			cx + sd * ex + lk,
			by - 8 + (inner + outer) / 2,
			cx + sd * (ex + 22) + lk,
			by + outer
		);
		stroke(ctx, 7);
	}
	if (s.glasses) {
		for (const sd of [-1, 1]) {
			ctx.beginPath();
			ctx.roundRect(cx + sd * ex - 30 + lk, ey - 20, 60, 40, 12);
			ctx.fillStyle = '#20262e';
			ctx.fill();
			stroke(ctx, 6);
		}
		ctx.beginPath();
		ctx.moveTo(cx - 9, ey - 6);
		ctx.lineTo(cx + 9, ey - 6);
		stroke(ctx, 6);
	}
	// nose
	ctx.beginPath();
	ctx.arc(cx + lk * 0.5, 206, 11, Math.PI * 0.15, Math.PI * 0.95);
	stroke(ctx, 7);

	// mustache / beard
	if (s.beard) {
		ctx.beginPath();
		ctx.moveTo(cx - 118, 225);
		ctx.bezierCurveTo(cx - 100, 300, cx - 50, 318, cx, 318);
		ctx.bezierCurveTo(cx + 50, 318, cx + 100, 300, cx + 118, 225);
		ctx.bezierCurveTo(cx + 60, 250, cx - 60, 250, cx - 118, 225);
		ctx.fillStyle = s.hairColor ?? '#8a8a8a';
		ctx.fill();
		stroke(ctx, 9);
	}

	// mouth
	const my = 244;
	ctx.beginPath();
	switch (e) {
		case 'happy':
		case 'laugh': {
			ctx.moveTo(cx - 40, my - 8);
			ctx.quadraticCurveTo(cx, my + (e === 'laugh' ? 62 : 46), cx + 40, my - 8);
			ctx.closePath();
			ctx.fillStyle = '#5a1f2a';
			ctx.fill();
			stroke(ctx, 8);
			break;
		}
		case 'shock': {
			ctx.ellipse(cx, my + 8, 20, 30, 0, 0, Math.PI * 2);
			ctx.fillStyle = '#5a1f2a';
			ctx.fill();
			stroke(ctx, 8);
			break;
		}
		case 'worried':
		case 'dazed': {
			ctx.moveTo(cx - 30, my + 6);
			ctx.quadraticCurveTo(cx - 15, my - 6, cx, my + 4);
			ctx.quadraticCurveTo(cx + 15, my + 14, cx + 30, my);
			stroke(ctx, 8);
			break;
		}
		case 'angry': {
			ctx.rect(cx - 34, my - 6, 68, 22);
			ctx.fillStyle = '#fbf7ef';
			ctx.fill();
			stroke(ctx, 8);
			ctx.beginPath();
			ctx.moveTo(cx - 34, my + 5);
			ctx.lineTo(cx + 34, my + 5);
			stroke(ctx, 5);
			break;
		}
		case 'sheepish':
		case 'smug': {
			ctx.moveTo(cx - 30, my + 6);
			ctx.quadraticCurveTo(cx + 5, my + 22, cx + 34, my - 10);
			stroke(ctx, 8);
			break;
		}
		case 'determined': {
			ctx.moveTo(cx - 26, my + 4);
			ctx.lineTo(cx + 26, my + 4);
			stroke(ctx, 8);
			break;
		}
		case 'proud': {
			ctx.moveTo(cx - 34, my);
			ctx.quadraticCurveTo(cx, my + 26, cx + 34, my);
			stroke(ctx, 8);
			break;
		}
		default: {
			ctx.moveTo(cx - 24, my + 2);
			ctx.quadraticCurveTo(cx, my + 14, cx + 24, my + 2);
			stroke(ctx, 8);
		}
	}
	if (s.mustache) {
		ctx.beginPath();
		ctx.moveTo(cx, 222);
		ctx.bezierCurveTo(cx - 30, 210, cx - 70, 226, cx - 74, 244);
		ctx.bezierCurveTo(cx - 40, 236, cx - 15, 240, cx, 232);
		ctx.bezierCurveTo(cx + 15, 240, cx + 40, 236, cx + 74, 244);
		ctx.bezierCurveTo(cx + 70, 226, cx + 30, 210, cx, 222);
		ctx.fillStyle = s.hairColor ?? '#3b2a20';
		ctx.fill();
		stroke(ctx, 7);
	}
	if (p.sweat || e === 'sheepish') {
		ctx.beginPath();
		ctx.moveTo(cx + 120, 70);
		ctx.quadraticCurveTo(cx + 140, 110, cx + 120, 118);
		ctx.quadraticCurveTo(cx + 100, 110, cx + 120, 70);
		ctx.fillStyle = '#8fd3ff';
		ctx.fill();
		stroke(ctx, 6);
	}

	// hats
	const hcol = s.hatColor ?? '#7b2a3a';
	switch (s.hat) {
		case 'beret':
		case 'feather': {
			ctx.beginPath();
			ctx.ellipse(cx + 10, 58, 160, 58, rad(-6), 0, Math.PI * 2);
			ctx.fillStyle = hcol;
			ctx.fill();
			stroke(ctx, 10);
			if (s.hat === 'feather') {
				ctx.beginPath();
				ctx.moveTo(cx + 110, 40);
				ctx.bezierCurveTo(cx + 190, -40, cx + 230, -20, cx + 250, -60);
				ctx.bezierCurveTo(cx + 220, 20, cx + 170, 40, cx + 110, 40);
				ctx.fillStyle = '#f2efe6';
				ctx.fill();
				stroke(ctx, 8);
			}
			break;
		}
		case 'helmet': {
			ctx.beginPath();
			ctx.moveTo(cx - 190, 110);
			ctx.lineTo(cx + 190, 110);
			ctx.lineTo(cx + 120, 90);
			ctx.bezierCurveTo(cx + 120, -10, cx - 120, -10, cx - 120, 90);
			ctx.closePath();
			ctx.fillStyle = '#a7adb5';
			ctx.fill();
			stroke(ctx, 10);
			break;
		}
		case 'hardhat': {
			ctx.beginPath();
			ctx.moveTo(cx - 175, 112);
			ctx.lineTo(cx + 175, 112);
			ctx.lineTo(cx + 140, 96);
			ctx.bezierCurveTo(cx + 140, -6, cx - 140, -6, cx - 140, 96);
			ctx.closePath();
			ctx.fillStyle = hcol;
			ctx.fill();
			stroke(ctx, 10);
			ctx.beginPath();
			ctx.moveTo(cx, 6);
			ctx.lineTo(cx, 96);
			stroke(ctx, 7);
			break;
		}
		case 'cap': {
			ctx.beginPath();
			ctx.moveTo(cx - 140, 100);
			ctx.bezierCurveTo(cx - 140, 0, cx + 140, 0, cx + 140, 100);
			ctx.closePath();
			ctx.fillStyle = hcol;
			ctx.fill();
			stroke(ctx, 10);
			ctx.beginPath();
			ctx.ellipse(cx + 120, 100, 110, 22, 0, 0, Math.PI * 2);
			ctx.fill();
			stroke(ctx, 9);
			break;
		}
		case 'sunhat': {
			ctx.beginPath();
			ctx.ellipse(cx, 92, 230, 40, 0, 0, Math.PI * 2);
			ctx.fillStyle = hcol;
			ctx.fill();
			stroke(ctx, 10);
			ctx.beginPath();
			ctx.moveTo(cx - 110, 92);
			ctx.bezierCurveTo(cx - 110, 0, cx + 110, 0, cx + 110, 92);
			ctx.fill();
			stroke(ctx, 10);
			break;
		}
		case 'hood': {
			ctx.beginPath();
			ctx.moveTo(cx - 160, 230);
			ctx.bezierCurveTo(cx - 190, 20, cx - 60, 0, cx, 0);
			ctx.bezierCurveTo(cx + 60, 0, cx + 190, 20, cx + 160, 230);
			ctx.bezierCurveTo(cx + 150, 120, cx + 90, 70, cx, 72);
			ctx.bezierCurveTo(cx - 90, 70, cx - 150, 120, cx - 160, 230);
			ctx.closePath();
			ctx.fillStyle = hcol;
			ctx.fill();
			stroke(ctx, 10);
			break;
		}
		default:
			break;
	}
}

export function drawCharacter(ctx: CanvasRenderingContext2D, s: Spec, p: Pose) {
	ctx.clearRect(0, 0, CW, CH);
	ctx.save();
	const sq = p.squash ?? 1;
	if (sq !== 1) {
		ctx.translate(300, 975);
		ctx.scale(1 + (1 - sq) * 0.6, sq);
		ctx.translate(-300, -975);
	}
	const cx = 300;
	const hipY = 610;
	const shY = 322;
	const ph = p.walk ?? 0;
	const st = p.stride ?? 0;

	// legs (stick) with shoes
	for (const sd of [-1, 1]) {
		const sw = Math.sin(ph + (sd > 0 ? Math.PI : 0)) * st;
		const hx = cx + sd * 42;
		const lift = Math.max(0, -Math.cos(ph + (sd > 0 ? Math.PI : 0))) * st * 40;
		const fx = hx + sw * 70 + sd * 12;
		const fy = 952 - lift;
		const kx = (hx + fx) / 2 + sd * 6 + sw * 20;
		const ky = (hipY + fy) / 2 - lift * 0.3;
		limb(ctx, [
			[hx, hipY],
			[kx, ky],
			[fx, fy],
		]);
		ctx.beginPath();
		ctx.ellipse(fx + sd * 14, fy + 12, 34, 20, 0, 0, Math.PI * 2);
		ctx.fillStyle = s.shoes ?? '#3a2a24';
		ctx.fill();
		stroke(ctx, 7);
	}

	// cape behind torso
	if (s.cape) {
		ctx.beginPath();
		ctx.moveTo(cx - 105, shY);
		ctx.lineTo(cx + 105, shY);
		ctx.lineTo(cx + 150, 720);
		ctx.lineTo(cx - 150, 720);
		ctx.closePath();
		ctx.fillStyle = s.cape;
		ctx.fill();
		stroke(ctx, 10);
	}

	// torso
	const bw = 102 + (s.belly ?? 0) * 40;
	const hemY = s.dress ? 760 : hipY + 40;
	ctx.beginPath();
	ctx.moveTo(cx - 96, shY - 12);
	ctx.quadraticCurveTo(cx, shY - 34, cx + 96, shY - 12);
	ctx.quadraticCurveTo(cx + bw + 14, (shY + hemY) / 2, cx + bw - (s.dress ? -30 : 4), hemY);
	ctx.quadraticCurveTo(cx, hemY + 14, cx - bw + (s.dress ? -30 : 4), hemY);
	ctx.quadraticCurveTo(cx - bw - 14, (shY + hemY) / 2, cx - 96, shY - 12);
	ctx.closePath();
	ctx.fillStyle = s.shirt;
	ctx.fill();
	if (!s.dress) {
		// trousers band at hips
		ctx.save();
		ctx.clip();
		ctx.fillStyle = s.pants;
		ctx.fillRect(0, hipY - 44, CW, 200);
		ctx.restore();
	}
	if (s.vest) {
		ctx.save();
		ctx.clip();
		ctx.fillStyle = s.vest;
		ctx.fillRect(cx - 150, shY - 40, 300, hipY - shY - 4);
		ctx.fillStyle = '#e8eef2';
		ctx.fillRect(cx - 150, shY + 150, 300, 18);
		ctx.restore();
	}
	if (s.cross) {
		ctx.save();
		ctx.clip();
		ctx.fillStyle = s.cross === 'pisa' ? '#f4f1ea' : '#c8262c';
		ctx.fillRect(cx - 14, shY + 20, 28, 220);
		ctx.fillRect(cx - 80, shY + 90, 160, 28);
		ctx.restore();
	}
	if (s.belt) {
		ctx.save();
		ctx.clip();
		ctx.fillStyle = s.belt;
		ctx.fillRect(0, hipY - 62, CW, 20);
		ctx.restore();
	}
	if (p.dust) {
		ctx.save();
		ctx.clip();
		ctx.globalAlpha = p.dust * 0.75;
		ctx.fillStyle = '#9b9a97';
		ctx.fillRect(0, 0, CW, CH);
		ctx.restore();
	}
	stroke(ctx, 11);
	if (s.camera) {
		ctx.beginPath();
		ctx.moveTo(cx - 60, shY - 10);
		ctx.lineTo(cx, shY + 120);
		ctx.lineTo(cx + 60, shY - 10);
		stroke(ctx, 5);
		ctx.beginPath();
		ctx.roundRect(cx - 42, shY + 110, 84, 58, 10);
		ctx.fillStyle = '#2c3440';
		ctx.fill();
		stroke(ctx, 7);
		dot(ctx, cx, shY + 140, 16, '#5a6b7c');
	}

	// arms
	const hands: [number, number, number][] = [];
	for (const sd of [-1, 1]) {
		const a = rad(sd < 0 ? p.aL : p.aR);
		const e = rad((sd < 0 ? p.eL : p.eR) ?? 0);
		const sx = cx + sd * 100;
		const ux = Math.sin(a) * sd;
		const uy = Math.cos(a);
		const elx = sx + ux * 150;
		const ely = shY + uy * 150;
		const a2 = a + e;
		const hx = elx + Math.sin(a2) * sd * 140;
		const hy = ely + Math.cos(a2) * 140;
		limb(ctx, [
			[sx, shY + 4],
			[elx, ely],
			[hx, hy],
		]);
		hands.push([hx, hy, sd]);
	}
	for (const [hx, hy, sd] of hands) {
		const pr = sd > 0 ? p.prop : p.propL;
		if (pr && pr !== 'none') drawProp(ctx, pr, hx, hy, sd);
		dot(ctx, hx, hy, 17);
	}

	head(ctx, s, p);
	ctx.restore();
}

// ---------- effect cards ----------
export type FxKind =
	| 'puff'
	| 'star'
	| 'coin'
	| 'flan'
	| 'banana'
	| 'cloud'
	| 'drop'
	| 'cement'
	| 'speed'
	| 'heart'
	| 'nest'
	| 'vine'
	| 'umbrella'
	| 'cone'
	| 'soilpile';

export function drawFx(ctx: CanvasRenderingContext2D, k: FxKind, w: number, h: number, t = 0) {
	ctx.clearRect(0, 0, w, h);
	const cx = w / 2;
	const cy = h / 2;
	switch (k) {
		case 'puff':
		case 'cloud': {
			const col = k === 'cloud' ? '#ffffff' : '#ece4d4';
			const blobs = [
				[-0.28, 0.08, 0.2],
				[-0.08, -0.08, 0.26],
				[0.18, 0.0, 0.22],
				[0.32, 0.12, 0.15],
				[-0.38, 0.18, 0.12],
				[0.02, 0.16, 0.22],
			];
			ctx.lineWidth = Math.max(6, w * 0.022);
			ctx.strokeStyle = k === 'cloud' ? '#3a3f55' : INK;
			for (const pass of [0, 1]) {
				for (const [x, y, r] of blobs) {
					ctx.beginPath();
					ctx.arc(cx + x * w, cy + y * h, r * w, 0, Math.PI * 2);
					if (pass === 0) ctx.stroke();
					else {
						ctx.fillStyle = col;
						ctx.fill();
					}
				}
			}
			if (k === 'cloud') {
				ctx.fillStyle = 'rgba(170,190,225,0.55)';
				ctx.fillRect(0, cy + 0.2 * h, w, h);
				ctx.globalCompositeOperation = 'destination-in';
				ctx.fillStyle = '#000';
				ctx.globalCompositeOperation = 'source-over';
			}
			break;
		}
		case 'star': {
			ctx.beginPath();
			const n = 9;
			for (let i = 0; i < n * 2; i++) {
				const r = (i % 2 ? 0.22 : 0.48) * Math.min(w, h);
				const a = (i / (n * 2)) * Math.PI * 2 + t;
				ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
			}
			ctx.closePath();
			ctx.fillStyle = '#ffd23a';
			ctx.fill();
			ctx.lineWidth = w * 0.03;
			ctx.strokeStyle = INK;
			ctx.stroke();
			ctx.beginPath();
			for (let i = 0; i < n * 2; i++) {
				const r = (i % 2 ? 0.1 : 0.26) * Math.min(w, h);
				const a = (i / (n * 2)) * Math.PI * 2 + t + 0.2;
				ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
			}
			ctx.closePath();
			ctx.fillStyle = '#fff6d0';
			ctx.fill();
			break;
		}
		case 'coin': {
			ctx.beginPath();
			ctx.ellipse(cx, cy, w * 0.42, h * 0.42, 0, 0, Math.PI * 2);
			ctx.fillStyle = '#f2c230';
			ctx.fill();
			ctx.lineWidth = w * 0.08;
			ctx.strokeStyle = INK;
			ctx.stroke();
			ctx.beginPath();
			ctx.ellipse(cx, cy, w * 0.24, h * 0.24, 0, 0, Math.PI * 2);
			ctx.lineWidth = w * 0.05;
			ctx.strokeStyle = '#c4901a';
			ctx.stroke();
			break;
		}
		case 'flan': {
			// plate + caramel pudding with a jiggle t (-1..1)
			ctx.lineWidth = w * 0.025;
			ctx.strokeStyle = INK;
			ctx.beginPath();
			ctx.ellipse(cx, h * 0.84, w * 0.46, h * 0.09, 0, 0, Math.PI * 2);
			ctx.fillStyle = '#f4f6f8';
			ctx.fill();
			ctx.stroke();
			const sk = t * w * 0.06;
			ctx.beginPath();
			ctx.moveTo(cx - w * 0.36, h * 0.82);
			ctx.bezierCurveTo(cx - w * 0.34 + sk, h * 0.5, cx - w * 0.28 + sk * 1.6, h * 0.32, cx - w * 0.22 + sk * 2, h * 0.3);
			ctx.lineTo(cx + w * 0.22 + sk * 2, h * 0.3);
			ctx.bezierCurveTo(cx + w * 0.28 + sk * 1.6, h * 0.32, cx + w * 0.34 + sk, h * 0.5, cx + w * 0.36, h * 0.82);
			ctx.closePath();
			ctx.fillStyle = '#f6cf6a';
			ctx.fill();
			ctx.stroke();
			ctx.beginPath();
			ctx.ellipse(cx + sk * 2, h * 0.3, w * 0.22, h * 0.06, 0, 0, Math.PI * 2);
			ctx.fillStyle = '#9a4f1c';
			ctx.fill();
			ctx.stroke();
			ctx.beginPath();
			ctx.moveTo(cx - w * 0.2 + sk * 2, h * 0.32);
			ctx.quadraticCurveTo(cx - w * 0.18 + sk * 1.8, h * 0.44, cx - w * 0.15 + sk * 1.7, h * 0.33);
			ctx.fillStyle = '#9a4f1c';
			ctx.fill();
			break;
		}
		case 'banana': {
			ctx.lineWidth = w * 0.03;
			ctx.strokeStyle = INK;
			ctx.beginPath();
			ctx.moveTo(w * 0.42, h * 0.06);
			ctx.bezierCurveTo(w * 0.62, h * 0.3, w * 0.66, h * 0.7, w * 0.4, h * 0.94);
			ctx.bezierCurveTo(w * 0.44, h * 0.7, w * 0.44, h * 0.32, w * 0.36, h * 0.08);
			ctx.closePath();
			ctx.fillStyle = '#ffd84a';
			ctx.fill();
			ctx.stroke();
			ctx.beginPath();
			ctx.moveTo(w * 0.36, h * 0.08);
			ctx.lineTo(w * 0.42, h * 0.02);
			ctx.lineWidth = w * 0.06;
			ctx.strokeStyle = '#5a4a2a';
			ctx.stroke();
			break;
		}
		case 'drop': {
			ctx.beginPath();
			ctx.moveTo(cx, h * 0.08);
			ctx.quadraticCurveTo(w * 0.92, h * 0.7, cx, h * 0.92);
			ctx.quadraticCurveTo(w * 0.08, h * 0.7, cx, h * 0.08);
			ctx.fillStyle = '#7cc8f2';
			ctx.fill();
			ctx.lineWidth = w * 0.07;
			ctx.strokeStyle = INK;
			ctx.stroke();
			break;
		}
		case 'cement': {
			ctx.beginPath();
			ctx.moveTo(w * 0.05, h * 0.9);
			ctx.bezierCurveTo(w * 0.1, h * 0.4, w * 0.3, h * 0.5, w * 0.4, h * 0.3);
			ctx.bezierCurveTo(w * 0.5, h * 0.1, w * 0.7, h * 0.35, w * 0.75, h * 0.5);
			ctx.bezierCurveTo(w * 0.85, h * 0.6, w * 0.95, h * 0.7, w * 0.95, h * 0.9);
			ctx.closePath();
			ctx.fillStyle = '#9aa0a6';
			ctx.fill();
			ctx.lineWidth = w * 0.025;
			ctx.strokeStyle = INK;
			ctx.stroke();
			break;
		}
		case 'speed': {
			ctx.strokeStyle = 'rgba(255,255,255,0.9)';
			ctx.lineWidth = w * 0.02;
			for (let i = 0; i < 7; i++) {
				const y = h * (0.15 + i * 0.12);
				ctx.beginPath();
				ctx.moveTo(w * 0.1 + (i % 3) * w * 0.1, y);
				ctx.lineTo(w * 0.9 - (i % 2) * w * 0.15, y);
				ctx.stroke();
			}
			break;
		}
		case 'heart': {
			ctx.beginPath();
			ctx.moveTo(cx, h * 0.85);
			ctx.bezierCurveTo(w * -0.1, h * 0.4, w * 0.25, h * 0.0, cx, h * 0.3);
			ctx.bezierCurveTo(w * 0.75, h * 0.0, w * 1.1, h * 0.4, cx, h * 0.85);
			ctx.fillStyle = '#ff5d6c';
			ctx.fill();
			ctx.lineWidth = w * 0.06;
			ctx.strokeStyle = INK;
			ctx.stroke();
			break;
		}
		case 'nest': {
			ctx.beginPath();
			ctx.ellipse(cx, h * 0.7, w * 0.42, h * 0.22, 0, 0, Math.PI * 2);
			ctx.fillStyle = '#8a5f34';
			ctx.fill();
			ctx.lineWidth = w * 0.03;
			ctx.strokeStyle = INK;
			ctx.stroke();
			// bird
			ctx.beginPath();
			ctx.arc(cx + w * 0.05, h * 0.42, w * 0.2, 0, Math.PI * 2);
			ctx.fillStyle = '#4a7fd0';
			ctx.fill();
			ctx.stroke();
			ctx.beginPath();
			ctx.moveTo(cx + w * 0.24, h * 0.4);
			ctx.lineTo(cx + w * 0.38, h * 0.44);
			ctx.lineTo(cx + w * 0.24, h * 0.48);
			ctx.fillStyle = '#f2a530';
			ctx.fill();
			ctx.stroke();
			ctx.beginPath();
			ctx.arc(cx + w * 0.1, h * 0.38, w * 0.03, 0, Math.PI * 2);
			ctx.fillStyle = INK;
			ctx.fill();
			break;
		}
		case 'vine': {
			ctx.strokeStyle = '#2e6b2a';
			ctx.lineWidth = w * 0.05;
			ctx.beginPath();
			ctx.moveTo(cx, h);
			for (let i = 0; i < 8; i++) ctx.quadraticCurveTo(cx + (i % 2 ? 1 : -1) * w * 0.3, h * (0.9 - i * 0.11), cx, h * (0.86 - i * 0.11));
			ctx.stroke();
			for (let i = 0; i < 9; i++) {
				ctx.beginPath();
				ctx.ellipse(cx + (i % 2 ? 1 : -1) * w * 0.18, h * (0.92 - i * 0.1), w * 0.16, h * 0.035, (i % 2 ? 0.5 : -0.5), 0, Math.PI * 2);
				ctx.fillStyle = '#4f9a3a';
				ctx.fill();
				ctx.lineWidth = w * 0.02;
				ctx.strokeStyle = INK;
				ctx.stroke();
			}
			break;
		}
		case 'umbrella': {
			ctx.lineWidth = w * 0.025;
			ctx.strokeStyle = INK;
			ctx.beginPath();
			ctx.moveTo(cx, h * 0.25);
			ctx.lineTo(cx, h * 0.98);
			ctx.lineWidth = w * 0.03;
			ctx.stroke();
			for (let i = 0; i < 6; i++) {
				ctx.beginPath();
				ctx.moveTo(cx, h * 0.08);
				const a0 = Math.PI + (i / 6) * Math.PI;
				const a1 = Math.PI + ((i + 1) / 6) * Math.PI;
				ctx.lineTo(cx + Math.cos(a0) * w * 0.48, h * 0.3 + Math.sin(a0) * 0);
				ctx.lineTo(cx + Math.cos(a1) * w * 0.48, h * 0.3 + Math.sin(a1) * 0);
				ctx.closePath();
				ctx.fillStyle = i % 2 ? '#f4f1ea' : '#e04b3c';
				ctx.fill();
				ctx.lineWidth = w * 0.02;
				ctx.stroke();
			}
			break;
		}
		case 'cone': {
			ctx.beginPath();
			ctx.moveTo(cx, h * 0.05);
			ctx.lineTo(w * 0.78, h * 0.85);
			ctx.lineTo(w * 0.22, h * 0.85);
			ctx.closePath();
			ctx.fillStyle = '#ff7a1a';
			ctx.fill();
			ctx.lineWidth = w * 0.05;
			ctx.strokeStyle = INK;
			ctx.stroke();
			ctx.fillStyle = '#f4f1ea';
			ctx.fillRect(w * 0.36, h * 0.4, w * 0.28, h * 0.12);
			ctx.fillRect(w * 0.12, h * 0.85, w * 0.76, h * 0.1);
			ctx.strokeRect(w * 0.12, h * 0.85, w * 0.76, h * 0.1);
			break;
		}
		case 'soilpile': {
			ctx.beginPath();
			ctx.moveTo(w * 0.04, h * 0.95);
			ctx.quadraticCurveTo(w * 0.2, h * 0.2, cx, h * 0.15);
			ctx.quadraticCurveTo(w * 0.8, h * 0.2, w * 0.96, h * 0.95);
			ctx.closePath();
			ctx.fillStyle = '#7a5434';
			ctx.fill();
			ctx.lineWidth = w * 0.03;
			ctx.strokeStyle = INK;
			ctx.stroke();
			break;
		}
	}
}

export { shade };
