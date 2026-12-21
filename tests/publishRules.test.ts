import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// The Obsidian community directory's rules (docs.obsidian.md: Reference → Manifest; Releasing →
// Submit your plugin; the directory's developer policies), checked here so a release can't break
// them. The directory's automated review rejects a release that does.

const json = (path: string) => JSON.parse(readFileSync(path, 'utf8')) as Record<string, unknown>;
const manifest = json('manifest.json');
const pkg = json('package.json');
const versions = json('versions.json');
const readme = readFileSync('README.md', 'utf8');

function sources(dir: string): string[] {
	return readdirSync(dir).flatMap((name) => {
		const p = join(dir, name);
		return statSync(p).isDirectory() ? sources(p) : p.endsWith('.ts') ? [p] : [];
	});
}

describe('the community directory rules', () => {
	it('has a valid id that no other plugin uses', () => {
		const id = manifest.id as string;
		expect(id).toMatch(/^[a-z-]+$/);
		expect(id).not.toMatch(/plugin$/);
		expect(id).not.toContain('obsidian');
		// "patchwork" belongs to another plugin in the directory (rztaylor/Patchwork).
		expect(id).not.toBe('patchwork');
		expect(id).toBe('patchwork-boards');
	});

	it('has a valid name', () => {
		const name = manifest.name as string;
		expect(name).toMatch(/^[A-Za-z0-9 ()+-]+$/);
		expect(name.toLowerCase()).not.toMatch(/obsi|sidian|plugin/);
		expect(name).not.toBe('Patchwork');
	});

	it('has a description to the rules', () => {
		const d = manifest.description as string;
		expect(d.length).toBeLessThanOrEqual(250);
		expect(d).toMatch(/\.$/);
		expect(d).not.toMatch(/^this is a plugin/i);
		expect(d).toMatch(/^[A-Z][a-z]+ /); // an action statement: starts with a verb
		expect(d).toMatch(/^[\x20-\x7E]+$/); // no emoji or special characters
		expect(d.toLowerCase()).not.toContain('obsidian');
	});

	it('is desktop only, since PDF export uses Electron', () => {
		expect(manifest.isDesktopOnly).toBe(true);
	});

	it('reaches Electron only from the print adapter', () => {
		const users = sources('src').filter((f) => readFileSync(f, 'utf8').includes("'@electron/remote'"));
		expect(users.map((f) => f.replace(/\\/g, '/'))).toEqual(['src/export/printAdapter.ts']);
	});

	it('keeps manifest, package and versions.json in step', () => {
		expect(manifest.version).toMatch(/^\d+\.\d+\.\d+$/);
		expect(pkg.version).toBe(manifest.version);
		expect(versions[manifest.version as string]).toBe(manifest.minAppVersion);
		for (const k of ['id', 'name', 'version', 'minAppVersion', 'description', 'author', 'isDesktopOnly']) expect(manifest).toHaveProperty(k);
		// fundingUrl only when donations are accepted (none are).
		expect(manifest).not.toHaveProperty('fundingUrl');
	});

	it('has a LICENSE matching package.json', () => {
		expect(existsSync('LICENSE')).toBe(true);
		expect(readFileSync('LICENSE', 'utf8')).toContain('MIT License');
		expect(pkg.license).toBe('MIT');
	});

	it('discloses what it touches in the README', () => {
		expect(readme).toMatch(/## Privacy and permissions/);
		expect(readme).toMatch(/## Licence/);
	});

	it('shows an image near the top of the README, and the image exists', () => {
		const top = readme.split('\n').slice(0, 10).join('\n');
		const m = /!\[[^\]]*\]\(([^)]+)\)/.exec(top);
		expect(m, 'an image in the first ten lines').not.toBeNull();
		expect(existsSync(m![1]!), m![1]).toBe(true);
		for (const [, src] of readme.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)) expect(existsSync(src!), src).toBe(true);
	});

	it('keeps README links working on the directory listing', () => {
		// The listing shows an excerpt of the README; a link that climbs out of the repository
		// (`../../releases`) points nowhere there.
		expect(readme).not.toMatch(/\]\(\.\.\//);
	});

	it('never puts the plugin id in a command id, nor a default hotkey', () => {
		const main = readFileSync('src/main.ts', 'utf8');
		const ids = [...main.matchAll(/addCommand\(\{\s*id:\s*'([^']+)'/g), ...main.matchAll(/addBoardCommand\('([^']+)'/g)].map((m) => m[1]!);
		expect(ids.length).toBeGreaterThan(0);
		for (const id of ids) expect(id).not.toContain(manifest.id as string);
		for (const f of sources('src')) expect(readFileSync(f, 'utf8'), f).not.toMatch(/hotkeys\s*:/);
	});
});
