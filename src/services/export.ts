import type { Transaction, Budget, SavingsGoal, Settings } from '../models/types'
import Papa from 'papaparse'
import * as XLSX from 'xlsx-js-style'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

/**
 * Exports transactions as a CSV Blob (semicolon-delimited, UTF-8).
 * Maps transaction fields to flat rows with tags joined by pipe.
 *
 * @param transactions - Array of transactions to export
 * @returns A Blob containing the CSV data with MIME type text/csv
 *
 * @example
 * const blob = exportCSV(allTransactions)
 * downloadBlob(blob, 'transakcije.csv')
 */
export function exportCSV(transactions: Transaction[]): Blob {
  const rows = transactions.map(t => ({
    id: t.id,
    type: t.type,
    amountRsd: t.amountRsd,
    date: t.date,
    category: t.category,
    description: t.description || '',
    note: t.note || '',
    tags: (t.tags || []).join('|')
  }))
  const csv = Papa.unparse(rows, { delimiter: ';' })
  return new Blob([csv], { type: 'text/csv;charset=utf-8;' })
}

/**
 * Exports transactions, budgets, and savings goals as a multi-sheet XLSX Blob.
 * Creates three sheets: "Transakcije", "Budžeti", and "Štednja".
 *
 * @param transactions - Array of transactions for the first sheet
 * @param budgets - Array of budgets for the second sheet
 * @param goals - Array of savings goals for the third sheet
 * @returns A Blob containing the XLSX data with MIME type application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
 *
 * @example
 * const blob = exportXLSX(txs, budgets, goals)
 * downloadBlob(blob, 'izvestaj.xlsx')
 */
export function exportXLSX(transactions: Transaction[], budgets: Budget[], goals: SavingsGoal[]): Uint8Array {
  const wb = XLSX.utils.book_new()
  const txSheet = XLSX.utils.json_to_sheet(transactions)
  const bdSheet = XLSX.utils.json_to_sheet(budgets)
  const sgSheet = XLSX.utils.json_to_sheet(goals)
  XLSX.utils.book_append_sheet(wb, txSheet, 'Transakcije')
  XLSX.utils.book_append_sheet(wb, bdSheet, 'Budžeti')
  XLSX.utils.book_append_sheet(wb, sgSheet, 'Štednja')
  const out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
  return new Uint8Array(out)
}

/**
 * Exports transactions as a PDF Blob with a table layout.
 * Includes a header "Izveštaj - Transakcije" and a table with columns: date, type, category, amount, description.
 *
 * @param transactions - Array of transactions to include in the PDF
 * @returns A Blob containing the PDF data
 *
 * @example
 * const blob = exportPDF(allTransactions)
 * downloadBlob(blob, 'izvestaj.pdf')
 */
export function exportPDF(transactions: Transaction[]): Uint8Array {
  const doc = new jsPDF()
  doc.text('Izveštaj - Transakcije', 14, 16)
  const rows = transactions.map(t => [t.date.substring(0,10), t.type, t.category, String(t.amountRsd), t.description || ''])
  autoTable(doc, {
    head: [['Datum', 'Tip', 'Kategorija', 'Iznos (RSD)', 'Opis']],
    body: rows,
    startY: 22
  })
  return new Uint8Array(doc.output('arraybuffer'))
}

/**
 * Triggers a browser download of a Blob object with the given filename.
 * Creates a temporary anchor element, clicks it, and revokes the object URL.
 *
 * @param blob - The Blob to download
 * @param filename - The desired filename for the downloaded file
 *
 * @example
 * const blob = exportCSV(txs)
 * downloadBlob(blob, 'transakcije.csv')
 */
export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

/**
 * Re-export of the BackupData type from models/types for convenience.
 */
export type BackupData = import('../models/types').BackupData
