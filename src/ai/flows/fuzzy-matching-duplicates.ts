'use server';

/**
 * @fileOverview A Genkit flow for fuzzy matching duplicates in spreadsheet columns.
 *
 * - fuzzyMatchDuplicates - A function that identifies and returns near-duplicate rows based on fuzzy matching of selected columns.
 * - FuzzyMatchDuplicatesInput - The input type for the fuzzyMatchDuplicates function.
 * - FuzzyMatchDuplicatesOutput - The return type for the fuzzyMatchDuplicates function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { stringSimilarity } from 'string-similarity-js';

const FuzzyMatchDuplicatesInputSchema = z.object({
  selectedColumns: z.array(z.string()).describe('The list of selected columns to analyze for duplicates.'),
  rowData: z.array(z.record(z.string())).describe('The row data from the sheet, as an array of objects.'),
  similarityThreshold: z.number().min(0).max(1).default(0.8).describe('The similarity threshold for fuzzy matching (0-1).'),
});
export type FuzzyMatchDuplicatesInput = z.infer<typeof FuzzyMatchDuplicatesInputSchema>;

const FuzzyMatchDuplicatesOutputSchema = z.array(z.tuple([z.number(), z.number()]))
  .describe('An array of tuples, where each tuple contains the indices of two rows that are considered duplicates.');
export type FuzzyMatchDuplicatesOutput = z.infer<typeof FuzzyMatchDuplicatesOutputSchema>;


export async function fuzzyMatchDuplicates(input: FuzzyMatchDuplicatesInput): Promise<FuzzyMatchDuplicatesOutput> {
  return fuzzyMatchDuplicatesFlow(input);
}

const fuzzyMatchDuplicatesFlow = ai.defineFlow(
  {
    name: 'fuzzyMatchDuplicatesFlow',
    inputSchema: FuzzyMatchDuplicatesInputSchema,
    outputSchema: FuzzyMatchDuplicatesOutputSchema,
  },
  async input => {
    const {selectedColumns, rowData, similarityThreshold} = input;
    const duplicatePairs: [number, number][] = [];

    for (let i = 0; i < rowData.length; i++) {
      for (let j = i + 1; j < rowData.length; j++) {
        let totalSimilarity = 0;
        for (const column of selectedColumns) {
          const string1 = rowData[i][column] ? rowData[i][column] : '';
          const string2 = rowData[j][column] ? rowData[j][column] : '';
          totalSimilarity += stringSimilarity(string1, string2);
        }

        const averageSimilarity = selectedColumns.length > 0 ? totalSimilarity / selectedColumns.length : 0;

        if (averageSimilarity >= similarityThreshold) {
          duplicatePairs.push([i, j]);
        }
      }
    }

    return duplicatePairs;
  }
);
