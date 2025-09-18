# SheetSweep - Remove Duplicates from Excel Sheets

SheetSweep is a powerful web application designed to help you easily find and remove duplicate rows from Excel sheets and CSV files. Using advanced fuzzy matching algorithms, SheetSweep identifies near-duplicate entries based on selected columns and similarity thresholds, allowing you to clean your data efficiently.

---

## Features

- Upload Excel (.xlsx) or CSV files and view the data in a spreadsheet-like interface.
- Select specific columns to analyze for duplicates using fuzzy matching.
- Adjust similarity threshold to control the sensitivity of duplicate detection.
- Highlight duplicate rows and differentiate original vs duplicates.
- Clear duplicate values in selected columns without deleting rows.
- Permanently remove duplicate rows with confirmation.
- Download the cleaned and modified sheet for further use.
- Persistent user settings for selected columns and similarity threshold.
- Responsive and user-friendly interface built with React and Tailwind CSS.

---

## Installation

To run SheetSweep locally, ensure you have [Node.js](https://nodejs.org/) installed, then follow these steps:

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd <repository-folder>
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to:
   ```
   http://localhost:9002
   ```

---

## Usage

1. Click the **Upload Sheet** button to select an Excel or CSV file from your computer.
2. The sheet data will be displayed in a table with columns and rows.
3. Select the columns you want to use for duplicate detection under **Select Columns to Match**.
4. Adjust the similarity slider to set how closely rows must match to be considered duplicates.
5. Select columns to clear duplicate values under **Select Columns to Clear**.
6. Click **Find Duplicates** to analyze the sheet and highlight duplicates.
7. Use **Clear Duplicates** to clear duplicate values in the selected columns without deleting rows.
8. Use **Remove Duplicates** to permanently delete duplicate rows (with confirmation).
9. Click **Download Sheet** to save the cleaned sheet as a new Excel file.

---

## How It Works

SheetSweep uses a fuzzy matching algorithm to compare rows based on the selected columns. It calculates a similarity score between text values in each column and identifies pairs of rows that exceed the similarity threshold. Duplicate groups are formed, and the app highlights these duplicates for easy review.

You can choose to clear duplicate values in specific columns or remove entire duplicate rows. The app uses the `xlsx` library to read and write Excel files, and the fuzzy matching logic is implemented in the AI flow `fuzzy-matching-duplicates.ts`.

---

## Technologies Used

- React with TypeScript
- Next.js framework
- Tailwind CSS for styling
- xlsx library for Excel file handling
- Genkit AI flows for fuzzy matching duplicates
- Radix UI components for accessible UI elements
- Lucide React icons

---

## Contributing

Contributions are welcome! Please open issues or pull requests for bug fixes, features, or improvements.

---

## License

This project is licensed under the MIT License.
