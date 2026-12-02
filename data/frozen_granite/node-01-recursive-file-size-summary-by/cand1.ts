import { join } from 'path';
import { promises } from 'fs';

// Helper to normalize file extension key
function getExtensionKey(path: string): string {
  const ext = path.slice(path.lastIndexOf('.'));
  if (ext === '') {
    // No dot at the end or filename starts with dot (e.g., .gitignore)
    // Actually .gitignore has dot but no extension part after last dot? It has ".gitignore" -> ext=".gitignore". Need rule:
    // Extensionless files and dotfiles group under "(no-ext)".
    // We interpret: if the file name starts with '.' (hidden file) or has no extension (no '.'), then "(no-ext)".
    // But ".gitignore" has a dot and extension "gitignore". However typical rule: dotfiles (like .gitignore) are considered no extension.
    // The requirement: "Extensionless files and dotfiles like .gitignore group under '(no-ext)'."
    // So files starting with '.' should map to "(no-ext)". Also files without '.' at all map to "(no-ext)".
    // For a file "a.ts", ext=".ts", normalized to ".ts" (lowercase).
    // For a file ".gitignore", ext=".gitignore", but we want "(no-ext)".
    // So logic: if path starts with '.' OR path.endsWith('.')? Actually .gitignore starts with '.'.
    // Let's check: path includes the full path? We'll receive the base name or full path? We'll receive full path from scandir.
    // We need to check the base name (filename without directory).
    // Safer: check if the basename starts with '.' or if there is no extension (i.e., last dot is at index 0? Actually ".gitignore": basename=".gitignore", last dot at 0).
    // So condition: if basename[0] === '.' -> "(no-ext)". Otherwise if there is a dot in basename, take ext = basename.slice(basename.lastIndexOf('.')); if ext === '' (no dot), also "(no-ext)".
    // But ext slice from last dot includes the dot and everything after. If basename has no dot, lastIndexOf returns -1, slice(-1) gives whole string? Actually -1 slice gives empty? Let's do simple:
    // Let basename = path without directory. We'll compute basename from path.
    // We'll compute ext = basename.slice(basename.lastIndexOf('.')); if lastIndexOf returns -1 (no dot), then ext = '' (empty). So we can check if lastIndexOf < 0 or basename[0] === '.'.
    // However .a.b style? ".a.b" starts with '.' so "(no-ext)". Good.
    // So final logic inside getExtensionKey:
    //   const basename = path.split(/[\\/]/).pop()!;
    //   if (basename[0] === '.') return '(no-ext)';
    //   const lastDot = basename.lastIndexOf('.');
    //   if (lastDot === -1) return '(no-ext)';
    //   // ext includes the dot
    //   const extWithDot = basename.slice(lastDot);
    //   return extWithDot.toLowerCase(); // keep the dot? The key should be like ".ts", not "ts". The example says ".ts". So keep the dot.
    // But requirement: "maps each lowercase file extension (e.g., ".ts")". So key should start with dot.
    // So return extWithDot.toLowerCase().
    // However for "(no-ext)" we return exactly that string.
  }
  // We'll implement properly later in code.
  // Let's not over-explain now; just implement clearly.
}

// We'll implement getExtensionKey directly in the function for clarity.
function getExtensionKey(filePath: string): string {
  const parts = filePath.split(/[\\/]/);
  const basename = parts[parts.length - 1]!;
  // dotfiles or hidden files (starting with '.') go to "(no-ext)"
  if (basename[0] === '.') {
    return '(no-ext)';
  }
  const lastDot = basename.lastIndexOf('.');
  if (lastDot === -1) {
    // no dot in basename
    return '(no-ext)';
  }
  // ext includes the dot
  const extWithDot = basename.slice(lastDot);
  // lowercase the extension (including the dot stays as dot)
  return extWithDot.toLowerCase();
}

export async function summarizeByExtension(dirPath: string): Promise<Record<string, { count: number; bytes: number }>> {
  const result: Record<string, { count: number; bytes: number }> = {};

  // Helper to update result for a file
  const updateFile = (filePath: string, stats: promises.Stats): void => {
    const key = getExtensionKey(filePath);
    if (!(key in result)) {
      result[key] = { count: 0, bytes: 0 };
    }
    result[key].count += 1;
    result[key].bytes += stats.size;
  };

  // Recursive scan
  const scan = async (currentPath: string): Promise<void> => {
    try {
      const entries = await promises.readdir(currentPath, { withFileTypes: true });
    } catch (err) {
      // If directory not accessible, just return (error handling not required per spec, but safe)
      return;
    }

    for (const entry of entries) {
      const fullPath = join(currentPath, entry.name);
      // Skip symbolic links (both files and directories)
      if (entry.isSymbolicLink()) {
        continue;
      }

      if (entry.isDirectory()) {
        // Recursively scan subdirectory
        await scan(fullPath);
      } else if (entry.isFile()) {
        // For files, get stats and update
        try {
          const stats = await promises.lstat(fullPath);
          // Ensure it's a file (not a symlink already skipped)
          updateFile(fullPath, stats);
        } catch (err) {
          // If cannot stat (e.g., permission), skip
          // Not expected per spec
        }
      }
    }
  };

  // Start scan from dirPath
  await scan(dirPath);

  return result;
}
