import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import Papa from "papaparse";
import { fadeUp } from "../utils/animations";

const PRICE_TIERS = [
  { label: "$5-15", value: 10 },
  { label: "$15-30", value: 22.5 },
  { label: "$30-60", value: 45 },
  { label: "$60+", value: 80 },
] as const;

const TEMPLATE_CSV = `Product Name,Monthly Returns,Avg Price,Category
Velvet Finish Mascara,120,28,Makeup
Radiance Glow Serum,85,52,Skincare
Hydrating Night Cream,60,38,Skincare
Long-Lasting Lipstick,95,22,Makeup
Repair Shampoo,40,18,Haircare
`;

const WRONG_FORMAT_MSG = "Please upload a .csv file only.";
const MISSING_COLS_MSG =
  "Your CSV is missing required columns. Please use the template.";
const NO_DATA_MSG = "No data found in this file.";

function downloadTemplate() {
  const blob = new Blob([TEMPLATE_CSV], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "cirqlo_template.csv";
  a.click();
  URL.revokeObjectURL(url);
}

function isCsvFile(file: File) {
  return file.name.toLowerCase().endsWith(".csv");
}

function brandFromFilename(file: File) {
  return file.name.replace(/\.csv$/i, "").replace(/_/g, " ");
}

/** Strip BOM from keys so Excel-exported CSVs match template column names. */
function normalizeRowKeys(row: Record<string, string>) {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(row)) {
    out[k.replace(/^\uFEFF/, "")] = v;
  }
  return out;
}

function parsePositiveInt(raw: string | undefined) {
  if (raw === undefined) return null;
  const s = String(raw).trim();
  if (!/^\d+$/.test(s)) return null;
  const n = parseInt(s, 10);
  if (!Number.isFinite(n) || n <= 0) return null;
  return n;
}

function parsePositiveFloat(raw: string | undefined) {
  if (raw === undefined) return null;
  const s = String(raw).trim();
  if (!s) return null;
  const n = parseFloat(s);
  if (!Number.isFinite(n) || n <= 0) return null;
  return n;
}

function UploadArrowIcon() {
  return (
    <svg
      className="mx-auto mb-4 h-8 w-8 text-[var(--text-muted)]"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
      />
    </svg>
  );
}

export function Calculator() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [brand, setBrand] = useState("");
  const [qty, setQty] = useState("");
  const [price, setPrice] = useState<number | null>(null);
  const [showValidation, setShowValidation] = useState(false);

  const [inputMode, setInputMode] = useState<"manual" | "upload">("manual");
  const [uploadStep, setUploadStep] = useState<"dropzone" | "preview" | "error">(
    "dropzone",
  );
  const [parsedData, setParsedData] = useState<{
    brand: string;
    qty: number;
    price: number;
    rowCount: number;
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  const resetUploadState = useCallback(() => {
    setUploadStep("dropzone");
    setParsedData(null);
    setErrorMessage("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, []);

  useEffect(() => {
    if (inputMode === "manual") {
      resetUploadState();
    }
  }, [inputMode, resetUploadState]);

  useEffect(() => {
    if (errorMessage !== WRONG_FORMAT_MSG) return;
    const t = window.setTimeout(() => setErrorMessage(""), 3000);
    return () => window.clearTimeout(t);
  }, [errorMessage]);

  const qtyNum = Number(qty);
  const complete =
    brand.trim().length > 0 &&
    qty.trim().length > 0 &&
    Number.isFinite(qtyNum) &&
    qtyNum >= 0 &&
    qtyNum <= 50000 &&
    price !== null;

  const handleSubmit = () => {
    if (!complete) {
      setShowValidation(true);
      return;
    }
    const params = new URLSearchParams({
      brand: brand.trim(),
      qty: String(qtyNum),
      price: String(price),
    });
    navigate(`/dashboard?${params.toString()}`);
  };

  const handleConfirmCsv = () => {
    if (!parsedData) return;
    const params = new URLSearchParams({
      brand: parsedData.brand,
      qty: String(parsedData.qty),
      price: String(parsedData.price),
    });
    navigate(`/dashboard?${params.toString()}`);
  };

  const processFile = (file: File) => {
    setErrorMessage("");

    if (!isCsvFile(file)) {
      setErrorMessage(WRONG_FORMAT_MSG);
      return;
    }

    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const fields = (results.meta.fields ?? []).map((f) =>
          f.replace(/^\uFEFF/, ""),
        );
        const hasReturns = fields.includes("Monthly Returns");
        const hasPrice = fields.includes("Avg Price");
        if (!hasReturns || !hasPrice) {
          setUploadStep("error");
          setErrorMessage(MISSING_COLS_MSG);
          return;
        }

        const rows = results.data
          .filter((r) => r && typeof r === "object" && Object.keys(r).length > 0)
          .map((r) => normalizeRowKeys(r as Record<string, string>)) as Record<
          string,
          string
        >[];

        if (rows.length === 0) {
          setUploadStep("error");
          setErrorMessage(NO_DATA_MSG);
          return;
        }

        const validRows = rows.filter((row) => {
          const q = parsePositiveInt(row["Monthly Returns"]);
          const p = parsePositiveFloat(row["Avg Price"]);
          return q !== null && p !== null;
        });

        if (validRows.length === 0) {
          setUploadStep("error");
          setErrorMessage(NO_DATA_MSG);
          return;
        }

        const totalQty = validRows.reduce(
          (sum, row) => sum + parsePositiveInt(row["Monthly Returns"])!,
          0,
        );
        const avgPrice =
          validRows.reduce(
            (sum, row) => sum + parsePositiveFloat(row["Avg Price"])!,
            0,
          ) / validRows.length;

        setParsedData({
          brand: brandFromFilename(file),
          qty: totalQty,
          price: avgPrice,
          rowCount: rows.length,
        });
        setUploadStep("preview");
      },
    });
  };

  const onFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const onDragOver = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const openFilePicker = () => {
    fileInputRef.current?.click();
  };

  const buttonLabel = showValidation && !complete ? "Complete all fields" : "See My Dashboard";

  return (
    <motion.div
      className="w-[560px] max-w-[calc(100vw-96px)] rounded-[var(--radius-card)] border border-[--border] bg-[--bg-card] px-12 py-10 shadow-[var(--shadow-card)]"
      {...fadeUp(0.25)}
    >
      <div className="mb-8 flex justify-center gap-2">
        <button
          type="button"
          onClick={() => setInputMode("manual")}
          className={`cursor-pointer rounded-full px-5 py-1.5 text-sm transition-colors duration-200 ${
            inputMode === "manual"
              ? "bg-[var(--text-primary)] text-[var(--bg)]"
              : "bg-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          }`}
        >
          Fill manually
        </button>
        <button
          type="button"
          onClick={() => setInputMode("upload")}
          className={`cursor-pointer rounded-full px-5 py-1.5 text-sm transition-colors duration-200 ${
            inputMode === "upload"
              ? "bg-[var(--text-primary)] text-[var(--bg)]"
              : "bg-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          }`}
        >
          Upload CSV
        </button>
      </div>

      {inputMode === "manual" ? (
        <>
          <div className="mb-8">
            <label
              className="mb-2 block text-xs font-medium uppercase tracking-[1px] text-[--text-muted]"
              htmlFor="brand"
            >
              Brand name
            </label>
            <input
              id="brand"
              className="w-full border-b border-[--border] bg-transparent py-2 text-base text-[--text-primary] outline-none transition-colors placeholder:text-[--text-muted] focus:border-[--accent]"
              placeholder="e.g. Sephora"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
            />
          </div>
          <div className="mb-8">
            <label
              className="mb-2 block text-xs font-medium uppercase tracking-[1px] text-[--text-muted]"
              htmlFor="qty"
            >
              Monthly returns (units)
            </label>
            <input
              id="qty"
              type="number"
              min={0}
              max={50000}
              className="w-full border-b border-[--border] bg-transparent py-2 text-base text-[--text-primary] outline-none transition-colors placeholder:text-[--text-muted] focus:border-[--accent]"
              placeholder="e.g. 500"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
            />
          </div>
          <div className="mb-10">
            <p className="mb-3 text-xs font-medium uppercase tracking-[1px] text-[--text-muted]">
              Avg. retail price per unit
            </p>
            <div className="flex flex-wrap gap-2">
              {PRICE_TIERS.map((tier) => {
                const selected = price === tier.value;
                return (
                  <button
                    key={tier.label}
                    type="button"
                    onClick={() => setPrice(tier.value)}
                    className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
                      selected
                        ? "border-[--accent] bg-[--accent] text-white"
                        : "border-[--border] text-[--text-primary] hover:border-[--text-muted]"
                    }`}
                  >
                    {tier.label}
                  </button>
                );
              })}
            </div>
          </div>
          <motion.button
            type="button"
            onClick={handleSubmit}
            className="w-full rounded-[var(--radius-btn)] bg-[--text-primary] py-3.5 text-sm font-medium uppercase tracking-[2px] text-[--bg] transition-colors duration-300 hover:bg-[--accent]"
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
          >
            {buttonLabel}
          </motion.button>
        </>
      ) : (
        <>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={onFileInputChange}
          />

          {uploadStep === "preview" && parsedData ? (
            <div>
              <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-card)] px-7 py-6">
                <div className="mb-4 flex items-start justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <span className="text-base font-medium text-[var(--accent)]" aria-hidden>
                      ✓
                    </span>
                    <span className="text-sm font-medium text-[--text-primary]">
                      File uploaded successfully
                    </span>
                  </div>
                  <button
                    type="button"
                    className="cursor-pointer text-xs text-[var(--text-muted)] underline underline-offset-2"
                    onClick={resetUploadState}
                  >
                    Change file
                  </button>
                </div>
                <div className="border-b border-[var(--border)] py-2.5">
                  <div className="flex justify-between gap-4">
                    <span className="text-xs uppercase tracking-[1px] text-[var(--text-muted)]">
                      Brand name
                    </span>
                    <span className="text-sm font-medium text-[var(--text-primary)]">
                      {parsedData.brand}
                    </span>
                  </div>
                </div>
                <div className="border-b border-[var(--border)] py-2.5">
                  <div className="flex justify-between gap-4">
                    <span className="text-xs uppercase tracking-[1px] text-[var(--text-muted)]">
                      Monthly returns
                    </span>
                    <span className="text-sm font-medium text-[var(--text-primary)]">
                      {parsedData.qty} units
                    </span>
                  </div>
                </div>
                <div className="py-2.5">
                  <div className="flex justify-between gap-4">
                    <span className="text-xs uppercase tracking-[1px] text-[var(--text-muted)]">
                      Avg price
                    </span>
                    <span className="text-sm font-medium text-[var(--text-primary)]">
                      ${parsedData.price.toFixed(2)}
                    </span>
                  </div>
                </div>
                <p className="mt-3 text-xs italic text-[var(--text-muted)]">
                  Parsed from {parsedData.rowCount} product rows
                </p>
              </div>
              <motion.button
                type="button"
                onClick={handleConfirmCsv}
                className="mt-5 w-full rounded-[var(--radius-btn)] bg-[--text-primary] py-3.5 text-sm font-medium uppercase tracking-[2px] text-[--bg] transition-colors duration-300 hover:bg-[--accent]"
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
              >
                Confirm and See Dashboard
              </motion.button>
            </div>
          ) : uploadStep === "error" ? (
            <div className="text-center">
              <p className="text-sm text-red-400">{errorMessage}</p>
              {errorMessage === MISSING_COLS_MSG ? (
                <button
                  type="button"
                  className="mt-3 cursor-pointer text-xs text-[var(--accent)] underline underline-offset-2"
                  onClick={downloadTemplate}
                >
                  Download template
                </button>
              ) : null}
              <button
                type="button"
                className="mt-6 text-xs text-[var(--text-muted)] underline underline-offset-2"
                onClick={resetUploadState}
              >
                Try again
              </button>
            </div>
          ) : (
            <div
              role="button"
              tabIndex={0}
              onClick={openFilePicker}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openFilePicker();
                }
              }}
              onDragOver={onDragOver}
              onDrop={onDrop}
              className="cursor-pointer rounded-[var(--radius-card)] border-2 border-dashed border-[var(--border)] bg-transparent px-8 py-12 text-center transition-all duration-200 hover:border-[var(--accent)] hover:bg-[var(--accent-light)]"
            >
              {errorMessage === WRONG_FORMAT_MSG ? (
                <p className="text-sm text-red-400">{errorMessage}</p>
              ) : (
                <>
                  <UploadArrowIcon />
                  <p className="text-sm text-[var(--text-secondary)]">
                    Drop your CSV file here
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">or click to browse</p>
                  <button
                    type="button"
                    className="mt-3 cursor-pointer text-xs text-[var(--accent)] underline underline-offset-2"
                    onClick={(e) => {
                      e.stopPropagation();
                      downloadTemplate();
                    }}
                  >
                    Download template
                  </button>
                </>
              )}
            </div>
          )}
        </>
      )}
    </motion.div>
  );
}
