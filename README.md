# Java Code Fixer

Java Code Fixer is a powerful, in-browser tool designed to automatically detect and fix a wide range of issues in Java code. Built with Next.js and running entirely on the client-side, it provides instant feedback on code quality, security vulnerabilities, and performance bottlenecks without needing a backend server.

The application mimics the functionality of professional static analysis tools like SonarQube, Checkstyle, and PMD, offering a user-friendly interface to help developers write cleaner, more efficient, and more secure Java code.

## ✨ Features

- **Comprehensive Code Analysis**: Detects issues across multiple categories:
  - 🐞 **Bugs**: Null pointer risks, empty catch blocks, resource leaks.
  - 🛡️ **Vulnerabilities**: Hardcoded secrets, SQL injection risks.
  - 👃 **Code Smells**: Duplicated code, long methods, magic numbers.
  - 🚀 **Performance**: Inefficient string concatenation, unnecessary object creation.
  - 🔒 **Security**: Insecure random generators, weak encryption.
  - 🛠️ **Maintainability**: Missing Javadoc, poor naming conventions.

- **Severity-Based Categorization**: Issues are classified by severity (`Blocker`, `Critical`, `Major`, `Minor`, `Info`) to help prioritize fixes.

- **Interactive UI**:
  - **Resizable Layout**: A two-pane view with a code editor on the left and an issue analyzer on the right.
  - **Diff Viewer**: A slide-up panel shows a clear side-by-side comparison of the original and auto-fixed code.
  - **Filtered Views**: Easily filter issues by type (e.g., "Critical", "Bug", "Security").

- **Automated Actions**:
  - **Auto-Fixing**: Apply all suggested fixes with a single click.
  - **Auto-Javadoc**: Generate Javadoc comments for selected classes and methods.

- **Modern Tech Stack**:
  - **100% Client-Side**: All analysis is performed in the browser using TypeScript.
  - **Responsive Design**: A sleek interface built with Tailwind CSS and shadcn/ui.
  - **Light & Dark Mode**: Switch between themes to suit your preference.

## 🚀 How to Use

1.  **Input Code**: Paste your Java code into the editor on the left, or upload a `.java` file using the "Upload" button.
2.  **Run Analysis**: Click the **"Run Analysis"** button in the header. The tool will process the code and display any found issues in the "Analyzer" panel on the right.
3.  **Review Issues**:
    - Browse all issues or filter them by category (e.g., "Bug", "Vulnerability").
    - Each issue card shows its description, severity, and the line number it appears on.
4.  **View Fixes**: If fixes are available, a **Diff Viewer** panel will appear at the bottom, showing the proposed changes.
5.  **Apply Fixes**: Click the **"Apply All Fixes"** button to apply the changes to the code in the editor.
6.  **Generate Javadoc**:
    - Navigate to the **"Auto Javadoc"** tab.
    - Select the code elements you wish to document.
    - Click **"Generate Javadoc"** to see a preview and insert it into your code.
7.  **Download**: Once you're satisfied, click the **"Download"** button to save the fixed code as a new `.java` file.

## 🛠️ Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (with App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **UI Components**: [shadcn/ui](https://ui.shadcn.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **State Management**: React Hooks (`useState`, `useEffect`)

## 📁 Project Structure

```
.
├── src
│   ├── app
│   │   ├── layout.tsx         # Root layout
│   │   └── page.tsx           # Main page component
│   ├── components
│   │   ├── java-code-fixer.tsx  # Core application logic and UI
│   │   ├── layout             # Header component
│   │   └── ui                 # Reusable shadcn/ui components
│   └── lib
│       ├── java-analysis.ts   # The static analysis engine
│       └── utils.ts           # Utility functions
├── public                     # Static assets
└── tailwind.config.ts         # Tailwind CSS configuration
```
