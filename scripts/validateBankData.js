#!/usr/bin/env node
/**
 * Bank dataset validation script.
 * Usage: node scripts/validateBankData.js <file>
 *
 * Checks the bank helpline dataset for:
 * - Duplicate ids
 * - Empty names
 * - Malformed numbers
 * - Missing source_url or last_verified when needs_verification is true
 * - Entries still marked needs_verification
 */

const fs = require('fs')
const path = require('path')
const csvParse = require('csv-parse/sync')

const filePath = process.argv[2]

if (!filePath) {
  console.error('Usage: node scripts/validateBankData.js <file>')
  process.exit(1)
}

const absolutePath = path.resolve(filePath)
if (!fs.existsSync(absolutePath)) {
  console.error(`File not found: ${absolutePath}`)
  process.exit(1)
}

const raw = fs.readFileSync(absolutePath, 'utf8')
const isCsv = absolutePath.endsWith('.csv')
let records

if (isCsv) {
  const recordsRaw = fs.readFileSync(absolutePath, 'utf8')
  records = csvParse.parse(recordsRaw, {
    columns: true,
    skip_empty_lines: true,
    cast: (value, context) => {
      if (context.column === 'needs_verification') {
        return value === 'true'
      }
      return value
    }
  })
} else {
  try {
    records = JSON.parse(raw)
  } catch (e) {
    console.error(`Invalid JSON: ${e.message}`)
    process.exit(1)
  }
}

if (!Array.isArray(records)) {
  console.error('Record data must be a JSON array or CSV file.')
  process.exit(1)
}

const errors = []
const warnings = []
const seenIds = new Set()
const issues = {
  duplicateIds: [],
  emptyNames: [],
  malformedNumbers: [],
  missingVerificationFields: [],
  needsVerification: []
}

records.forEach((rec, idx) => {
  const id = rec.id
  const name = rec.name
  const helpline = rec.helpline_247
  const altNumbers = rec.alt_numbers || []
  const sourceUrl = rec.source_url
  const lastVerified = rec.last_verified
  const needsVerification = rec.needs_verification

  // Check duplicate ids
  if (seenIds.has(id)) {
    issues.duplicateIds.push(`${id} (line ${idx + 1})`)
  }
  seenIds.add(id)

  // Check empty names
  if (!name || typeof name !== 'string' || name.trim() === '') {
    issues.emptyNames.push(`${id || 'no-id'} (line ${idx + 1}): name is empty`)
  }

  // Check malformed numbers
  const allNumbers = ['helpline_247', ...altNumbers].filter(
    (n) => n != null && typeof n === 'string' && n.trim() !== ''
  )

  for (const num of allNumbers) {
    if (!/^(\+91[-\s]?)?[0-9\-\s]{6,15}$/.test(num)) {
      issues.malformedNumbers.push(`${id}: malformed number "${num}"`)
    }
  }

  // Check missing source_url or last_verified when needs_verification is true
  if (needsVerification && (sourceUrl == null || lastVerified == null)) {
    issues.missingVerificationFields.push(`${id}: needs_verification=true but source_url or last_verified missing`)
  }

  // Check entries still marked needs_verification
  if (needsVerification) {
    issues.needsVerification.push(`${id} (line ${idx + 1})`)
  }
})

// Report
let output = `Validation report for: ${path.basename(absolutePath)}\n\n`

const total = records.length
const valid = total - issues.duplicateIds.length - issues.emptyNames.length - issues.malformedNumbers.length - issues.missingVerificationFields.length

output += `✅  ${valid} entries valid\n`

if (issues.duplicateIds.length > 0) {
  output += `❌ Duplicate ids: ${issues.duplicateIds.join(', ')}\n`
}

if (issues.emptyNames.length > 0) {
  output += `❌ Empty names: ${issues.emptyNames.join(', ')}\n`
}

if (issues.malformedNumbers.length > 0) {
  output += `❌ Malformed numbers: ${issues.malformedNumbers.join(', ')}\n`
}

if (issues.missingVerificationFields.length > 0) {
  output += `❌ Missing source_url or last_verified: ${issues.missingVerificationFields.join(', ')}\n`
}

if (issues.needsVerification.length > 0) {
  output += `⚠️  ${issues.needsVerification.length} entries still marked needs_verification: review and set to false when confirmed\n`
}

if (valid === total && issues.duplicateIds.length === 0 && issues.emptyNames.length === 0 && issues.malformedNumbers.length === 0 && issues.missingVerificationFields.length === 0 && issues.needsVerification.length === 0) {
  output += 'All entries pass validation.\n'
}

console.log(output)