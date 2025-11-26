import type { AnalysisResult, Issue } from '../types';

export const analyzeCode = (code: string, language: string): AnalysisResult => {
    const issues: Issue[] = [];
    const lines = code.split('\n');
    const linesOfCode = lines.filter(line => line.trim().length > 0).length;

    // Analysis patterns
    analyzeNaming(code, lines, issues);
    analyzeReadability(code, lines, issues);
    analyzeModularity(code, lines, issues);
    analyzeBugPatterns(code, lines, issues);
    analyzeBestPractices(code, lines, issues, language);
    analyzeErrorHandling(code, lines, issues);

    // Calculate quality scores
    const qualityScore = calculateQualityScores(issues, linesOfCode);

    // Generate recommendations
    const recommendations = generateRecommendations(issues, qualityScore);

    // Calculate code metrics
    const codeMetrics = {
        linesOfCode,
        complexity: calculateComplexity(code),
        duplicateCode: detectDuplicateCode(lines),
        commentRatio: calculateCommentRatio(lines),
    };

    return {
        issues,
        qualityScore,
        recommendations,
        codeMetrics,
        language,
    };
};

const analyzeNaming = (code: string, lines: string[], issues: Issue[]) => {
    // Check for single-letter variable names (except common loop counters)
    const singleLetterVars = code.match(/\b(?<!for\s*\(\s*(?:let|const|var)\s+)[a-z]\b(?!\s*[=:])/gi);
    if (singleLetterVars && singleLetterVars.length > 5) {
        issues.push({
            id: 'naming-1',
            type: 'warning',
            category: 'naming',
            title: 'Single-letter variable names detected',
            description: 'Found multiple single-letter variable names. Use descriptive names for better readability.',
            suggestion: 'Replace single-letter variables with meaningful names like "userIndex" instead of "i" (except in simple loops)',
        });
    }

    // Check for inconsistent naming conventions
    const camelCaseVars = code.match(/\b[a-z][a-zA-Z0-9]*\b/g) || [];
    const snake_caseVars = code.match(/\b[a-z][a-z0-9_]*_[a-z0-9_]*\b/g) || [];

    if (camelCaseVars.length > 0 && snake_caseVars.length > 0) {
        issues.push({
            id: 'naming-2',
            type: 'info',
            category: 'naming',
            title: 'Inconsistent naming convention',
            description: 'Code mixes camelCase and snake_case naming conventions.',
            suggestion: 'Stick to one naming convention (prefer camelCase for JavaScript/TypeScript)',
        });
    }

    // Check for overly long names
    lines.forEach((line, index) => {
        const longNames = line.match(/\b[a-zA-Z_][a-zA-Z0-9_]{40,}\b/);
        if (longNames) {
            issues.push({
                id: `naming-3-${index}`,
                type: 'info',
                category: 'naming',
                title: 'Overly long identifier',
                description: 'Found identifier with more than 40 characters.',
                line: index + 1,
                code: line.trim(),
                suggestion: 'Consider using a shorter, but still descriptive name',
            });
        }
    });
};

const analyzeReadability = (code: string, lines: string[], issues: Issue[]) => {
    // Check for long lines
    lines.forEach((line, index) => {
        if (line.length > 120) {
            issues.push({
                id: `readability-1-${index}`,
                type: 'info',
                category: 'readability',
                title: 'Long line detected',
                description: 'Line exceeds 120 characters.',
                line: index + 1,
                code: line.trim().substring(0, 50) + '...',
                suggestion: 'Break long lines into multiple lines for better readability',
            });
        }
    });

    // Check for deep nesting
    lines.forEach((line, index) => {
        const indentLevel = (line.match(/^[\s]*/)?.[0]?.length || 0) / 2;
        if (indentLevel > 4) {
            issues.push({
                id: `readability-2-${index}`,
                type: 'warning',
                category: 'readability',
                title: 'Deep nesting detected',
                description: `Nesting level ${indentLevel} at line ${index + 1}`,
                line: index + 1,
                code: line.trim(),
                suggestion: 'Extract nested code into separate functions to reduce complexity',
            });
        }
    });

    // Check for magic numbers
    const magicNumbers = code.match(/(?<![a-zA-Z0-9_])[0-9]{2,}(?![a-zA-Z0-9_])/g);
    if (magicNumbers && magicNumbers.length > 3) {
        issues.push({
            id: 'readability-3',
            type: 'warning',
            category: 'readability',
            title: 'Magic numbers detected',
            description: 'Found hardcoded numeric values without explanation.',
            suggestion: 'Define magic numbers as named constants with descriptive names',
        });
    }

    // Check for lack of comments in complex code
    const commentRatio = calculateCommentRatio(lines);
    if (lines.length > 50 && commentRatio < 0.05) {
        issues.push({
            id: 'readability-4',
            type: 'info',
            category: 'readability',
            title: 'Low comment ratio',
            description: 'Code has very few comments for its size.',
            suggestion: 'Add comments to explain complex logic and business rules',
        });
    }
};

const analyzeModularity = (code: string, lines: string[], issues: Issue[]) => {
    // Check for long functions
    let functionStartLine = -1;
    let braceCount = 0;
    let functionName = '';

    lines.forEach((line, index) => {
        const functionMatch = line.match(/(?:function|const|let|var)\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*[=\(]/);
        if (functionMatch && functionStartLine === -1) {
            functionStartLine = index;
            functionName = functionMatch[1];
            braceCount = 0;
        }

        braceCount += (line.match(/{/g) || []).length;
        braceCount -= (line.match(/}/g) || []).length;

        if (functionStartLine !== -1 && braceCount === 0 && line.includes('}')) {
            const functionLength = index - functionStartLine + 1;
            if (functionLength > 50) {
                issues.push({
                    id: `modularity-1-${index}`,
                    type: 'warning',
                    category: 'modularity',
                    title: 'Long function detected',
                    description: `Function '${functionName}' is ${functionLength} lines long`,
                    line: functionStartLine + 1,
                    suggestion: 'Break down large functions into smaller, focused functions',
                });
            }
            functionStartLine = -1;
        }
    });

    // Check for duplicate code patterns
    const duplicateRatio = detectDuplicateCode(lines);
    if (duplicateRatio > 15) {
        issues.push({
            id: 'modularity-2',
            type: 'warning',
            category: 'modularity',
            title: 'Duplicate code detected',
            description: `Approximately ${duplicateRatio}% of code appears to be duplicated`,
            suggestion: 'Extract common code into reusable functions or utilities',
        });
    }

    // Check for high number of parameters
    lines.forEach((line, index) => {
        const paramMatch = line.match(/\(((?:[^(),]|\([^)]*\))*)\)/);
        if (paramMatch) {
            const params = paramMatch[1].split(',').filter(p => p.trim());
            if (params.length > 5) {
                issues.push({
                    id: `modularity-3-${index}`,
                    type: 'warning',
                    category: 'modularity',
                    title: 'Too many function parameters',
                    description: `Function has ${params.length} parameters`,
                    line: index + 1,
                    code: line.trim(),
                    suggestion: 'Consider using an options object for functions with many parameters',
                });
            }
        }
    });
};

const analyzeBugPatterns = (code: string, lines: string[], issues: Issue[]) => {
    // Check for == instead of ===
    lines.forEach((line, index) => {
        if (line.match(/[^=!]={2}[^=]/) || line.match(/!={1}[^=]/)) {
            issues.push({
                id: `bug-1-${index}`,
                type: 'error',
                category: 'bug',
                title: 'Loose equality operator',
                description: 'Using == or != instead of === or !==',
                line: index + 1,
                code: line.trim(),
                suggestion: 'Use strict equality operators (=== and !==) to avoid type coercion bugs',
            });
        }
    });

    // Check for var instead of let/const
    lines.forEach((line, index) => {
        if (line.match(/\bvar\s+/)) {
            issues.push({
                id: `bug-2-${index}`,
                type: 'warning',
                category: 'bug',
                title: 'Use of var keyword',
                description: 'Using var instead of let or const',
                line: index + 1,
                code: line.trim(),
                suggestion: 'Use const for values that don\'t change, let for values that do. Avoid var.',
            });
        }
    });

    // Check for missing null/undefined checks
    const nullChecks = (code.match(/===?\s*null|null\s*===?|===?\s*undefined|undefined\s*===?/g) || []).length;
    const variableDeclarations = (code.match(/(?:let|const|var)\s+[a-zA-Z_]/g) || []).length;

    if (variableDeclarations > 10 && nullChecks < 2) {
        issues.push({
            id: 'bug-3',
            type: 'warning',
            category: 'bug',
            title: 'Potential null/undefined issues',
            description: 'Code has many variables but few null/undefined checks',
            suggestion: 'Add null/undefined checks before using variables that might not be defined',
        });
    }

    // Check for async without await
    lines.forEach((line, index) => {
        if (line.match(/async\s+(function|.*=>)/) && !code.includes('await')) {
            issues.push({
                id: `bug-4-${index}`,
                type: 'warning',
                category: 'bug',
                title: 'Async function without await',
                description: 'Async function declared but no await found',
                line: index + 1,
                suggestion: 'Either use await inside async functions or remove the async keyword',
            });
        }
    });
};

const analyzeBestPractices = (code: string, lines: string[], issues: Issue[], language: string) => {
    // Check for console.log in production code
    const consoleLogs = code.match(/console\.(log|debug|info)/g);
    if (consoleLogs && consoleLogs.length > 3) {
        issues.push({
            id: 'practice-1',
            type: 'info',
            category: 'best-practice',
            title: 'Multiple console statements',
            description: `Found ${consoleLogs.length} console statements`,
            suggestion: 'Remove or replace console statements with a proper logging library',
        });
    }

    // Check for TODO/FIXME comments
    lines.forEach((line, index) => {
        if (line.match(/\/\/\s*(TODO|FIXME|HACK)/i)) {
            issues.push({
                id: `practice-2-${index}`,
                type: 'info',
                category: 'best-practice',
                title: 'TODO/FIXME comment found',
                description: 'Unresolved TODO or FIXME comment',
                line: index + 1,
                code: line.trim(),
                suggestion: 'Address TODO/FIXME items or create proper issue tickets',
            });
        }
    });

    // Check for hardcoded strings (potential i18n issues)
    const stringLiterals = code.match(/"[^"]{20,}"|'[^']{20,}'/g);
    if (stringLiterals && stringLiterals.length > 5) {
        issues.push({
            id: 'practice-3',
            type: 'info',
            category: 'best-practice',
            title: 'Many hardcoded strings',
            description: 'Found multiple long string literals',
            suggestion: 'Consider externalizing strings for internationalization and maintenance',
        });
    }

    // Language-specific checks
    if (language.toLowerCase() === 'javascript' || language.toLowerCase() === 'typescript') {
        // Check for missing 'use strict'
        if (!code.includes("'use strict'") && !code.includes('"use strict"')) {
            issues.push({
                id: 'practice-4',
                type: 'info',
                category: 'best-practice',
                title: 'Missing strict mode',
                description: 'Code doesn\'t use strict mode',
                suggestion: 'Add "use strict"; at the top of files for better error detection',
            });
        }
    }
};

const analyzeErrorHandling = (code: string, lines: string[], issues: Issue[]) => {
    const tryBlocks = (code.match(/\btry\s*{/g) || []).length;
    const catchBlocks = (code.match(/\bcatch\s*\(/g) || []).length;
    const throwStatements = (code.match(/\bthrow\s+/g) || []).length;

    // Check for try without catch
    if (tryBlocks > catchBlocks) {
        issues.push({
            id: 'error-1',
            type: 'error',
            category: 'error-handling',
            title: 'Try block without catch',
            description: 'Found try blocks without corresponding catch blocks',
            suggestion: 'Always handle errors in catch blocks or use finally for cleanup',
        });
    }

    // Check for empty catch blocks
    lines.forEach((line, index) => {
        if (line.match(/catch\s*\([^)]*\)\s*{\s*}/)) {
            issues.push({
                id: `error-2-${index}`,
                type: 'error',
                category: 'error-handling',
                title: 'Empty catch block',
                description: 'Catch block that swallows errors silently',
                line: index + 1,
                code: line.trim(),
                suggestion: 'Handle or log errors appropriately, don\'t silently ignore them',
            });
        }
    });

    // Check for Promise without catch
    const promises = (code.match(/new\s+Promise|\.then\(/g) || []).length;
    const promiseCatches = (code.match(/\.catch\(/g) || []).length;

    if (promises > promiseCatches + 1) {
        issues.push({
            id: 'error-3',
            type: 'warning',
            category: 'error-handling',
            title: 'Unhandled Promise rejection',
            description: 'Promises without .catch() or try-catch blocks',
            suggestion: 'Always handle Promise rejections with .catch() or try-catch in async functions',
        });
    }
};

const calculateComplexity = (code: string): number => {
    let complexity = 1;

    // Count decision points
    complexity += (code.match(/\bif\s*\(/g) || []).length;
    complexity += (code.match(/\belse\s+if\s*\(/g) || []).length;
    complexity += (code.match(/\bfor\s*\(/g) || []).length;
    complexity += (code.match(/\bwhile\s*\(/g) || []).length;
    complexity += (code.match(/\bcase\s+/g) || []).length;
    complexity += (code.match(/&&|\|\|/g) || []).length;
    complexity += (code.match(/\?.*:/g) || []).length;

    return complexity;
};

const detectDuplicateCode = (lines: string[]): number => {
    const codeLines = lines
        .map(line => line.trim())
        .filter(line => line.length > 10 && !line.startsWith('//') && !line.startsWith('/*'));

    const lineCount: { [key: string]: number } = {};

    codeLines.forEach(line => {
        lineCount[line] = (lineCount[line] || 0) + 1;
    });

    const duplicateLines = Object.values(lineCount).filter(count => count > 1).reduce((a, b) => a + b, 0);

    return codeLines.length > 0 ? Math.round((duplicateLines / codeLines.length) * 100) : 0;
};

const calculateCommentRatio = (lines: string[]): number => {
    const commentLines = lines.filter(line => {
        const trimmed = line.trim();
        return trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*');
    }).length;

    return lines.length > 0 ? commentLines / lines.length : 0;
};

const calculateQualityScores = (issues: Issue[], linesOfCode: number): any => {
    const errorCount = issues.filter(i => i.type === 'error').length;
    const warningCount = issues.filter(i => i.type === 'warning').length;
    const infoCount = issues.filter(i => i.type === 'info').length;

    const readabilityIssues = issues.filter(i => i.category === 'readability').length;
    const modularityIssues = issues.filter(i => i.category === 'modularity').length;
    const errorHandlingIssues = issues.filter(i => i.category === 'error-handling').length;

    const overall = Math.max(0, 100 - (errorCount * 10) - (warningCount * 5) - (infoCount * 2));
    const readability = Math.max(0, 100 - (readabilityIssues * 8));
    const modularity = Math.max(0, 100 - (modularityIssues * 8));
    const maintainability = Math.max(0, 100 - ((errorCount + warningCount) * 6));
    const errorHandling = Math.max(0, 100 - (errorHandlingIssues * 12));

    return {
        overall: Math.round(overall),
        readability: Math.round(readability),
        modularity: Math.round(modularity),
        maintainability: Math.round(maintainability),
        errorHandling: Math.round(errorHandling),
    };
};

const generateRecommendations = (issues: Issue[], qualityScore: any): string[] => {
    const recommendations: string[] = [];

    if (qualityScore.overall < 60) {
        recommendations.push('Consider a comprehensive refactoring to address critical issues');
    }

    if (qualityScore.readability < 70) {
        recommendations.push('Improve code readability by reducing complexity and adding meaningful comments');
    }

    if (qualityScore.modularity < 70) {
        recommendations.push('Break down large functions and classes into smaller, focused components');
    }

    if (qualityScore.errorHandling < 70) {
        recommendations.push('Implement comprehensive error handling and input validation');
    }

    const bugIssues = issues.filter(i => i.category === 'bug');
    if (bugIssues.length > 0) {
        recommendations.push('Address potential bug patterns identified in the analysis');
    }

    const namingIssues = issues.filter(i => i.category === 'naming');
    if (namingIssues.length > 5) {
        recommendations.push('Establish and follow consistent naming conventions throughout the codebase');
    }

    if (issues.filter(i => i.type === 'error').length > 0) {
        recommendations.push('Fix critical errors before proceeding with feature development');
    }

    if (recommendations.length === 0) {
        recommendations.push('Code quality is good! Continue following best practices');
        recommendations.push('Consider adding more comprehensive unit tests');
        recommendations.push('Document complex algorithms and business logic');
    }

    return recommendations;
};
