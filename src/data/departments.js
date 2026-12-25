/** Each department's name and icon. The kiosk also needs the requests a visitor can make there. */
export const DEPARTMENTS = {
  police: {
    en: 'Police Department',
    hi: 'पुलिस विभाग',
    icon: 'local_police',
    services: ['complaint', 'fir', 'verify', 'missing', 'lost', 'enquiry'],
  },
  health: {
    en: 'Health Department',
    hi: 'स्वास्थ्य विभाग',
    icon: 'local_hospital',
    services: ['symptoms', 'appointment', 'emergency', 'verify', 'directions', 'enquiry'],
  },
  revenue: {
    en: 'Revenue Department',
    hi: 'राजस्व विभाग',
    icon: 'receipt_long',
    services: ['certificate', 'land', 'verify', 'complaint', 'directions', 'enquiry'],
  },
  transport: {
    en: 'Transport Department',
    hi: 'परिवहन विभाग',
    icon: 'directions_bus',
    services: ['license', 'registration', 'verify', 'complaint', 'directions', 'enquiry'],
  },
  admin: {
    en: 'Administration',
    hi: 'प्रशासन',
    icon: 'admin_panel_settings',
    services: ['complaint', 'verify', 'lost', 'emergency', 'directions', 'enquiry'],
  },
};

/** Admins look after every department. Citizens belong to none and get undefined. */
export const getDepartment = (user) => DEPARTMENTS[user?.role === 'admin' ? 'admin' : user?.department];
