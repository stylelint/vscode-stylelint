import process from 'node:process';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { normalizeFsPath, pathIsInside } from '../fs.js';

describe('normalizeFsPath', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('returns undefined when value is empty', () => {
		expect(normalizeFsPath(undefined)).toBeUndefined();
		expect(normalizeFsPath('')).toBeUndefined();
	});

	it('keeps non-Windows paths unchanged', () => {
		expect(normalizeFsPath('/home/stylelint', 'linux')).toBe('/home/stylelint');
	});

	it('normalizes Windows paths by replacing forward slashes', () => {
		expect(normalizeFsPath('C:/Users/stylelint/project', 'win32')).toBe(
			'C:\\Users\\stylelint\\project',
		);
	});

	it('uppercases a lowercase Windows drive letter', () => {
		expect(normalizeFsPath('c:\\Users\\stylelint', 'win32')).toBe('C:\\Users\\stylelint');
	});

	it('keeps an uppercase Windows drive letter unchanged', () => {
		expect(normalizeFsPath('C:\\Users\\stylelint', 'win32')).toBe('C:\\Users\\stylelint');
	});

	it('uppercases drive letter when also replacing forward slashes', () => {
		expect(normalizeFsPath('e:/vscode-stylelint', 'win32')).toBe('E:\\vscode-stylelint');
	});

	it('does not modify non-drive-letter paths on Windows', () => {
		expect(normalizeFsPath('\\\\server\\share', 'win32')).toBe('\\\\server\\share');
	});
});

describe('pathIsInside', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('returns true for a path inside the parent', () => {
		expect(pathIsInside('/home/stylelint/project/a.css', '/home/stylelint', 'linux')).toBe(true);
	});

	it('returns true for the parent path itself', () => {
		expect(pathIsInside('/home/stylelint', '/home/stylelint', 'linux')).toBe(true);
	});

	it('ignores a trailing separator on the parent path', () => {
		expect(pathIsInside('/home/stylelint/a.css', '/home/stylelint/', 'linux')).toBe(true);
	});

	it('returns true for a child whose name starts with two dots', () => {
		expect(pathIsInside('/home/stylelint/..a.css', '/home/stylelint', 'linux')).toBe(true);
	});

	it('returns false for the parent of the parent path', () => {
		expect(pathIsInside('/home', '/home/stylelint', 'linux')).toBe(false);
	});

	it('returns false for a sibling that starts with the parent path', () => {
		expect(pathIsInside('/home/stylelint-scss/a.css', '/home/stylelint', 'linux')).toBe(false);
	});

	it('compares case-sensitively on Linux', () => {
		expect(pathIsInside('/home/Stylelint/a.css', '/home/stylelint', 'linux')).toBe(false);
	});

	it('compares case-insensitively on Windows', () => {
		expect(pathIsInside('C:\\Users\\Stylelint\\a.css', 'c:\\users\\stylelint', 'win32')).toBe(true);
	});

	it('returns false for a path on another Windows drive', () => {
		expect(pathIsInside('D:\\stylelint\\a.css', 'C:\\stylelint', 'win32')).toBe(false);
	});

	it('returns false for a relative path, even when the working directory is the parent', () => {
		vi.spyOn(process, 'cwd').mockReturnValue('/home/stylelint');

		expect(pathIsInside('Untitled-1', '/home/stylelint', 'linux')).toBe(false);
	});

	it('returns false for a relative parent path, even when it resolves to a parent', () => {
		vi.spyOn(process, 'cwd').mockReturnValue('/home');

		expect(pathIsInside('/home/stylelint/a.css', 'stylelint', 'linux')).toBe(false);
	});
});
