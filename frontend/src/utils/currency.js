/**
 * Format number as Polish Zloty (PLN)
 * @param {number} amount - The amount to format
 * @returns {string} Formatted currency string (e.g., "150,00 PLN")
 */
export const formatPLN = (amount) => {
  if (typeof amount !== 'number') {
    amount = parseFloat(amount) || 0
  }
  return new Intl.NumberFormat('pl-PL', {
    style: 'decimal',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount) + ' PLN'
}

/**
 * Format number as PLN with symbol first (e.g., "PLN 150,00")
 * @param {number} amount - The amount to format
 * @returns {string} Formatted currency string
 */
export const formatPLNWithSymbol = (amount) => {
  if (typeof amount !== 'number') {
    amount = parseFloat(amount) || 0
  }
  return 'PLN ' + new Intl.NumberFormat('pl-PL', {
    style: 'decimal',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount)
}





