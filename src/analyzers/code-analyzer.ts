import { ProjectFile } from './project-analyzer';

export interface CodeAnalysis {
  functions: string[];
  classes: string[];
  imports: string[];
  exports: string[];
  comments: string[];
  dependencies: string[];
}

export function analyzeCodeFile(file: ProjectFile): CodeAnalysis {
  if (!file.content) {
    return {
      functions: [],
      classes: [],
      imports: [],
      exports: [],
      comments: [],
      dependencies: []
    };
  }

  const content = file.content;
  const analysis: CodeAnalysis = {
    functions: [],
    classes: [],
    imports: [],
    exports: [],
    comments: [],
    dependencies: []
  };

  // Extract functions (basic regex patterns)
  const functionMatches = content.match(/(?:function\s+(\w+)|const\s+(\w+)\s*=\s*(?:async\s+)?(?:function|\(|\w+\s*=>)|export\s+(?:async\s+)?function\s+(\w+)|export\s+const\s+(\w+)\s*=\s*(?:async\s+)?(?:function|\(|\w+\s*=>))/g);
  if (functionMatches) {
    analysis.functions = functionMatches
      .map(match => {
        const nameMatch = match.match(/(?:function\s+(\w+)|const\s+(\w+)|export\s+(?:async\s+)?function\s+(\w+)|export\s+const\s+(\w+))/);
        return nameMatch?.[1] || nameMatch?.[2] || nameMatch?.[3] || nameMatch?.[4];
      })
      .filter(Boolean) as string[];
  }

  // Extract classes
  const classMatches = content.match(/(?:class\s+(\w+)|export\s+class\s+(\w+))/g);
  if (classMatches) {
    analysis.classes = classMatches
      .map(match => {
        const nameMatch = match.match(/(?:class\s+(\w+)|export\s+class\s+(\w+))/);
        return nameMatch?.[1] || nameMatch?.[2];
      })
      .filter(Boolean) as string[];
  }

  // Extract imports
  const importMatches = content.match(/import\s+.*?from\s+['"]([^'"]+)['"]/g);
  if (importMatches) {
    analysis.imports = importMatches
      .map(match => {
        const fromMatch = match.match(/from\s+['"]([^'"]+)['"]/);
        return fromMatch?.[1];
      })
      .filter(Boolean) as string[];
  }

  // Extract exports
  const exportMatches = content.match(/export\s+(?:const|function|class|interface|type)\s+(\w+)/g);
  if (exportMatches) {
    analysis.exports = exportMatches
      .map(match => {
        const nameMatch = match.match(/export\s+(?:const|function|class|interface|type)\s+(\w+)/);
        return nameMatch?.[1];
      })
      .filter(Boolean) as string[];
  }

  // Extract comments (JSDoc style)
  const commentMatches = content.match(/\/\*\*[\s\S]*?\*\//g);
  if (commentMatches) {
    analysis.comments = commentMatches
      .map(comment => comment.replace(/\/\*\*|\*\//g, '').trim())
      .filter(comment => comment.length > 10);
  }

  return analysis;
}

export function generateCodeSummary(file: ProjectFile): string {
  const analysis = analyzeCodeFile(file);
  const summary: string[] = [];

  if (analysis.classes.length > 0) {
    summary.push(`Classes: ${analysis.classes.join(', ')}`);
  }

  if (analysis.functions.length > 0) {
    summary.push(`Functions: ${analysis.functions.slice(0, 5).join(', ')}${analysis.functions.length > 5 ? '...' : ''}`);
  }

  if (analysis.exports.length > 0) {
    summary.push(`Exports: ${analysis.exports.slice(0, 3).join(', ')}${analysis.exports.length > 3 ? '...' : ''}`);
  }

  if (analysis.imports.length > 0) {
    const uniqueImports = [...new Set(analysis.imports)];
    summary.push(`Imports: ${uniqueImports.slice(0, 3).join(', ')}${uniqueImports.length > 3 ? '...' : ''}`);
  }

  if (analysis.comments.length > 0) {
    summary.push(`Documentation: ${analysis.comments.length} comment blocks`);
  }

  return summary.join(' | ');
}
