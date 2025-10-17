

"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  analyzeCode,
  applyFixes,
  type Issue,
  type IssueType,
  type IssueSeverity,
} from "@/lib/java-analysis";
import {
  Play,
  Upload,
  Copy,
  Download,
  Code,
  AlertTriangle,
  FileCheck2,
  Loader2,
  Sparkles,
  Bug,
  Siren,
  FlaskConical,
  Shield,
  Gauge,
  BookText,
  FileSignature,
  ClipboardCopy,
  FileJson
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Header } from "@/components/layout/header";
import { Checkbox } from "@/components/ui/checkbox";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetDescription, SheetFooter } from "@/components/ui/sheet";

const DEFAULT_JAVA_CODE = `import java.util.ArrayList;
import java.util.List;
import java.util.*; // Major: Wildcard import
import java.util.Date; // Minor: Unused import

public class sample {
    int A = 5; // Minor: Magic number & Naming convention
    String Password = "password123"; // Critical: Hardcoded secret

    public void test() {
        List<String> list = new ArrayList<String>(); // Minor: Use diamond operator
        if (list.size() == 0) { // Info: Use isEmpty()
            System.out.println("List is empty");
        }
        
        try {
            if (A == 5) { // Minor: Magic number
                System.out.println("Hello");
            }
        } catch (Exception e) {
            // Critical: Empty catch block
        }
    }

    // Major: This is a duplicated method
    public void anotherTest() {
        try {
            List<String> list = new ArrayList<String>();
            if (A == 5) {
                System.out.println("Hello");
            }
        } catch (Exception e) {
            
        }
    }

    public String toString() { // Info: Missing @Override
        return "Sample Class";
    }
}
`;

type CategoryTab = "All" | IssueType;
const issueTypes: IssueType[] = [
  "Bug",
  "Vulnerability",
  "Code Smell",
  "Security",
  "Performance",
];

const severityColors: Record<IssueSeverity, string> = {
  Blocker: "bg-red-600 dark:bg-red-500",
  Critical: "bg-red-500 dark:bg-red-400",
  Major: "bg-orange-500 dark:bg-orange-400",
  Minor: "bg-yellow-500 dark:bg-yellow-400",
  Info: "bg-blue-500 dark:bg-blue-400",
};

const typeInfo: Record<IssueType, { icon: React.ElementType, color: string }> = {
  "Bug": { icon: Bug, color: "text-red-500" },
  "Vulnerability": { icon: Siren, color: "text-orange-500" },
  "Code Smell": { icon: FlaskConical, color: "text-purple-500" },
  "Security": { icon: Shield, color: "text-blue-500" },
  "Performance": { icon: Gauge, color: "text-green-500" },
  "Maintainability": { icon: Code, color: "text-gray-500" },
}

const mockJavadocItems = [
    { name: 'sample', type: 'Class', selected: true },
    { name: 'A', type: 'Field', selected: false },
    { name: 'Password', type: 'Field', selected: false },
    { name: 'test()', type: 'Method', selected: true },
    { name: 'anotherTest()', type: 'Method', selected: true },
    { name: 'toString()', type: 'Method', selected: true },
]

const MOCK_JAVADOC = `/**
 * A sample class to demonstrate Java analysis features.
 * This class contains various issues that can be detected.
 */
 
 /**
  * Runs a test process.
  * This method demonstrates several code smells and potential bugs.
  */
  
/**
 * Another test method, likely duplicated.
 * This is an example of code that could be refactored.
 * @return void
 */

/**
 * Returns a string representation of the object.
 * 
 * @return A string representing the sample class.
 */`;

export function JavaCodeFixer() {
  const [code, setCode] = useState(DEFAULT_JAVA_CODE);
  const [fixedCode, setFixedCode] = useState("");
  const [issues, setIssues] = useState<Issue[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeIssueTab, setActiveIssueTab] = useState<CategoryTab>("All");
  const [mainTab, setMainTab] = useState("issues");
  const [isDiffPanelOpen, setIsDiffPanelOpen] = useState(false);
  const [javadocItems, setJavadocItems] = useState(mockJavadocItems);

  useEffect(() => {
    setHasMounted(true);
    const savedCode = localStorage.getItem("java-code-fixer-code");
    if (savedCode) {
      setCode(savedCode);
    }
  }, []);

  useEffect(() => {
    if (hasMounted) {
      localStorage.setItem("java-code-fixer-code", code);
    }
  }, [code, hasMounted]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.name.endsWith(".java")) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setCode(e.target?.result as string);
      };
      reader.readAsText(file);
    } else {
      alert("Please upload a .java file.");
    }
  };

  const runAnalysis = () => {
    setIsLoading(true);
    setTimeout(() => {
      const foundIssues = analyzeCode(code, {
        sonarqube: true,
        checkstyle: true,
        pmd: true,
        cpd: true,
      });
      setIssues(foundIssues);
      const allFixesApplied = applyFixes(code, foundIssues);
      setFixedCode(allFixesApplied);
      setIsLoading(false);
      setMainTab("issues");
      if (foundIssues.length > 0) {
        setIsDiffPanelOpen(true);
      }
    }, 500);
  };

  const downloadFixedCode = () => {
    const blob = new Blob([fixedCode], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "FixedCode.java";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  
  const handleInsertJavadoc = () => {
    setCode(MOCK_JAVADOC + '\n\n' + code);
  };

  if (!hasMounted) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }
  
  const getFilteredIssues = (tab: CategoryTab) => {
    return tab === "All" ? issues : issues.filter(i => i.type === tab);
  }
  
  const oldLines = code.split("\n");
  const newLines = fixedCode.split("\n");

  const renderIssueList = (filteredIssues: Issue[]) => (
    <ScrollArea className="h-full">
      {filteredIssues.length > 0 ? (
          <div className="space-y-2 pr-4">
              {filteredIssues.map((issue, index) => {
                  const TypeIcon = typeInfo[issue.type]?.icon || Code;
                  return (
                  <Card key={index} className="hover:bg-muted/50">
                      <CardContent className="p-3">
                          <div className="flex items-start gap-3">
                              <div className={cn("mt-1 w-2 h-2 rounded-full flex-shrink-0", severityColors[issue.severity])} />
                              <div className="flex-1">
                                  <div className="flex items-center justify-between">
                                      <p className="font-semibold text-sm">{issue.description}</p>
                                      <Badge variant="outline" className="text-xs">L{issue.line}</Badge>
                                  </div>
                                  <div className="flex items-center flex-wrap gap-2 text-xs text-muted-foreground mt-1">
                                      <Badge variant="secondary" className={cn(typeInfo[issue.type]?.color, "border-current bg-opacity-10")}>
                                          <TypeIcon className="w-3 h-3 mr-1" />
                                          {issue.type}
                                      </Badge>
                                      <span className="font-mono">{issue.id}</span>
                                      <Badge variant={issue.severity === 'Critical' || issue.severity === 'Blocker' ? 'destructive' : 'outline'}>{issue.severity}</Badge>
                                  </div>
                                  <Button size="sm" variant="ghost" className="mt-2 h-7" disabled><Sparkles className="mr-1 h-3 w-3" /> Show Fix</Button>
                              </div>
                          </div>
                      </CardContent>
                  </Card>
              )})}
          </div>
      ) : (
          <div className="flex items-center justify-center h-full">
              <Alert className="w-auto">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>No Issues Found</AlertTitle>
              <AlertDescription>
                  Run an analysis to find issues.
              </AlertDescription>
              </Alert>
          </div>
      )}
    </ScrollArea>
  );

  return (
    <div className="flex flex-col h-screen bg-background font-body">
      <Header
        onRunAnalysis={runAnalysis}
        onDownload={downloadFixedCode}
        isLoading={isLoading}
        hasFixes={fixedCode !== "" && fixedCode !== code}
      />
      <main className="flex-1 overflow-hidden">
        <ResizablePanelGroup direction="vertical" className="h-full">
          <ResizablePanel defaultSize={isDiffPanelOpen ? 65 : 100}>
            <ResizablePanelGroup direction="horizontal" className="h-full">
              <ResizablePanel defaultSize={60}>
                <div className="flex flex-col h-full p-4">
                  <div className="flex items-center justify-between mb-2">
                     <h2 className="text-lg font-headline">Code Editor</h2>
                     <div className="flex gap-2">
                        <Button size="sm" onClick={() => fileInputRef.current?.click()} variant="outline"><Upload className="mr-2 h-4 w-4" /> Upload</Button>
                        <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept=".java" />
                        <Button size="sm" onClick={() => navigator.clipboard.writeText(code)} variant="outline"><Copy className="mr-2 h-4 w-4" /> Copy</Button>
                     </div>
                  </div>
                  <div className="flex-1 relative">
                    <Textarea
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      className="font-code text-sm h-full w-full absolute top-0 left-0 resize-none"
                      placeholder="Paste or upload Java code here..."
                    />
                  </div>
                </div>
              </ResizablePanel>
              <ResizableHandle withHandle />
              <ResizablePanel defaultSize={40}>
                <Tabs value={mainTab} onValueChange={setMainTab} className="h-full flex flex-col p-4 overflow-hidden">
                    <div className="flex items-center justify-between mb-2">
                        <h2 className="text-lg font-headline">Analyzer</h2>
                        <TabsList className="grid grid-cols-2">
                            <TabsTrigger value="issues"><Bug className="w-4 h-4 mr-2"/>Issues</TabsTrigger>
                            <TabsTrigger value="javadoc"><BookText className="w-4 h-4 mr-2"/>Auto Javadoc</TabsTrigger>
                        </TabsList>
                    </div>

                    <TabsContent value="issues" className="flex-1 overflow-y-auto">
                      <Tabs value={activeIssueTab} onValueChange={(v) => setActiveIssueTab(v as CategoryTab)} className="w-full flex-1 flex flex-col overflow-hidden">
                        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 md:grid-cols-6 mb-2">
                            <TabsTrigger value="All">All ({issues.length})</TabsTrigger>
                            {issueTypes.map(type => (
                                <TabsTrigger key={type} value={type}>{type} ({getFilteredIssues(type).length})</TabsTrigger>
                            ))}
                        </TabsList>
                        <TabsContent value="All" className="flex-1 overflow-y-auto mt-0">
                           {renderIssueList(getFilteredIssues("All"))}
                        </TabsContent>
                        {issueTypes.map(type => (
                            <TabsContent key={`${type}-content`} value={type} className="flex-1 overflow-y-auto mt-0">
                                {renderIssueList(getFilteredIssues(type))}
                            </TabsContent>
                        ))}
                      </Tabs>
                    </TabsContent>

                    <TabsContent value="javadoc" className="flex-1 overflow-y-auto">
                       <Sheet>
                          <div className="flex flex-col h-full">
                            <div className="flex items-center justify-between mb-4">
                              <p className="text-sm text-muted-foreground">Select elements to generate Javadoc for.</p>
                              <SheetTrigger asChild>
                                <Button size="sm"><FileSignature className="w-4 h-4 mr-2" />Generate Javadoc</Button>
                              </SheetTrigger>
                            </div>
                            <ScrollArea className="flex-1 pr-4">
                                <div className="space-y-2">
                                    {javadocItems.map((item, index) => (
                                      <Card key={index}>
                                        <CardContent className="p-3 flex items-center justify-between">
                                          <div className="flex items-center gap-3">
                                              <Checkbox
                                                  checked={item.selected}
                                                  onCheckedChange={(checked) => {
                                                      const newItems = [...javadocItems];
                                                      newItems[index].selected = !!checked;
                                                      setJavadocItems(newItems);
                                                  }}
                                                  id={`javadoc-${index}`}
                                              />
                                              <div>
                                                <label htmlFor={`javadoc-${index}`} className="font-mono text-sm font-semibold">{item.name}</label>
                                                <p className="text-xs text-muted-foreground">{item.type}</p>
                                              </div>
                                          </div>
                                          <Badge variant="outline">{item.type}</Badge>
                                        </CardContent>
                                      </Card>
                                    ))}
                                </div>
                            </ScrollArea>
                          </div>

                          <SheetContent className="sm:max-w-xl">
                            <SheetHeader>
                              <SheetTitle>Javadoc Preview</SheetTitle>
                              <SheetDescription>
                                Review the generated Javadoc. You can edit it here before applying.
                              </SheetDescription>
                            </SheetHeader>
                            <div className="my-4">
                                <div className="bg-muted rounded-md p-4 font-code text-sm overflow-x-auto">
                                    <pre><code>{MOCK_JAVADOC}</code></pre>
                                </div>
                            </div>
                            <SheetFooter className="gap-2 sm:justify-between">
                                <Button variant="outline" onClick={handleInsertJavadoc}><FileJson className="mr-2 h-4 w-4"/>Insert Above Code</Button>
                                <Button variant="secondary" onClick={() => navigator.clipboard.writeText(MOCK_JAVADOC)}><ClipboardCopy className="mr-2 h-4 w-4"/>Copy to Clipboard</Button>
                            </SheetFooter>
                          </SheetContent>
                       </Sheet>
                    </TabsContent>
                </Tabs>
              </ResizablePanel>
            </ResizablePanelGroup>
          </ResizablePanel>
          {isDiffPanelOpen && (
            <>
              <ResizableHandle withHandle />
              <ResizablePanel defaultSize={35} minSize={15}>
                <div className="flex flex-col h-full p-4">
                    <div className="flex items-center justify-between mb-2">
                         <h2 className="text-lg font-headline">Diff Viewer</h2>
                         <div>
                            <Button onClick={() => setCode(fixedCode)} variant="secondary" size="sm" className="mr-2"><FileCheck2 className="mr-2 h-4 w-4" /> Apply All Fixes</Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setIsDiffPanelOpen(false)}>
                                <span className="sr-only">Close</span>
                                X
                            </Button>
                         </div>
                    </div>
                    {fixedCode && fixedCode !== code ? (
                         <ResizablePanelGroup direction="horizontal" className="flex-1">
                            <ResizablePanel>
                                <div className="pr-2 h-full flex flex-col">
                                    <h3 className="font-semibold mb-1">Original Code</h3>
                                    <ScrollArea className="bg-muted/30 p-2 rounded-md h-full font-code text-xs relative">
                                        {oldLines.map((line, i) => {
                                            const isDifferent = line !== newLines[i] && newLines[i] !== undefined;
                                            return (
                                                <div key={`old-${i}`} className={cn("flex", isDifferent ? 'bg-destructive/10' : '')}>
                                                <span className="w-8 text-right pr-2 text-muted-foreground select-none">{i+1}</span>
                                                <pre className="whitespace-pre-wrap flex-1">{line}</pre>
                                                </div>
                                            )
                                        })}
                                    </ScrollArea>
                                </div>
                            </ResizablePanel>
                             <ResizableHandle withHandle />
                            <ResizablePanel>
                                <div className="pl-2 h-full flex flex-col">
                                    <h3 className="font-semibold mb-1">Auto-Fixed Code</h3>
                                    <ScrollArea className="bg-muted/30 p-2 rounded-md h-full font-code text-xs relative">
                                        {newLines.map((line, i) => {
                                            const isDifferent = line !== oldLines[i] && oldLines[i] !== undefined;
                                            return (
                                            <div key={`new-${i}`} className={cn("flex", isDifferent ? 'bg-accent/20' : '')}>
                                                <span className="w-8 text-right pr-2 text-muted-foreground select-none">{i+1}</span>
                                                <pre className="whitespace-pre-wrap flex-1">{line}</pre>
                                            </div>
                                            )
                                        })}
                                    </ScrollArea>
                                </div>
                            </ResizablePanel>
                         </ResizablePanelGroup>
                    ) : (
                        <div className="flex-1 flex items-center justify-center">
                            <Alert>
                                <AlertTriangle className="h-4 w-4" />
                                <AlertTitle>Nothing to fix!</AlertTitle>
                                <AlertDescription>
                                    Run an analysis to see the auto-fixed code here.
                                </AlertDescription>
                            </Alert>
                        </div>
                    )}
                </div>
              </ResizablePanel>
            </>
          )}
        </ResizablePanelGroup>
      </main>
    </div>
  );
}
