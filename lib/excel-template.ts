// This file defines the structure and fixed content for the Excel (CSV) template.
// The row and column indices are 0-based for easier array manipulation.

export const EXCEL_TEMPLATE_CONFIG = {
  // Header fields (row, col)
  BURN_ENTITY: { row: 2, col: 1 },
  COUNTRY_CODE: { row: 3, col: 1 },
  COST_CENTRE: { row: 4, col: 1 },
  DIMENSION_CODE: { row: 5, col: 1 },

  DATE_GENERATED: { row: 3, col: 4 },
  CLAIMANT_NAME: { row: 4, col: 4 },
  JOB_TITLE: { row: 5, col: 4 },
  BANK_DETAILS_MPESA: { row: 6, col: 4 },

  PROFIT_CENTRE: { row: 3, col: 8 },
  PRODUCT_CODE: { row: 4, col: 8 },
  RD_PROJECT_CODE: { row: 5, col: 8 },
  CARBON_PROJECT_CODE: { row: 6, col: 8 },

  // Table headers (row, col)
  TABLE_START_ROW: 9,
  TABLE_HEADERS: [
    { col: 0, text: "Date" },
    { col: 1, text: "Details (Purpose, name of participants etc.)" },
    { col: 4, text: "Receipt No." }, // Note: Receipt No. is in column E (index 4) in the image
    { col: 5, text: "UGX" }, // Placeholder, will be dynamic
    { col: 6, text: "KES" }, // Placeholder, will be dynamic
    { col: 7, text: "Other currency" },
    { col: 8, text: "Expense Account (to be filled by Finance)" },
  ],

  // Summary fields (row, col)
  TOTALS_ROW_OFFSET: 0, // Relative to last expense row
  AMOUNT_ADVANCED_ROW_OFFSET: 1,
  BALANCE_CLAIMED_ROW_OFFSET: 2,

  // Fixed values
  FIXED_VALUES: {
    COST_CENTRE_VALUE: "4RD (R&D)",
    DIMENSION_CODE_VALUE: "42RD (Product Development)",
    PROFIT_CENTRE_VALUE: "22 B2C",
    PRODUCT_CODE_VALUE: "53 Electric",
    RD_PROJECT_CODE_VALUE: "001 (New Product Development)",
    CARBON_PROJECT_CODE_VALUE: "#N/D",
    BURN_ENTITY_VALUE: "", // Leave empty as per instruction
  },

  // Signature fields (row, col)
  CLAIMANT_SIGNATURE: { row: 21, col: 0 },
  FIRST_APPROVER_SIGNATURE: { row: 21, col: 4 },
  SECOND_APPROVER_SIGNATURE: { row: 21, col: 8 },
}

// Helper to create an empty grid for CSV generation
export function createEmptyGrid(rows: number, cols: number): string[][] {
  return Array.from({ length: rows }, () => Array(cols).fill(""))
}
