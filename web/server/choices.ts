/** Choices shown in the forms and checked again on the server. */
export const slots = ["Tomorrow, 9 am to noon", "Tomorrow, 3 to 6 pm"] as const;
export const payments = ["Cash on delivery", "Test card"] as const;
export const reasons = ["Damaged", "Different from the listing", "Wrong item"] as const;
export const cashLimit = 50000;
export const failures = ["No answer", "Address not found", "Road closed"] as const;
export const conditions = ["Chipped rim", "Intact", "Other damage"] as const;
/** From this many pieces down, a product counts as running low. */
export const lowStock = 3;
