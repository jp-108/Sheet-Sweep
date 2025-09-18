"use client";

import { useState, useEffect, useMemo, useTransition, useRef } from "react";
import * as XLSX from "xlsx";
import {
  fuzzyMatchDuplicates,
  type FuzzyMatchDuplicatesInput,
  type FuzzyMatchDuplicatesOutput,
} from "@/ai/flows/fuzzy-matching-duplicates";
import { sampleData, initialColumns, type Person } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Loader2, Trash2, Search, Sparkles, Upload, Eraser, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

type Row = Record<string, any>;
type Column = { key: string; label: string };

export default function SheetSweep() {
  const [rowData, setRowData] = useState<Row[]>([]);
  const [columns, setColumns] = useState<Column[]>(initialColumns);
  const [selectedMatchColumns, setSelectedMatchColumns] = useState<string[]>([]);
  const [selectedClearColumns, setSelectedClearColumns] = useState<string[]>([]);
  const [similarityThreshold, setSimilarityThreshold] = useState(0.8);
  const [duplicatePairs, setDuplicatePairs] = useState<FuzzyMatchDuplicatesOutput>([]);
  const [isFinding, startFinding] = useTransition();
  const [rowsBeingDeleted, setRowsBeingDeleted] = useState<Set<number>>(new Set());
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    setRowData(sampleData);
    setColumns(initialColumns);
    const storedMatchColumns = localStorage.getItem("sheetSweep_selectedMatchColumns");
    if (storedMatchColumns) {
      try {
        const parsed = JSON.parse(storedMatchColumns);
        if(Array.isArray(parsed)) setSelectedMatchColumns(parsed);
      } catch (e) {
        console.error("Failed to parse selected match columns from localStorage", e);
      }
    } else {
        setSelectedMatchColumns(['first_name', 'last_name', 'company']);
    }

    const storedClearColumns = localStorage.getItem("sheetSweep_selectedClearColumns");
    if (storedClearColumns) {
        try {
            const parsed = JSON.parse(storedClearColumns);
            if(Array.isArray(parsed)) setSelectedClearColumns(parsed);
        } catch (e) {
            console.error("Failed to parse selected clear columns from localStorage", e);
        }
    } else {
        setSelectedClearColumns(['email', 'city']);
    }
    
    const storedThreshold = localStorage.getItem("sheetSweep_similarityThreshold");
    if (storedThreshold) {
      const parsed = parseFloat(storedThreshold);
      if(!isNaN(parsed)) setSimilarityThreshold(parsed);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("sheetSweep_selectedMatchColumns", JSON.stringify(selectedMatchColumns));
  }, [selectedMatchColumns]);

  useEffect(() => {
    localStorage.setItem("sheetSweep_selectedClearColumns", JSON.stringify(selectedClearColumns));
  }, [selectedClearColumns]);

  useEffect(() => {
    localStorage.setItem("sheetSweep_similarityThreshold", similarityThreshold.toString());
  }, [similarityThreshold]);

  const { duplicateRowIndices, uniqueDuplicates } = useMemo(() => {
    const indices = new Set<number>();
    const uniques = new Set<number>();
    const disjointSet = new Map<number, number>();

    const find = (i: number) => {
      if (!disjointSet.has(i)) disjointSet.set(i, i);
      if (disjointSet.get(i) === i) return i;
      disjointSet.set(i, find(disjointSet.get(i)!));
      return disjointSet.get(i)!;
    };

    const union = (i: number, j: number) => {
      const rootI = find(i);
      const rootJ = find(j);
      if (rootI !== rootJ) {
        // Always merge to the smaller index to keep it as the original
        if (rootI < rootJ) {
          disjointSet.set(rootJ, rootI);
        } else {
          disjointSet.set(rootI, rootJ);
        }
      }
    };

    duplicatePairs.forEach(([i, j]) => union(i, j));

    const groups = new Map<number, number[]>();
    rowData.forEach((_, index) => {
      const root = find(index);
      if (!groups.has(root)) {
        groups.set(root, []);
      }
      groups.get(root)!.push(index);
    });

    groups.forEach((group) => {
      if (group.length > 1) {
        group.sort((a, b) => a - b);
        const [first, ...rest] = group;
        // Don't add the first item to any set, it's the original.
        rest.forEach(item => {
          indices.add(item);
          uniques.add(item);
        });
      }
    });
    
    // Highlight all items in a duplicate group, including the original
    const allGroupedIndices = new Set<number>();
    groups.forEach((group) => {
        if (group.length > 1) {
            group.forEach(idx => allGroupedIndices.add(idx));
        }
    });

    return { duplicateRowIndices: allGroupedIndices, uniqueDuplicates: uniques };
  }, [duplicatePairs, rowData]);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = e.target?.result;
          const workbook = XLSX.read(data, { type: 'array' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const json: Row[] = XLSX.utils.sheet_to_json(worksheet, { cellDates: true, raw: true, dateNF: "yyyy-mm-dd" });
  console.log(json)          
          if (json.length > 0) {
            const newColumns = Object.keys(json[0]).map(key => ({ key, label: key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) }));
            setColumns(newColumns);
            setRowData(json.map((row, index) => ({...row, id: row.id ?? `gen-${index}`})));
            setSelectedMatchColumns(newColumns.length > 2 ? [newColumns[0].key, newColumns[1].key] : [newColumns[0].key]);
            setSelectedClearColumns([]);
            setDuplicatePairs([]);
            toast({
              title: "Sheet Loaded",
              description: `Loaded ${json.length} rows and ${newColumns.length} columns.`,
            });
          } else {
            throw new Error("Sheet is empty.");
          }
        } catch (error) {
          console.error("Error processing file:", error);
          toast({
            variant: "destructive",
            title: "File Error",
            description: "Could not process the uploaded file. Please check the format.",
          });
        }
      };
      reader.readAsArrayBuffer(file);
    }
    // Reset file input to allow uploading the same file again
    if(fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleFindDuplicates = () => {
    if (selectedMatchColumns.length === 0) {
      toast({
        variant: "destructive",
        title: "No columns selected",
        description: "Please select at least one column to analyze.",
      });
      return;
    }

    startFinding(async () => {
      try {
        const input: FuzzyMatchDuplicatesInput = {
          rowData: rowData.map((row) =>
            Object.fromEntries(Object.entries(row).map(([k, v]) => [k, String(v ?? '')]))
          ),
          selectedColumns: selectedMatchColumns,
          similarityThreshold,
        };
        const result = await fuzzyMatchDuplicates(input);
        setDuplicatePairs(result);
        
        const newUniqueDuplicates = new Set();
        const groups = new Map();
        
        const find = (i: number, disjointSet: Map<number, number>) => {
            if (!disjointSet.has(i)) disjointSet.set(i, i);
            if (disjointSet.get(i) === i) return i;
            disjointSet.set(i, find(disjointSet.get(i)!, disjointSet));
            return disjointSet.get(i)!;
        };
        
        const union = (i: number, j: number, disjointSet: Map<number, number>) => {
            const rootI = find(i, disjointSet);
            const rootJ = find(j, disjointSet);
            if (rootI !== rootJ) {
                if (rootI < rootJ) disjointSet.set(rootJ, rootI);
                else disjointSet.set(rootI, rootJ);
            }
        };

        const disjointSet = new Map();
        result.forEach(([i, j]) => union(i, j, disjointSet));
        
        rowData.forEach((_, index) => {
            const root = find(index, disjointSet);
            if (!groups.has(root)) groups.set(root, []);
            groups.get(root)!.push(index);
        });

        groups.forEach((group) => {
            if (group.length > 1) {
                group.sort((a, b) => a - b);
                const [, ...rest] = group;
                rest.forEach(item => newUniqueDuplicates.add(item));
            }
        });

        toast({
            title: "Analysis Complete",
            description: `Found ${newUniqueDuplicates.size} duplicate rows.`,
        });

      } catch (error) {
        console.error("Error finding duplicates:", error);
        toast({
          variant: "destructive",
          title: "An error occurred",
          description: "Could not perform duplicate detection. Please try again.",
        });
      }
    });
  };

  const handleClearDuplicates = () => {
    if (selectedClearColumns.length === 0) {
      toast({
        variant: "destructive",
        title: "No Columns to Clear",
        description: "Please select at least one column to clear.",
      });
      return;
    }

    const indicesToClear = Array.from(uniqueDuplicates);
    setRowData(prevData =>
      prevData.map((row, index) => {
        if (indicesToClear.includes(index)) {
          const newRow = { ...row };
          selectedClearColumns.forEach(col => {
            newRow[col] = '';
          });
          return newRow;
        }
        return row;
      })
    );
    setDuplicatePairs([]);
    toast({
        title: "Duplicates Cleared",
        description: `Cleared cells in ${indicesToClear.length} rows.`,
    });
  };

  const handleRemoveDuplicates = () => {
    const indicesToRemove = uniqueDuplicates;
    setRowsBeingDeleted(indicesToRemove);
    
    setTimeout(() => {
        setRowData(prevData => prevData.filter((_, index) => !indicesToRemove.has(index)));
        setDuplicatePairs([]);
        setRowsBeingDeleted(new Set());
        toast({
            title: "Duplicates Removed",
            description: `${indicesToRemove.size} rows have been deleted.`,
        });
    }, 500);
  };

  const handleDownloadSheet = () => {
    try {
      // Create a new array of rows, removing the 'id' field
      const exportData = rowData.map(row => {
        const { id, ...rest } = row;
        return rest;
      });

      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");
      XLSX.writeFile(workbook, "modified_sheet.xlsx");
      toast({
        title: "Download Started",
        description: "Your modified sheet is being downloaded.",
      });
    } catch (error) {
      console.error("Error downloading sheet:", error);
      toast({
        variant: "destructive",
        title: "Download Error",
        description: "Could not create the sheet for download.",
      });
    }
  };

  const handleToggleColumn = (columnKey: string, type: 'match' | 'clear') => {
    const setter = type === 'match' ? setSelectedMatchColumns : setSelectedClearColumns;
    setter((prev) =>
      prev.includes(columnKey)
        ? prev.filter((key) => key !== columnKey)
        : [...prev, columnKey]
    );
  };
  
  return (
    <div className="grid h-full grid-cols-1 gap-6 p-4 md:p-6 lg:grid-cols-4">
      <div className="lg:col-span-1">
        <Card className="sticky top-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-accent"/>
              Control Panel
            </CardTitle>
            <CardDescription>Configure and start the duplicate detection process.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
             <div className="flex flex-col gap-3">
               <Button onClick={() => fileInputRef.current?.click()} className="w-full">
                <Upload className="w-4 h-4 mr-2" />
                Upload Sheet
               </Button>
               <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                className="hidden"
                accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
              />
              <Button onClick={handleDownloadSheet} variant="outline" disabled={rowData.length === 0}>
                <Download className="w-4 h-4 mr-2" />
                Download Sheet
              </Button>
            </div>
            
            <div className="space-y-3">
              <Label className="font-semibold">1. Select Columns to Match</Label>
              <div className="grid grid-cols-2 gap-2 p-3 border rounded-md bg-background/50 max-h-40 overflow-y-auto">
                {columns.filter(c => c.key !== 'id').map((col) => (
                  <div key={col.key} className="flex items-center gap-2">
                    <Checkbox
                      id={`match-${col.key}`}
                      checked={selectedMatchColumns.includes(col.key)}
                      onCheckedChange={() => handleToggleColumn(col.key, 'match')}
                    />
                    <Label htmlFor={`match-${col.key}`} className="text-sm font-normal cursor-pointer">
                      {col.label}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <Label htmlFor="similarity" className="font-semibold">2. Set Similarity</Label>
              <div className="flex items-center gap-4">
                <Slider
                  id="similarity"
                  min={0.5}
                  max={1}
                  step={0.05}
                  value={[similarityThreshold]}
                  onValueChange={(value) => setSimilarityThreshold(value[0])}
                />
                <span className="w-16 text-sm font-medium text-right text-muted-foreground">{similarityThreshold.toFixed(2)}</span>
              </div>
            </div>

            <div className="space-y-3">
              <Label className="font-semibold">3. Select Columns to Clear</Label>
              <div className="grid grid-cols-2 gap-2 p-3 border rounded-md bg-background/50 max-h-40 overflow-y-auto">
                {columns.filter(c => c.key !== 'id').map((col) => (
                  <div key={col.key} className="flex items-center gap-2">
                    <Checkbox
                      id={`clear-${col.key}`}
                      checked={selectedClearColumns.includes(col.key)}
                      onCheckedChange={() => handleToggleColumn(col.key, 'clear')}
                    />
                    <Label htmlFor={`clear-${col.key}`} className="text-sm font-normal cursor-pointer">
                      {col.label}
                    </Label>
                  </div>
                ))}
              </div>
            </div>


            <div className="space-y-4">
              <Label className="font-semibold">4. Take Action</Label>
              <div className="flex flex-col gap-3">
                <Button onClick={handleFindDuplicates} disabled={isFinding}>
                  {isFinding ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Search className="w-4 h-4 mr-2" />
                  )}
                  Find Duplicates
                </Button>

                <Button onClick={handleClearDuplicates} variant="outline" disabled={uniqueDuplicates.size === 0 || isFinding || selectedClearColumns.length === 0}>
                  <Eraser className="w-4 h-4 mr-2" />
                  Clear Duplicates ({uniqueDuplicates.size})
                </Button>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" disabled={uniqueDuplicates.size === 0 || isFinding}>
                      <Trash2 className="w-4 h-4 mr-2" />
                      Remove Duplicates ({uniqueDuplicates.size})
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently remove {uniqueDuplicates.size} duplicate rows. This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleRemoveDuplicates}>
                        Confirm Removal
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="lg:col-span-3">
        <Card className="h-full">
            <CardHeader>
                <CardTitle>Spreadsheet Data</CardTitle>
                <CardDescription>
                  {rowData.length} rows currently in the sheet. {uniqueDuplicates.size > 0 ? `${uniqueDuplicates.size} duplicates highlighted.` : ""}
                </CardDescription>
            </CardHeader>
            <CardContent className="h-[calc(100vh-17rem)] overflow-auto">
                <Table>
                <TableHeader className="sticky top-0 bg-card/80 backdrop-blur-sm">
                    <TableRow>
                    {columns.map((col) => (
                        <TableHead key={col.key} className={cn(selectedMatchColumns.includes(col.key) && 'text-accent font-bold')}>{col.label}</TableHead>
                    ))}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {rowData.map((row, index) => (
                    <TableRow 
                        key={row.id ?? index} 
                        data-deleting={rowsBeingDeleted.has(index)}
                        className={cn(
                            "transition-colors duration-300",
                            duplicateRowIndices.has(index) && !rowsBeingDeleted.has(index) ? (uniqueDuplicates.has(index) ? "bg-destructive/10 hover:bg-destructive/20" : "bg-green-500/10") : "",
                            "data-[deleting=true]:animate-out data-[deleting=true]:fade-out data-[deleting=true]:scale-y-0"
                        )}
                    >
                        {columns.map((col) => (
                          <TableCell key={col.key}>
                            {row[col.key] instanceof Date
                              ? row[col.key].toLocaleDateString()
                              : row[col.key] === null || row[col.key] === undefined ? '' : String(row[col.key])}
                          </TableCell>
                        ))}
                    </TableRow>
                    ))}
                    {rowData.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={columns.length} className="h-24 text-center">
                          No data to display. Upload a sheet to get started.
                        </TableCell>
                      </TableRow>
                    )}
                </TableBody>
                </Table>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
