export const applicationFields = [
  { name: 'name', label: 'Name', autoComplete: 'name', maxLength: 100 },
  { name: 'email', label: 'Email address', type: 'email', autoComplete: 'email', maxLength: 254 },
  { name: 'phone', label: 'Phone number', type: 'tel', autoComplete: 'tel', maxLength: 40 },
  { name: 'full_address', label: 'Full address', autoComplete: 'street-address', maxLength: 500, wide: true, rows: 2, hint: 'Include your street, unit if applicable, ZIP or postal code, and country.' },
  { name: 'city', label: 'City', autoComplete: 'address-level2', maxLength: 120 },
  { name: 'state', label: 'State or province', autoComplete: 'address-level1', maxLength: 120 },
  { name: 'payment_method', label: 'Preferred payment method', options: ['Cash App', 'Upwork', 'Venmo', 'PayPal', 'Bank transfer', 'Other'] },
  { name: 'contact_method', label: 'Preferred contact method', options: ['Email', 'Phone call', 'Text message', 'WhatsApp', 'Other'] },
  { name: 'availability', label: 'Usual availability', maxLength: 300, wide: true, hint: 'For example, mornings, evenings, or one hour per day. Include your time zone if relevant.' },
  { name: 'bio', label: 'Bio', maxLength: 4000, wide: true, rows: 5 },
];
