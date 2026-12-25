/**
 * Every message staff can show a deaf visitor. Each one has a sign video in which
 * its key word is fingerspelled in Indian Sign Language, one real hand photo per letter.
 */
export const MESSAGES = {
  help: { word: 'HELP', en: 'How can I help you?', hi: 'मैं आपकी क्या मदद कर सकता हूँ?', icon: 'help_center' },
  complaint: { word: 'COMPLAINT', en: 'File a Complaint', hi: 'शिकायत दर्ज करें', icon: 'assignment' },
  lost: { word: 'LOST', en: 'Lost and Found', hi: 'खोया और पाया', icon: 'find_in_page' },
  verify: { word: 'DOCUMENT', en: 'Verify Document', hi: 'दस्तावेज़ सत्यापित करें', icon: 'verified_user' },
  emergency: { word: 'EMERGENCY', en: 'Emergency Assistance', hi: 'आपातकालीन सहायता', icon: 'warning' },
  feedback: { word: 'FEEDBACK', en: 'Submit Feedback', hi: 'प्रतिक्रिया दें', icon: 'thumbs_up_down' },
  symptoms: { word: 'SYMPTOMS', en: 'Describe Your Symptoms', hi: 'अपने लक्षण बताएं', icon: 'stethoscope' },
  appointment: { word: 'APPOINTMENT', en: 'Book Appointment', hi: 'अपॉइंटमेंट बुक करें', icon: 'calendar_month' },
  wait: { word: 'WAIT', en: 'Please Wait', hi: 'कृपया प्रतीक्षा करें', icon: 'schedule' },
  certificate: { word: 'CERTIFICATE', en: 'Apply for Certificate', hi: 'प्रमाण पत्र के लिए आवेदन करें', icon: 'description' },
  land: { word: 'LAND', en: 'Land Record Query', hi: 'भूमि रिकॉर्ड पूछताछ', icon: 'landscape' },
  token: { word: 'TOKEN', en: 'Take This Token', hi: 'यह टोकन लें', icon: 'confirmation_number' },
  license: { word: 'LICENCE', en: 'Licence Application', hi: 'लाइसेंस आवेदन', icon: 'badge' },
  registration: { word: 'VEHICLE', en: 'Vehicle Registration', hi: 'वाहन पंजीकरण', icon: 'directions_car' },
  directions: { word: 'WHERE', en: 'Where Do I Go?', hi: 'मुझे कहाँ जाना है?', icon: 'directions' },
  // Used only on the kiosk
  fir: { word: 'FIR', en: 'Check FIR Status', hi: 'FIR स्थिति जांचें', icon: 'manage_search' },
  missing: { word: 'MISSING', en: 'Missing Person', hi: 'लापता व्यक्ति', icon: 'person_search' },
  enquiry: { word: 'ENQUIRY', en: 'General Enquiry', hi: 'सामान्य पूछताछ', icon: 'help' },
  thanks: { word: 'THANK YOU', en: 'Thank You', hi: 'धन्यवाद', icon: 'favorite' },
};

/** The six most common messages in each department. */
export const DEPARTMENT_MESSAGES = {
  police: ['help', 'complaint', 'lost', 'verify', 'emergency', 'feedback'],
  health: ['help', 'symptoms', 'appointment', 'wait', 'emergency', 'feedback'],
  revenue: ['help', 'certificate', 'land', 'token', 'wait', 'feedback'],
  transport: ['help', 'license', 'registration', 'token', 'wait', 'feedback'],
  admin: ['help', 'verify', 'complaint', 'wait', 'emergency', 'feedback'],
  citizen: ['help', 'directions', 'complaint', 'wait', 'emergency', 'feedback'],
};

/** Officers belong to a department. Admins and citizens do not, so their role is used. */
export const getMessageGroup = (user) =>
  [user?.department, user?.role].find((group) => group in DEPARTMENT_MESSAGES) ?? 'police';

export const getMessagesFor = (user) =>
  DEPARTMENT_MESSAGES[getMessageGroup(user)].map((id) => ({ id, ...MESSAGES[id] }));
