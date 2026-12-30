// Sign-in text for each language, copied from the Figma design.
export type Language =
  | 'English'
  | 'Hindi'
  | 'Telugu'
  | 'Kannada'
  | 'Bengali'
  | 'Marathi';

export const LANGUAGES: {id: Language; label: string}[] = [
  {id: 'English', label: 'English'},
  {id: 'Hindi', label: 'हिंदी(Hindi)'},
  {id: 'Telugu', label: 'తెలుగు(Telugu)'},
  {id: 'Kannada', label: 'ಕನ್ನಡ(Kannada)'},
  {id: 'Bengali', label: 'বাংলা(Bengali)'},
  {id: 'Marathi', label: 'मराठी(Marathi)'},
];

type SignInText = {
  welcome: string;
  subtitle: string;
  phoneLabel: string;
  phonePlaceholder: string;
  agree: string;
  terms: string;
  signIn: string;
};

export const SIGN_IN_TEXT: Record<Language, SignInText> = {
  English: {
    welcome: 'Welcome',
    subtitle: 'Please enter your sign in details.',
    phoneLabel: 'Phone Number',
    phonePlaceholder: 'Enter Phone Number',
    agree: 'By clicking Next, you agree with our',
    terms: 'Terms and Conditions and Privacy Policy',
    signIn: 'Sign In',
  },
  Hindi: {
    welcome: 'स्वागत',
    subtitle: 'कृपया अपना साइन इन विवरण दर्ज करें।',
    phoneLabel: 'Phone Number',
    phonePlaceholder: 'फोन नंबर दर्ज',
    agree: 'नेक्स्ट पर क्लिक करके आप हमारी बात से सहमत हैं',
    terms: 'निबंधन तथा शर्तें और गोपनीयता नीति',
    signIn: 'दाखिल करना',
  },
  Telugu: {
    welcome: 'స్వాగతం',
    subtitle: 'దయచేసి మీ సైన్ ఇన్ వివరాలను నమోదు చేయండి.',
    phoneLabel: 'ఫోను నంబరు',
    phonePlaceholder: 'ఫోన్ నంబర్‌ను నమోదు చేయండి',
    agree: 'తదుపరి క్లిక్ చేయడం ద్వారా మీరు మాకి అంగీకరిస్తారు',
    terms: 'నిబంధనలు మరియు షరతులు మరియు గోప్యతా విధానం',
    signIn: 'సైన్ ఇన్ చేయండి',
  },
  Kannada: {
    welcome: 'ಸ್ವಾಗತ',
    subtitle: 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಸೈನ್ ಇನ್ ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ.',
    phoneLabel: 'ದೂರವಾಣಿ ಸಂಖ್ಯೆ',
    phonePlaceholder: 'ಫೋನ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ',
    agree: 'ಮುಂದೆ ಕ್ಲಿಕ್ ಮಾಡುವ ಮೂಲಕ ನೀವು ನಮ್ಮದನ್ನು ಒಪ್ಪುತ್ತೀರಿ',
    terms: 'ನಿಯಮಗಳು ಮತ್ತು ಷರತ್ತುಗಳು ಮತ್ತು ಗೌಪ್ಯತೆ ನೀತಿ',
    signIn: 'ಸೈನ್ ಇನ್ ಮಾಡಿ',
  },
  Bengali: {
    welcome: 'স্বাগত',
    subtitle: 'অনুগ্রহ করে আপনার সাইন ইন বিশদ লিখুন।',
    phoneLabel: 'টেলিফন নম্বর',
    phonePlaceholder: 'ফোন নম্বর লিখুন',
    agree: 'পরবর্তী ক্লিক করে আপনি আমাদের সাথে সম্মত হন',
    terms: 'শর্তাবলী এবং গোপনীয়তা নীতি',
    signIn: 'সাইন ইন করুন',
  },
  Marathi: {
    welcome: 'स्वागत',
    subtitle: 'कृपया तुमचे साइन इन तपशील प्रविष्ट करा.',
    phoneLabel: 'दूरध्वनी क्रमांक',
    phonePlaceholder: 'फोन नंबर प्रविष्ट करा',
    agree: 'पुढील क्लिक करून तुम्ही आमच्याशी सहमत आहात',
    terms: 'अटी आणि गोपनीयता धोरण',
    signIn: 'साइन इन करा',
  },
};
