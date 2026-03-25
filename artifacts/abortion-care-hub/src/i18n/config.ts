import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      "nav.home": "Home",
      "nav.chat": "Talk to Assistant",
      "nav.topics": "Topics",
      "nav.redflags": "Red Flags",
      "nav.legislation": "Legislation",
      "nav.medications": "Medications",
      "nav.faqs": "FAQs",
      "mode.patient": "Patient Mode",
      "mode.clinician": "Clinician Mode",
      "urgent.help": "Urgent Help",
      "urgent.title": "Emergency & Crisis Contacts",
      "urgent.desc": "If you are experiencing a medical emergency, severe pain, heavy bleeding, or thoughts of self-harm, please seek immediate assistance.",
      "urgent.call_112": "Call 112 or 999 for emergency medical services.",
      "urgent.my_options": "My Options: 1800 828 010 (Free HSE unplanned pregnancy support)",
      "urgent.samaritans": "Samaritans: 116 123 (Mental health crisis)",
      "urgent.womens_aid": "Women's Aid: 1800 341 900 (Domestic abuse support)",
      "chat.placeholder": "Type your question here...",
      "chat.send": "Send",
      "chat.disclaimer": "This is an AI assistant providing educational information based on official Irish sources. It cannot provide medical diagnosis or emergency care.",
      "chat.escalation_alert": "I'm concerned you may need urgent help now.",
      "redflags.title": "Symptom & Red Flag Checker",
      "redflags.subtitle": "Select any symptoms you are experiencing to check if you need to contact a clinician.",
    }
  },
  ga: {
    translation: {
      "nav.home": "Baile",
      "nav.chat": "Labhair leis an gCúntóir",
      "nav.topics": "Míreanna",
      "nav.redflags": "Comharthaí Contúirte",
      "nav.legislation": "Reachtaíocht",
      "nav.medications": "Cógais",
      "nav.faqs": "Ceisteanna Coitianta",
      "mode.patient": "Mód Othair",
      "mode.clinician": "Mód Cliniceora",
      "urgent.help": "Cabhair Phráinneach",
      "urgent.title": "Teagmhálacha Éigeandála",
      "urgent.desc": "Má tá éigeandáil leighis agat, cuir fios ar chúnamh láithreach.",
      "urgent.call_112": "Glaoigh ar 112 nó 999 d'éigeandálaí.",
      "urgent.my_options": "My Options: 1800 828 010",
      "urgent.samaritans": "Samaritans: 116 123",
      "urgent.womens_aid": "Women's Aid: 1800 341 900",
      "chat.placeholder": "Clóscríobh do cheist anseo...",
      "chat.send": "Seol",
      "chat.disclaimer": "Is cúntóir AI é seo a sholáthraíonn eolas oideachasúil. Ní féidir leis diagnóis leighis a thabhairt.",
      "chat.escalation_alert": "Tá imní orm go mb'fhéidir go dteastaíonn cabhair phráinneach uait anois.",
      "redflags.title": "Seiceálaí Siomptóm",
      "redflags.subtitle": "Roghnaigh aon siomptóim atá ort.",
    }
  },
  // Basic fallbacks for other requested languages to demonstrate i18n structure
  pl: { translation: { "urgent.help": "Pilna Pomoc", "mode.patient": "Tryb Pacjenta" } },
  ro: { translation: { "urgent.help": "Ajutor Urgent", "mode.patient": "Mod Pacient" } },
  pt: { translation: { "urgent.help": "Ajuda Urgente", "mode.patient": "Modo Paciente" } },
  uk: { translation: { "urgent.help": "Термінова допомога", "mode.patient": "Режим пацієнта" } },
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: localStorage.getItem('language') || 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false 
    }
  });

export default i18n;
