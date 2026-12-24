const INR = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })

/** 1999 → "₹1,999" */
export const formatInr = (rupees: number) => INR.format(rupees)
