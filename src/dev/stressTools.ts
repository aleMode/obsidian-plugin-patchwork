import type { TFile } from 'obsidian';
import type PatchworkPlugin from '../main';
import { generateStressBoard, type StressSources } from '../model/stress';
import { isPdf } from '../sources/fileKinds';
import { StressBoardModal } from '../ui/StressBoardModal';

// Development builds only (SPEC 8.9): main.ts calls installStressTools inside `if (PW_DEV)`,
// which esbuild drops from a production build, and this module with it.

/** A board of N pages × M modules built from files in the vault, for profiling. */
export async function createStressBoard(plugin: PatchworkPlugin, pages: number, modulesPerPage: number): Promise<TFile | null> {
	const files = plugin.app.vault.getFiles();
	const sources: StressSources = {
		notes: files.filter((f) => f.extension === 'md').slice(0, 200).map((f) => f.path),
		images: files.filter((f) => /^(png|jpe?g|webp|gif)$/i.test(f.extension)).slice(0, 50).map((f) => f.path),
		pdfs: [],
	};
	for (const f of files.filter(isPdf).slice(0, 10)) {
		try {
			const doc = await plugin.pdfDocs.acquire(f.path);
			sources.pdfs.push({ path: f.path, pages: doc.numPages });
			plugin.pdfDocs.release(f.path);
		} catch {
			// Unreadable PDFs are simply not used.
		}
	}
	const board = generateStressBoard(sources, { pages, modulesPerPage, seed: 1 });
	return plugin.createBoard(plugin.app.vault.getRoot(), board, `Stress patchwork ${pages}x${modulesPerPage}`);
}

/** The "Generate stress-test board" command, and `plugin.createStressBoard` for scripts/perf/. */
export function installStressTools(plugin: PatchworkPlugin): void {
	plugin.createStressBoard = (pages, modulesPerPage) => createStressBoard(plugin, pages, modulesPerPage);
	plugin.addCommand({
		id: 'generate-stress-board',
		name: 'Generate stress-test board',
		callback: () => new StressBoardModal(plugin.app, (pages, modulesPerPage) => void createStressBoard(plugin, pages, modulesPerPage)).open(),
	});
}
