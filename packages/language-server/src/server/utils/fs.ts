import path from 'node:path';
import process from 'node:process';

/**
 * Normalizes file system paths based on the operating system.
 */
export function normalizeFsPath(
	value: string | undefined,
	platform: NodeJS.Platform = process.platform,
): string | undefined {
	if (!value) {
		return undefined;
	}

	if (platform !== 'win32') {
		return value;
	}

	let result = value.replace(/\//gu, '\\');

	if (/^[a-z]:\\/u.test(result)) {
		result = result[0].toUpperCase() + result.slice(1);
	}

	return result;
}

/**
 * Checks whether a path is the parent path or inside it. Returns false when
 * either path is relative. Ignores case on Windows.
 */
export function pathIsInside(
	childPath: string,
	parentPath: string,
	platform: NodeJS.Platform = process.platform,
): boolean {
	const pathModule = platform === 'win32' ? path.win32 : path.posix;

	// path.relative would resolve a relative path against the working directory.
	if (!pathModule.isAbsolute(childPath) || !pathModule.isAbsolute(parentPath)) {
		return false;
	}

	const relativePath = pathModule.relative(parentPath, childPath);

	return (
		relativePath !== '..' &&
		!relativePath.startsWith(`..${pathModule.sep}`) &&
		// path.relative returns a child path on another Windows drive unchanged.
		!pathModule.isAbsolute(relativePath)
	);
}
