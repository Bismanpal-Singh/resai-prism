import fs from 'fs-extra';
import path from 'path';
import { glob } from 'glob';
import { analyzeCodeFile, generateCodeSummary } from './code-analyzer';

export interface ProjectFile {
  path: string;
  relativePath: string;
  extension: string;
  language: string;
  size: number;
  content?: string;
  codeSummary?: string;
}

export interface ProjectAnalysis {
  files: ProjectFile[];
  languages: Record<string, number>;
  totalFiles: number;
  totalSize: number;
  packageJson?: any;
  gitignore?: string[];
  readme?: string;
}

export interface AnalysisOptions {
  verbose?: boolean;
  maxFileSize?: number; // in bytes
  includeContent?: boolean;
}

const DEFAULT_IGNORE_PATTERNS = [
  'node_modules/**',
  '.git/**',
  'dist/**',
  'build/**',
  'coverage/**',
  '.nyc_output/**',
  '*.log',
  '.env*',
  '*.tsbuildinfo'
];

export async function analyzeProject(
  projectPath: string, 
  options: AnalysisOptions = {}
): Promise<ProjectAnalysis> {
  const { verbose = false, maxFileSize = 100000, includeContent = true } = options;
  
  if (verbose) {
    console.log(`Analyzing project at: ${projectPath}`);
  }

  // Get all files in the project
  const allFiles = await glob('**/*', {
    cwd: projectPath,
    ignore: DEFAULT_IGNORE_PATTERNS,
    nodir: true
  });

  const files: ProjectFile[] = [];
  const languages: Record<string, number> = {};
  let totalSize = 0;

  for (const filePath of allFiles) {
    const fullPath = path.join(projectPath, filePath);
    const stats = await fs.stat(fullPath);
    
    // Skip files that are too large
    if (stats.size > maxFileSize) {
      if (verbose) {
        console.log(`Skipping large file: ${filePath} (${stats.size} bytes)`);
      }
      continue;
    }

    const extension = path.extname(filePath).toLowerCase();
    const language = getLanguageFromExtension(extension);
    
    const projectFile: ProjectFile = {
      path: fullPath,
      relativePath: filePath,
      extension,
      language,
      size: stats.size
    };

    // Include content for text files if requested
    if (includeContent && isTextFile(extension)) {
      try {
        projectFile.content = await fs.readFile(fullPath, 'utf8');
        // Generate code summary for better understanding
        projectFile.codeSummary = generateCodeSummary(projectFile);
      } catch (error) {
        if (verbose) {
          console.log(`Could not read content of ${filePath}: ${error}`);
        }
      }
    }

    files.push(projectFile);
    languages[language] = (languages[language] || 0) + 1;
    totalSize += stats.size;
  }

  // Try to read package.json
  let packageJson;
  try {
    const packageJsonPath = path.join(projectPath, 'package.json');
    if (await fs.pathExists(packageJsonPath)) {
      packageJson = await fs.readJson(packageJsonPath);
    }
  } catch (error) {
    if (verbose) {
      console.log('Could not read package.json');
    }
  }

  // Try to read existing README
  let readme;
  try {
    const readmePath = path.join(projectPath, 'README.md');
    if (await fs.pathExists(readmePath)) {
      readme = await fs.readFile(readmePath, 'utf8');
    }
  } catch (error) {
    if (verbose) {
      console.log('Could not read existing README.md');
    }
  }

  // Try to read .gitignore
  let gitignore: string[] = [];
  try {
    const gitignorePath = path.join(projectPath, '.gitignore');
    if (await fs.pathExists(gitignorePath)) {
      const gitignoreContent = await fs.readFile(gitignorePath, 'utf8');
      gitignore = gitignoreContent.split('\n').filter(line => line.trim() && !line.startsWith('#'));
    }
  } catch (error) {
    if (verbose) {
      console.log('Could not read .gitignore');
    }
  }

  return {
    files,
    languages,
    totalFiles: files.length,
    totalSize,
    packageJson,
    gitignore,
    readme
  };
}

function getLanguageFromExtension(extension: string): string {
  const languageMap: Record<string, string> = {
    '.js': 'JavaScript',
    '.ts': 'TypeScript',
    '.jsx': 'JavaScript',
    '.tsx': 'TypeScript',
    '.py': 'Python',
    '.java': 'Java',
    '.cpp': 'C++',
    '.c': 'C',
    '.cs': 'C#',
    '.php': 'PHP',
    '.rb': 'Ruby',
    '.go': 'Go',
    '.rs': 'Rust',
    '.html': 'HTML',
    '.css': 'CSS',
    '.scss': 'SCSS',
    '.sass': 'Sass',
    '.less': 'Less',
    '.json': 'JSON',
    '.md': 'Markdown',
    '.yml': 'YAML',
    '.yaml': 'YAML',
    '.xml': 'XML',
    '.sql': 'SQL',
    '.sh': 'Shell',
    '.bash': 'Bash',
    '.zsh': 'Zsh',
    '.fish': 'Fish'
  };

  return languageMap[extension] || 'Unknown';
}

function isTextFile(extension: string): boolean {
  const textExtensions = [
    '.js', '.ts', '.jsx', '.tsx', '.py', '.java', '.cpp', '.c', '.cs', '.php', '.rb', '.go', '.rs',
    '.html', '.css', '.scss', '.sass', '.less', '.json', '.md', '.yml', '.yaml', '.xml', '.sql',
    '.sh', '.bash', '.zsh', '.fish', '.txt', '.log', '.conf', '.config'
  ];
  
  return textExtensions.includes(extension);
}
