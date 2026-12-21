// End-to-end check of editing actions with real input: resize handles, duplicate, nudge, lock.
import { connect, MOD } from '../cdpClient.mjs';

const cdp = await connect();
const results = [];
const check = (name, ok, detail) => results.push({ name, ok: !!ok, ...(ok ? {} : { detail }) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const inView = (body) =>
	cdp.evaluate(`const view = app.workspace.getLeavesOfType('patchwork-board').map((l) => l.view).find((v) => v.file?.path.startsWith('_e2e/')); const s = view.surface; ${body}`);
const rectOf = (sel) => inView(`const r = view.contentEl.querySelector(${JSON.stringify(sel)}).getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height };`);
const center = (r) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });

try {
	await cdp.evaluate(`
		const v = app.vault;
		if (v.getAbstractFileByPath('_e2e')) await v.delete(v.getAbstractFileByPath('_e2e'), true);
		await v.createFolder('_e2e');
		await app.plugins.plugins['patchwork-boards'].createBoard(v.getAbstractFileByPath('_e2e'));
		await new Promise((r) => setTimeout(r, 400));`);
	await inView(`view.store.update((f) => ({ ...f, pages: [{ ...f.pages[0], modules: [{ id: 'txt', type: 'text', markdown: 'hello', x: 20, y: 20, w: 50, h: 30 }] }] }));
		s.zoomToFit(); await new Promise((r) => setTimeout(r, 300));`);
	const zoom = await inView('return s.camera.zoom;');
	const pxPerMm = (96 / 25.4) * zoom;

	// Select the module, then drag its south-east handle by +20 mm, +10 mm (snaps to 5 mm grid).
	const mod = await rectOf('.pw-module[data-module-id="txt"]');
	await cdp.mouse('mousePressed', mod.x + 5, mod.y + 5);
	await cdp.mouse('mouseReleased', mod.x + 5, mod.y + 5);
	await sleep(100);
	const se = await rectOf('.pw-handle-se');
	await cdp.drag(center(se), { x: center(se).x + 20 * pxPerMm, y: center(se).y + 10 * pxPerMm });
	await sleep(100);
	let m = await inView("return view.store.file.pages[0].modules.find((x) => x.id === 'txt');");
	check('SE handle resizes the module, snapped', m.w === 70 && m.h === 40 && m.x === 20 && m.y === 20, m);
	await cdp.key('z', 'KeyZ', MOD.ctrl);
	await sleep(50);
	m = await inView("return view.store.file.pages[0].modules.find((x) => x.id === 'txt');");
	check('one undo reverts the resize', m.w === 50 && m.h === 30, m);

	// Dragging the bottom edge near where the text ends stops it there, not on the grid.
	await inView(`view.store.update((f) => ({ ...f, pages: [{ ...f.pages[0], modules: [...f.pages[0].modules, { id: 'long', type: 'text', markdown: 'One line of text.\\n\\nAnother line.\\n\\nA third one.', x: 100, y: 20, w: 50, h: 60 }] }] }));
		await new Promise((r) => setTimeout(r, 400)); s.select({ pageId: view.store.file.pages[0].id, moduleId: 'long' }); await new Promise((r) => setTimeout(r, 100));`);
	const fitH = await inView("return s.modules.textEnds('long')?.fit;");
	const south = center(await rectOf('.pw-handle-s'));
	await cdp.drag(south, { x: south.x, y: south.y - (60 - fitH - 0.8) * pxPerMm });
	await sleep(100);
	m = await inView("return view.store.file.pages[0].modules.find((x) => x.id === 'long');");
	check('the bottom edge snaps to the end of the text', typeof fitH === 'number' && Math.abs(m.h - fitH) < 0.01 && fitH % 5 !== 0 && m.y === 20, [m, fitH]);
	await cdp.key('z', 'KeyZ', MOD.ctrl);

	// Text cut off below (a section whose next heading falls under the box): the edge stops right under
	// the last list item, not on the grid and not after the heading's top margin.
	await inView(`view.store.update((f) => ({ ...f, pages: [{ ...f.pages[0], modules: f.pages[0].modules.map((x) => (x.id === 'long' ? { ...x, h: 40, markdown: 'Intro line.\\n- First item of the list.\\n- Second item, the last one shown.\\n\\n## Next section\\nMore text that the box cuts off.\\n\\nAnd more.' } : x)) }] }));
		await new Promise((r) => setTimeout(r, 400)); s.select({ pageId: view.store.file.pages[0].id, moduleId: 'long' }); await new Promise((r) => setTimeout(r, 100));`);
	const listEnd = await inView(`const el = view.contentEl.querySelector('.pw-module[data-module-id="long"]'); const body = el.querySelector('.pw-module-body'); const b = body.getBoundingClientRect();
		const box = el.getBoundingClientRect(); const pxPerMm = box.height / 40;
		return (el.querySelector('ul').getBoundingClientRect().bottom - b.top + box.height - b.height) / pxPerMm;`);
	const south2 = center(await rectOf('.pw-handle-s'));
	await cdp.drag(south2, { x: south2.x, y: south2.y - (40 - listEnd - 0.8) * pxPerMm });
	await sleep(100);
	m = await inView("return view.store.file.pages[0].modules.find((x) => x.id === 'long');");
	check('with text cut off below, the bottom edge snaps under the last item that shows', Math.abs(m.h - listEnd) < 0.05 && m.h < 40, [m.h, listEnd]);

	// The start of a chain of linked frames: its bottom edge snaps under its last line too, and that
	// line stays in it (the rest of the text keeps flowing into the next frame).
	const lines = Array.from({ length: 14 }, (_, i) => `LN-${String(i + 1).padStart(2, '0')} a line`).join('\\n');
	await inView(`view.store.update((f) => ({ ...f, pages: [{ ...f.pages[0], modules: [...f.pages[0].modules.filter((x) => x.id !== 'long'),
			{ id: 'chain', type: 'text', markdown: '## Heading\\n${lines}', x: 100, y: 20, w: 50, h: 50 }, { id: 'cf', type: 'frame', from: 'chain', x: 100, y: 80, w: 50, h: 80 }] }] }));
		await new Promise((r) => setTimeout(r, 900)); s.select({ pageId: view.store.file.pages[0].id, moduleId: 'chain' }); await new Promise((r) => setTimeout(r, 100));`);
	const shown = (id) => inView(`return view.contentEl.querySelector('.pw-module[data-module-id="${id}"]').innerText.match(/LN-\\d\\d/g) ?? [];`);
	const before = [await shown('chain'), await shown('cf')];
	const chainEnd = await inView(`const el = view.contentEl.querySelector('.pw-module[data-module-id="chain"]'); const body = el.querySelector('.pw-module-body'); const b = body.getBoundingClientRect();
		const box = el.getBoundingClientRect(); const pxPerMm = box.height / 50;
		return (el.querySelector('.pw-markdown').getBoundingClientRect().bottom - b.top + box.height - b.height) / pxPerMm;`);
	const south3 = center(await rectOf('.pw-handle-s'));
	await cdp.drag(south3, { x: south3.x, y: south3.y - (50 - chainEnd - 0.8) * pxPerMm });
	await sleep(900);
	m = await inView("return view.store.file.pages[0].modules.find((x) => x.id === 'chain');");
	const after = [await shown('chain'), await shown('cf')];
	check('a frame chain’s first box snaps under its last line and keeps it', Math.abs(m.h - chainEnd) < 0.05 && m.h < 50 && JSON.stringify(after) === JSON.stringify(before), [m.h, chainEnd, before, after]);
	await inView(`view.store.update((f) => ({ ...f, pages: [{ ...f.pages[0], modules: f.pages[0].modules.filter((x) => x.id !== 'chain' && x.id !== 'cf') }] })); s.select({ pageId: view.store.file.pages[0].id, moduleId: 'txt' }); await new Promise((r) => setTimeout(r, 100));`);

	// Arrow nudge: 1 mm, Shift 10 mm.
	await cdp.key('ArrowRight', 'ArrowRight');
	await cdp.key('ArrowDown', 'ArrowDown', MOD.shift);
	await sleep(50);
	m = await inView("return view.store.file.pages[0].modules.find((x) => x.id === 'txt');");
	check('arrow keys nudge by 1 / 10 mm', m.x === 21 && m.y === 30, m);

	// Duplicate.
	await cdp.key('d', 'KeyD', MOD.ctrl);
	await sleep(100);
	const mods = await inView('return view.store.file.pages[0].modules.map((x) => [x.id, x.x, x.y]);');
	check('Ctrl+D duplicates with an offset and a new ID', mods.length === 2 && mods[1][0] !== 'txt' && mods[1][1] === 26 && mods[1][2] === 35, mods);

	// Resize the page from its east edge.
	await inView("s.select({ pageId: view.store.file.pages[0].id }); await new Promise((r) => setTimeout(r, 50));");
	const e = await rectOf('.pw-handle-e');
	await cdp.drag(center(e), { x: center(e).x + 30 * pxPerMm, y: center(e).y });
	await sleep(100);
	const page = await inView('const p = view.store.file.pages[0]; return { w: p.w, h: p.h };');
	check('page E handle widens the page', page.w === 240 && page.h === 297, page);

	// Locked modules lose their handles and don't move.
	await inView("view.store.update((f) => ({ ...f, pages: [{ ...f.pages[0], modules: f.pages[0].modules.map((x) => x.id === 'txt' ? { ...x, locked: true } : x) }] })); s.select({ pageId: view.store.file.pages[0].id, moduleId: 'txt' }); await new Promise((r) => setTimeout(r, 50));");
	const hidden = await inView("return view.contentEl.querySelector('.pw-selection').hasClass('is-hidden');");
	check('locked module shows no handles', hidden);
	await cdp.key('ArrowRight', 'ArrowRight');
	m = await inView("return view.store.file.pages[0].modules.find((x) => x.id === 'txt');");
	check('locked module ignores nudges', m.x === 21, m);

	// Drag a module onto another page: it moves there (re-parenting), in one undo step.
	await inView(`view.store.update((f) => ({ ...f, pages: [
		{ ...f.pages[0], modules: [{ id: 'mover', type: 'text', markdown: 'move me', x: 20, y: 20, w: 40, h: 20 }] },
		{ id: 'p2', name: 'Two', x: 260, y: 0, w: 210, h: 297, modules: [] },
	] })); s.zoomToFit(); await new Promise((r) => setTimeout(r, 300));`);
	const z2 = await inView('return s.camera.zoom;');
	const k = (96 / 25.4) * z2;
	const mover = await rectOf('.pw-module[data-module-id="mover"]');
	const from = { x: mover.x + 10, y: mover.y + 10 };
	await cdp.drag(from, { x: from.x + 260 * k, y: from.y + 30 * k }, { steps: 12 });
	await sleep(150);
	const where = await inView("const p = view.store.file.pages.find((x) => x.modules.some((m) => m.id === 'mover')); const m = p.modules.find((x) => x.id === 'mover'); return { page: p.id, x: m.x, y: m.y };");
	check('module dropped on another page moves to it', where.page === 'p2' && where.x === 20 && where.y === 50, where);
	await cdp.key('z', 'KeyZ', MOD.ctrl);
	await sleep(50);
	const back = await inView("return view.store.file.pages[0].modules.some((m) => m.id === 'mover');");
	check('one undo returns it to the original page', back);

	// Smart guides: dragging near another module's left edge snaps to it (off-grid on purpose).
	await inView(`view.store.update((f) => ({ ...f, pages: [{ ...f.pages[0], modules: [
		{ id: 'anchor', type: 'text', markdown: 'anchor', x: 33, y: 20, w: 40, h: 20 },
		{ id: 'g', type: 'text', markdown: 'guided', x: 80, y: 120, w: 40, h: 20 },
	] }, f.pages[1]] })); s.zoomToFit(); await new Promise((r) => setTimeout(r, 300));`);
	const z3 = await inView('return s.camera.zoom;');
	const k3 = (96 / 25.4) * z3;
	const g = await rectOf('.pw-module[data-module-id="g"]');
	const gFrom = { x: g.x + 10, y: g.y + 10 };
	await cdp.drag(gFrom, { x: gFrom.x - 46 * k3, y: gFrom.y + 0.2 * k3 }, { steps: 10 });
	await sleep(100);
	const gm = await inView("return view.store.file.pages[0].modules.find((m) => m.id === 'g');");
	check('smart guide snaps to a neighbour edge (off the grid)', gm.x === 33, gm);
} catch (e) {
	check('no exception', false, String(e.stack ?? e));
} finally {
	await cdp
		.evaluate(`app.workspace.getLeavesOfType('patchwork-board').forEach((l) => l.detach());
	await new Promise((r) => setTimeout(r, 400)); // let pending saves finish before deleting their files
		const d = app.vault.getAbstractFileByPath('_e2e'); if (d) await app.vault.delete(d, true);`)
		.catch(() => {});
	cdp.close();
}
const failed = results.filter((r) => !r.ok);
console.log(JSON.stringify({ passed: results.length - failed.length, failed }, null, 2));
process.exitCode = failed.length ? 1 : 0;
