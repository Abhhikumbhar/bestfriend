/**
 * validators.js
 * ---------------------------------------------------------------------------
 * Small, pure validation functions for the checkout form.
 * Each returns an error message string, or '' when the value is valid —
 * this makes it easy to plug straight into a formErrors object.
 * ---------------------------------------------------------------------------
 */

export function validateName(name) {
  if (!name || !name.trim()) return 'Full name is required.';
  if (name.trim().length < 3) return 'Name must be at least 3 characters.';
  if (!/^[a-zA-Z\s.'-]+$/.test(name)) return 'Name contains invalid characters.';
  return '';
}

export function validatePhone(phone) {
  if (!phone || !phone.trim()) return 'Phone number is required.';
  if (!/^[6-9]\d{9}$/.test(phone.trim())) {
    return 'Enter a valid 10-digit phone number.';
  }
  return '';
}

export function validateAddress(address) {
  if (!address || !address.trim()) return 'Delivery address is required.';
  if (address.trim().length < 10) return 'Please enter a more complete address (min 10 characters).';
  return '';
}

export function validatePaymentMethod(method) {
  if (!method) return 'Please select a payment method.';
  return '';
}

/**
 * Validates the entire checkout form at once.
 * @param {{customerName:string, phone:string, address:string, paymentMethod:string}} form
 * @returns {{isValid: boolean, errors: Object}}
 */
export function validateCheckoutForm(form) {
  const errors = {
    customerName: validateName(form.customerName),
    phone: validatePhone(form.phone),
    address: validateAddress(form.address),
    paymentMethod: validatePaymentMethod(form.paymentMethod),
  };
  const isValid = Object.values(errors).every((msg) => msg === '');
  return { isValid, errors };
}
