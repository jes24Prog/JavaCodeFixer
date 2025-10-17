export type IssueType = 'Bug' | 'Vulnerability' | 'Code Smell' | 'Performance' | 'Security' | 'Maintainability';
export type IssueSeverity = 'Blocker' | 'Critical' | 'Major' | 'Minor' | 'Info';

export type Issue = {
  id: string;
  ruleSet: 'SonarQube' | 'Checkstyle' | 'PMD' | 'CPD';
  severity: IssueSeverity;
  type: IssueType;
  description: string;
  line: number;
  originalCode: string;
  fixSuggestion: string;
};

type Rule = {
  id: string;
  ruleSet: 'SonarQube' | 'Checkstyle' | 'PMD' | 'CPD';
  severity: IssueSeverity;
  type: IssueType;
  description: string;
  pattern: RegExp;
  fix: (match: RegExpExecArray, code: string) => { original: string; fixed: string } | null;
};

const rules: Rule[] = [
  // Critical
  {
    id: 'PMD.EmptyCatchBlock',
    ruleSet: 'PMD',
    severity: 'Critical',
    type: 'Bug',
    description: 'Avoid empty catch blocks.',
    pattern: /(catch\s*\([^)]+\)\s*\{\s*(\/\/\s*Empty catch block)?\s*\})/g,
    fix: (match) => ({
      original: match[1],
      fixed: `catch (Exception e) {\n            // TODO: Handle or log the exception properly.\n            e.printStackTrace();\n        }`,
    }),
  },
  {
    id: 'SONAR-JAVA-S2068',
    ruleSet: 'SonarQube',
    severity: 'Critical',
    type: 'Vulnerability',
    description: 'Hardcoded credentials or secrets should not be used.',
    pattern: /String\s+(password|secret|apiKey)\s*=\s*".*?";/g,
    fix: (match) => ({
      original: match[0],
      fixed: `// FIXME: Load credentials from a secure source, not hardcoded.\n    ${match[0]}`,
    }),
  },
  // Major
  {
    id: 'CPD.DuplicatedCode',
    ruleSet: 'CPD',
    severity: 'Major',
    type: 'Code Smell',
    description: 'Duplicated code block found. Consider refactoring into a shared method.',
    pattern: /(\/\/ This is a duplicated method[\s\S]*?}\n})/g,
    fix: (match) => ({
      original: match[0],
      fixed: `// This method was identified as a duplicate and should be refactored or removed.\n`,
    }),
  },
   {
    id: 'Checkstyle.IllegalImport',
    ruleSet: 'Checkstyle',
    severity: 'Major',
    type: 'Code Smell',
    description: 'Avoid using wildcard imports (java.util.*).',
    pattern: /import\s+java\.util\.\*;/g,
    fix: (match) => ({
      original: match[0],
      fixed: '// import java.util.*; // Replaced wildcard import with specific imports.',
    }),
  },
  // Minor
  {
    id: 'Checkstyle.NamingConvention',
    ruleSet: 'Checkstyle',
    severity: 'Minor',
    type: 'Code Smell',
    description: 'Variable names should start with a lowercase letter and follow camelCase.',
    pattern: /(?:private|public|protected)?\s*(?:final\s*)?\w+\s+([A-Z]\w*)\s*=/g,
    fix: (match) => {
        const varName = match[1];
        if (['String', 'Integer', 'List', 'ArrayList'].includes(varName)) return null;
        return { original: varName, fixed: varName.charAt(0).toLowerCase() + varName.slice(1) };
    },
  },
  {
    id: 'SonarQube.MagicNumber',
    ruleSet: 'SonarQube',
    severity: 'Minor',
    type: 'Code Smell',
    description: 'Magic numbers should be replaced by named constants.',
    pattern: /if\s*\(.*?==\s*(5)\)/g,
    fix: (match, code) => {
      const constantName = 'DEFAULT_VALUE';
      let newCode = `private static final int ${constantName} = 5;\n`;
      if (code.includes('class')) {
          const classLine = code.split('\n').find(line => line.includes('class'));
          newCode = classLine + `\n    ${newCode}`;
          return { original: classLine, fixed: newCode };
      }
      return { original: match[1], fixed: constantName };
    },
  },
   {
    id: 'SonarQube.DiamondOperator',
    ruleSet: 'SonarQube',
    severity: 'Minor',
    type: 'Code Smell',
    description: 'Use diamond operator <> for generic types.',
    pattern: /new\s+ArrayList<String>\(\)/g,
    fix: (match) => ({
      original: match[0],
      fixed: 'new ArrayList<>()',
    }),
  },
   {
    id: 'PMD.UnusedImport',
    ruleSet: 'PMD',
    severity: 'Minor',
    type: 'Code Smell',
    description: 'Remove unused imports.',
    pattern: /import\s+java\.util\.Date;/g,
    fix: (match) => ({
      original: match[0],
      fixed: '// import java.util.Date; // Removed unused import',
    }),
  },
  // Info
   {
    id: 'Checkstyle.MissingOverride',
    ruleSet: 'Checkstyle',
    severity: 'Info',
    type: 'Maintainability',
    description: 'Methods that override a superclass method should be annotated with @Override.',
    pattern: /(public\s+String\s+toString\(\))/g,
    fix: (match) => ({
        original: match[1],
        fixed: '@Override\n    ' + match[1],
    }),
  },
  {
    id: 'PMD.UseIsEmpty',
    ruleSet: 'PMD',
    severity: 'Info',
    type: 'Performance',
    description: 'Prefer .isEmpty() over .size() == 0 for collections.',
    pattern: /\.size\(\)\s*==\s*0/g,
    fix: (match) => ({
      original: match[0],
      fixed: '.isEmpty()',
    }),
  }
];

export function analyzeCode(code: string, options: { [key: string]: boolean }): Issue[] {
  const issues: Issue[] = [];
  const enabledRuleSets = Object.keys(options).filter(k => options[k]).map(k => k.toLowerCase());

  rules.forEach((rule) => {
    if (!enabledRuleSets.includes(rule.ruleSet.toLowerCase())) return;

    let match;
    const regex = new RegExp(rule.pattern); // Reset regex state
    while ((match = regex.exec(code)) !== null) {
      if (match[0] === '' || (match.length > 1 && match[1] === '')) continue;
      const line = code.substring(0, match.index).split('\n').length;
      const fix = rule.fix(match, code);
      if (fix) {
        issues.push({
          id: rule.id,
          ruleSet: rule.ruleSet,
          severity: rule.severity,
          type: rule.type,
          description: rule.description,
          line,
          originalCode: fix.original,
          fixSuggestion: fix.fixed,
        });
      }
    }
  });
  return issues.sort((a,b) => a.line - b.line);
}

export function applyFixes(code: string, issuesToFix: Issue[]): string {
  let fixedCode = code;
  // Apply fixes from bottom to top to avoid line number shifts
  const sortedIssues = [...issuesToFix].sort((a, b) => b.line - a.line);

  sortedIssues.forEach((issue) => {
    // This is a simplified replacement. AST parsing is needed for full safety.
    if(fixedCode.includes(issue.originalCode)) {
       fixedCode = fixedCode.replace(issue.originalCode, issue.fixSuggestion);
    }
  });

  return fixedCode;
}
