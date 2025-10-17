# **App Name**: JavaCodeFix

## Core Features:

- Code Editor: Monaco Editor with Java syntax highlighting, code pasting/uploading, and rule selection (SonarQube-like, Checkstyle, PMD, CPD).
- Static Analysis: Client-side static analysis for detecting code quality issues (unused imports, missing @Override, naming conventions, long methods, duplicated code, magic numbers, empty catch blocks).
- Auto-Fix System: Automatically correct common issues using AST parsing and code transformations. Display original and fixed code side-by-side with highlighted changes.
- Issue Suggestion and Preview: Categorized list of issues with IDs similar to SonarQube/Checkstyle/PMD. Preview fixes on click and apply all/selective fixes.
- Code Comparison & Download: Diff view for code comparison using Monaco's diff editor. Option to copy or download the fixed Java file.
- Theme Toggle: Include light/dark mode.

## Style Guidelines:

- Primary color: Strong orange (#FF7043) to create a vibrant and energetic coding environment.
- Background color: Light-beige (#FAF0E6), visibly of the same hue as the primary color, but heavily desaturated and bright to reduce eye strain.
- Accent color: Yellow-orange (#FFAB40) to create contrast and draw attention to interactive elements.
- Font pairing: 'Space Grotesk' (sans-serif) for headlines and 'Inter' (sans-serif) for body text.
- Code font: 'Source Code Pro' (monospace) for displaying code snippets.
- Use a tab-based layout (Editor | Issues | Auto-Fix | Diff | Settings) for easy navigation and content separation.
- Use recognizable icons to represent code issues and fix actions.