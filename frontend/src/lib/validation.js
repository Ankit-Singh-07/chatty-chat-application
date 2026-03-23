/**
 * Form validation utility functions
 */

/**
 * Validates an email address
 * @param {string} email - Email to validate
 * @returns {boolean} True if email is valid
 */
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validates password strength
 * @param {string} password - Password to validate
 * @returns {boolean} True if password meets requirements
 */
export const isValidPassword = (password) => {
  if (!password) return false;
  const strongPasswordRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[~`!@#$%^&*()_\-+={[}\]|\\:;"'<,>.?/]).{8,}$/;
  return strongPasswordRegex.test(password);
};

/**
 * Validates required field
 * @param {string} value - Field value
 * @returns {boolean} True if field is not empty
 */
export const isRequired = (value) => {
  return value && value.trim() !== '';
};

/**
 * Validates form data and returns errors
 * @param {Object} data - Form data
 * @param {Object} rules - Validation rules
 * @returns {Object} Validation errors
 */
export const validateForm = (data, rules) => {
  const errors = {};

  Object.keys(rules).forEach(field => {
    const fieldRules = rules[field];
    
    // Check required fields
    if (fieldRules.required && !isRequired(data[field])) {
      errors[field] = `${fieldRules.label || field} is required`;
      return;
    }
    
    // Check email format
    if (fieldRules.email && data[field] && !isValidEmail(data[field])) {
      errors[field] = 'Please enter a valid email address';
      return;
    }
    
    // Check password strength
    if (fieldRules.password && data[field] && !isValidPassword(data[field])) {
      errors[field] =
        "Password must be 8+ chars with uppercase, lowercase, number, and symbol";
      return;
    }
    
    // Check min length
    if (fieldRules.minLength && data[field] && data[field].length < fieldRules.minLength) {
      errors[field] = `${fieldRules.label || field} must be at least ${fieldRules.minLength} characters`;
      return;
    }
    
    // Check max length
    if (fieldRules.maxLength && data[field] && data[field].length > fieldRules.maxLength) {
      errors[field] = `${fieldRules.label || field} must be less than ${fieldRules.maxLength} characters`;
      return;
    }
  });

  return errors;
};