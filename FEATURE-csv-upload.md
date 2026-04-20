# CSV upload — product spec (Homepage calculator)

---

Add a CSV upload feature to the existing Homepage calculator. The upload is an alternative input method — users can either fill the form manually OR upload a CSV file. Both paths lead to the same Dashboard page.

**Install dependency:** `npm install papaparse @types/papaparse`

---

## Feature: CSV Upload on Homepage

### Where It Goes

Inside the existing Calculator Card (`Calculator.tsx`), add a toggle at the top of the card:

```
Two tab pills side by side, centered, above all fields:
[ Fill manually ]  [ Upload CSV ]
```

Pill style: `px-5 py-1.5 rounded-full text-sm cursor-pointer transition-colors duration-200`

Active pill: `bg-[var(--text-primary)] text-[var(--bg)]`

Inactive pill: `bg-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]`

When `Fill manually` is active: show the existing 3 fields + button as-is.

When `Upload CSV` is active: hide the 3 fields, show the Upload UI instead.

---

## Upload UI (shown when "Upload CSV" tab is active)

### Step 1: Drop Zone

```
border: 2px dashed var(--border)
border-radius: var(--radius-card)
padding: 48px 32px
text-align: center
background: transparent
cursor: pointer
hover: border-color var(--accent), background var(--accent-light)
transition: all 200ms
```

Inside the drop zone (top to bottom):

- Icon: a simple SVG upload arrow, `w-8 h-8 text-[var(--text-muted)] mx-auto mb-4`
- Text: `"Drop your CSV file here"` — `text-sm text-[var(--text-secondary)]`
- Subtext: `"or click to browse"` — `text-xs text-[var(--text-muted)] mt-1`
- Below subtext: `"Download template"` — `text-xs text-[var(--accent)] underline underline-offset-2 cursor-pointer mt-3`

The entire drop zone is clickable and triggers a hidden `<input type="file" accept=".csv" />`.

Also support drag-and-drop: `onDragOver`, `onDrop` events on the div.

### Step 2: Download Template Button

When user clicks `"Download template"`, generate and download a CSV file with this exact content:

```
Product Name,Monthly Returns,Avg Price,Category
Velvet Finish Mascara,120,28,Makeup
Radiance Glow Serum,85,52,Skincare
Hydrating Night Cream,60,38,Skincare
Long-Lasting Lipstick,95,22,Makeup
Repair Shampoo,40,18,Haircare
```

Use this JavaScript to trigger the download:

```typescript
const blob = new Blob([csvContent], { type: 'text/csv' });
const url = URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url;
a.download = 'cirqlo_template.csv';
a.click();
URL.revokeObjectURL(url);
```

### Step 3: Parse and Preview

When a CSV file is dropped or selected, parse it immediately using PapaParse:

```typescript
import Papa from 'papaparse';

Papa.parse(file, {
  header: true,
  skipEmptyLines: true,
  complete: (results) => {
    // Extract aggregated values from rows
  }
});
```

**Extraction logic from parsed rows:**

```typescript
const rows = results.data as Array<{
  'Product Name': string;
  'Monthly Returns': string;
  'Avg Price': string;
  'Category': string;
}>;

const brandName = file.name.replace('.csv', '').replace(/_/g, ' ');
const totalQty = rows.reduce((sum, row) => sum + parseInt(row['Monthly Returns'] || '0'), 0);
const avgPrice = rows.reduce((sum, row) => sum + parseFloat(row['Avg Price'] || '0'), 0) / rows.length;
```

After parsing, show a **Preview Panel** replacing the drop zone. Do not navigate yet.

---

## Preview Panel (shown after successful parse)

```
background: var(--bg-card)
border: 1px solid var(--border)
border-radius: var(--radius-card)
padding: 24px 28px
```

Content (top to bottom):

**Header row:**

```
Left: checkmark icon (✓) in var(--accent) + "File uploaded successfully" text-sm font-medium
Right: "Change file" text-xs text-muted underline cursor-pointer
```

Clicking "Change file" resets back to the drop zone.

**Parsed summary table — 3 rows:**

```
Brand name        [value from filename]
Monthly returns   [totalQty] units
Avg price         $[avgPrice.toFixed(2)]
```

Each row:

```
display: flex justify-between
padding: 10px 0
border-bottom: 1px solid var(--border)  (last row: no border)
label: text-xs uppercase tracking-[1px] text-muted
value: text-sm font-medium text-primary
```

**Row count note** below the table:

```
text-xs text-muted italic mt-3
text: "Parsed from {rows.length} product rows"
```

**Confirm button** at the bottom:

```
Same style as the existing "See My Dashboard" button
text: "Confirm and See Dashboard"
width: w-full
margin-top: 20px
```

On click: navigate to `/dashboard?brand=BRANDNAME&qty=TOTALQTY&price=AVGPRICE` — same URL param format as the manual form.

---

## Error States

**Wrong file format (not CSV):**

Show inside the drop zone:

```
text-sm text-red-400: "Please upload a .csv file only."
```

Reset after 3 seconds.

**CSV missing required columns:**

If parsed rows don't have `Monthly Returns` or `Avg Price` columns, show:

```
text-sm text-red-400: "Your CSV is missing required columns. Please use the template."
```

Show a `"Download template"` link below the error.

**Empty file or 0 rows:**

```
text-sm text-red-400: "No data found in this file."
```

---

## Validation Rules

- Only accept `.csv` files
- Required columns: `Monthly Returns` and `Avg Price` (case-sensitive, must match template exactly)
- `Monthly Returns` must parse to a positive integer
- `Avg Price` must parse to a positive float
- If any row has invalid values, skip that row silently and still process valid rows
- If ALL rows are invalid, show the empty file error

---

## State Management

Add these states to `Calculator.tsx`:

```typescript
const [inputMode, setInputMode] = useState<'manual' | 'upload'>('manual');
const [uploadStep, setUploadStep] = useState<'dropzone' | 'preview' | 'error'>('dropzone');
const [parsedData, setParsedData] = useState<{
  brand: string;
  qty: number;
  price: number;
  rowCount: number;
} | null>(null);
const [errorMessage, setErrorMessage] = useState<string>('');
```

---

## Do Not Change

- Do not change any existing manual form fields or their styles
- Do not change the navigation logic to `/dashboard`
- Do not change the URL param format
- Do not add any new routes
- Do not install any new packages other than `papaparse @types/papaparse`

---

## Implementation notes (code vs spec)

- Aggregates use **only valid rows** for `totalQty` and `avgPrice` (per Validation Rules); `rowCount` in the preview note is **`results.data` row count** after empty-line filter (matches “Parsed from N product rows” for all non-empty rows).
- Filename brand uses case-insensitive `.csv` suffix strip (equivalent to `replace('.csv', '')` for normal filenames).
- UTF-8 BOM on headers/keys is stripped so exports from Excel align with required column names.
