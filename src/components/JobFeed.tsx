import React, { useState, useEffect } from 'react';
import { Job, User, Application } from '../types';
import { 
  Search, MapPin, Calendar, Clock, DollarSign, Briefcase, FileText, 
  CheckCircle2, AlertCircle, Sparkles, ChevronRight, X, Languages, 
  Wifi, WifiOff, RefreshCw, Star, Info 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface JobFeedProps {
  currentUser: User;
  applications: Application[];
  onApplySuccess: () => void;
}

const CATEGORIES = [
  'All',
  'Plumbing',
  'Electrical',
  'Masonry',
  'Carpentry',
  'Painting',
  'Cleaning',
  'Cooking',
  'Welding',
  'Delivery',
  'Security'
];

// Multilingual Dictionary for Vernacular Translating
const TRANSLATIONS: Record<string, Record<string, string>> = {
  Hindi: {
    'Plumbing': 'नलसाजी (Plumbing)',
    'Electrical': 'बिजली काम (Electrical)',
    'Masonry': 'राजमिस्त्री (Masonry)',
    'Carpentry': 'बढ़ईगीरी (Carpentry)',
    'Painting': 'पेंटिंग काम (Painting)',
    'Cleaning': 'सफाई कर्मचारी (Cleaning)',
    'Cooking': 'रसोइया/खाना (Cooking)',
    'Welding': 'वेल्डिंग (Welding)',
    'Delivery': 'डिलिवरी काम (Delivery)',
    'Security': 'सुरक्षा गार्ड (Security)',
    'All': 'सभी काम (All)',
    'Find Blue-Collar Jobs Near You': 'अपने आस-पास रोज़गार खोजें',
    'Search Plumber, Mason, Welder...': 'नलसाज, राजमिस्त्री, वेल्डर खोजें...',
    'City (e.g. Delhi, Noida, Mumbai)': 'शहर / स्थान खोजें',
    'Quick Apply Now': 'तुरंत आवेदन करें',
    'Applied successfully!': 'सफलतापूर्वक आवेदन किया गया!',
    'Details': 'पूरी जानकारी',
    'Applied': 'आवेदन किया',
    'Hired': 'नौकरी मिली',
    'Shortlisted': 'शॉर्टलिस्टेड',
    'Rejected': 'अस्वीकृत',
    'per day': 'प्रति दिन',
    'per hour': 'प्रति घंटा',
    'per month': 'प्रति महीना',
    'Daily Wage': 'दैनिक दिहाड़ी',
    'Full-time': 'पूरे समय',
    'Contract': 'ठेका काम',
    'Job Description': 'काम का विवरण',
    'Requirements': 'आवश्यक योग्यता / उपकरण',
    'Add a Quick Message (Optional)': 'एक छोटा संदेश जोड़ें (वैकल्पिक)',
    'The employer will contact you directly on your mobile.': 'नियोक्ता आपसे सीधे आपके मोबाइल पर संपर्क करेगा।'
  },
  Telugu: {
    'Plumbing': 'ప్లంబింగ్ పని (Plumbing)',
    'Electrical': 'ఎలక్ట్రికల్ పని (Electrical)',
    'Masonry': 'మేస్త్రీ పని (Masonry)',
    'Carpentry': 'వడ్రంగి పని (Carpentry)',
    'Painting': 'పెయింటింగ్ పని (Painting)',
    'Cleaning': 'క్లీనింగ్ పని (Cleaning)',
    'Cooking': 'వంట పని (Cooking)',
    'Welding': 'వెల్డింగ్ పని (Welding)',
    'Delivery': 'డెలివరీ పని (Delivery)',
    'Security': 'సెక్యూరిటీ గార్డు (Security)',
    'All': 'అన్ని పనులు (All)',
    'Find Blue-Collar Jobs Near You': 'మీ చుట్టుపక్కల ఉద్యోగాలను కనుగొనండి',
    'Search Plumber, Mason, Welder...': 'ప్లంబర్, మేస్త్రీ, వెల్డర్ కోసం వెతకండి...',
    'City (e.g. Delhi, Noida, Mumbai)': 'నగరం పేరు',
    'Quick Apply Now': 'వెంటనే దరఖాస్తు చేయండి',
    'Applied successfully!': 'దరఖాస్తు విజయవంతమైంది!',
    'Details': 'వివరాలు',
    'Applied': 'దరఖాస్తు చేసారు',
    'Hired': 'ఎంపికయ్యారు',
    'Shortlisted': 'షార్ట్‌లిస్ట్ చేసారు',
    'Rejected': 'తిరస్కరించబడింది',
    'per day': 'రోజుకు',
    'per hour': 'గంటకు',
    'per month': 'నెలకు',
    'Daily Wage': 'రోజువారీ వేతనం',
    'Full-time': 'పూర్తి సమయం',
    'Contract': 'కాంట్రాక్ట్',
    'Job Description': 'పని వివరణ',
    'Requirements': 'అవసరాలు / అర్హతలు',
    'Add a Quick Message (Optional)': 'చిన్న సందేశం జోడించండి (ఆప్షనల్)',
    'The employer will contact you directly on your mobile.': 'యజమాని మీ మొబైల్‌కు నేరుగా కాల్ చేస్తారు.'
  },
  Bengali: {
    'Plumbing': 'প্লাম্বিং কাজ (Plumbing)',
    'Electrical': 'বৈদ্যুতিক কাজ (Electrical)',
    'Masonry': 'রাজমিস্ত্রি (Masonry)',
    'Carpentry': 'ছুতোরের কাজ (Carpentry)',
    'Painting': 'রঙের কাজ (Painting)',
    'Cleaning': 'পরিষ্কার কাজ (Cleaning)',
    'Cooking': 'রান্নার কাজ (Cooking)',
    'Welding': 'ওয়েল্ডিং কাজ (Welding)',
    'Delivery': 'ডেলিভারি কাজ (Delivery)',
    'Security': 'নিরাপত্তা রক্ষী (Security)',
    'All': 'সমস্ত কাজ (All)',
    'Find Blue-Collar Jobs Near You': 'আপনার কাছাকাছি কাজ খুঁজুন',
    'Search Plumber, Mason, Welder...': 'প্লাম্বার, রাজমিস্ত্রি খুঁজুন...',
    'City (e.g. Delhi, Noida, Mumbai)': 'শহরের নাম',
    'Quick Apply Now': 'সহজে আবেদন করুন',
    'Details': 'বিস্তারিত',
    'Applied': 'আবেদন সম্পন্ন',
    'Hired': 'নিযুক্ত',
    'Shortlisted': 'বাছাই করা হয়েছে',
    'Rejected': 'প্রত্যাখ্যাত',
    'per day': 'প্রতি দিন',
    'per hour': 'প্রতি ঘন্টা',
    'per month': 'প্রতি মাস',
    'Daily Wage': 'দৈনিক মজুরি',
    'Full-time': 'পূর্ণকালীন',
    'Contract': 'চুক্তিভিত্তিক',
    'Job Description': 'কাজের বিবরণ',
    'Requirements': 'প্রয়োজনীয় যোগ্যতা',
    'Add a Quick Message (Optional)': 'বার্তা যোগ করুন',
    'The employer will contact you directly on your mobile.': 'মালিক সরাসরি আপনার মোবাইলে ফোন করবেন।'
  },
  Kannada: {
    'Plumbing': 'ಪ್ಲಂಬಿಂಗ್ ಕೆಲಸ (Plumbing)',
    'Electrical': 'ಎಲೆಕ್ಟ್ರಿಕಲ್ ಕೆಲಸ (Electrical)',
    'Masonry': 'ಮೇಸ್ತ್ರಿ ಕೆಲಸ (Masonry)',
    'Carpentry': 'ಮರಗೆಲಸ (Carpentry)',
    'Painting': 'ಪೇಂಟಿಂಗ್ ಕೆಲಸ (Painting)',
    'Cleaning': 'ಕ್ಲೀನಿಂಗ್ ಕೆಲಸ (Cleaning)',
    'Cooking': 'ಅಡುಗೆ ಕೆಲಸ (Cooking)',
    'Welding': 'ವೆಲ್ಡಿಂಗ್ ಕೆಲಸ (Welding)',
    'Delivery': 'ಡೆಲಿವರಿ ಕೆಲಸ (Delivery)',
    'Security': 'ಸೆಕ್ಯೂರಿಟಿ ಗಾರ್ಡ್ (Security)',
    'All': 'ಎಲ್ಲಾ ಕೆಲಸಗಳು (All)',
    'Find Blue-Collar Jobs Near You': 'ನಿಮ್ಮ ಹತ್ತಿರವಿರುವ ಉದ್ಯೋಗಗಳನ್ನು ಹುಡುಕಿ',
    'Search Plumber, Mason, Welder...': 'ಪ್ಲಂಬರ್, ಮೇಸ್ತ್ರಿ ಹುಡುಕಿ...',
    'City (e.g. Delhi, Noida, Mumbai)': 'ನಗರದ ಹೆಸರು',
    'Quick Apply Now': 'ತಕ್ಷಣ ಅರ್ಜಿ ಹಾಕಿ',
    'Details': 'ವಿವರಗಳು',
    'Applied': 'ಅರ್ಜಿ ಸಲ್ಲಿಸಲಾಗಿದೆ',
    'Hired': 'ನೇಮಕಗೊಂಡಿದೆ',
    'Shortlisted': 'ಶಾರ್ಟ್ ಲಿಸ್ಟ್ ಆಗಿದೆ',
    'Rejected': 'ತಿರಸ್ಕರಿಸಲಾಗಿದೆ',
    'per day': 'ಪ್ರತಿ ದಿನ',
    'per hour': 'ಪ್ರತಿ ಗಂಟೆ',
    'per month': 'ಪ್ರತಿ ತಿಂಗಳು',
    'Daily Wage': 'ದೈನಂದಿನ ಕೂಲಿ',
    'Full-time': 'ಪೂರ್ಣ ಸಮಯ',
    'Contract': 'ಗುತ್ತಿಗೆ ಕೆಲಸ',
    'Job Description': 'ಕೆಲಸದ ವಿವರ',
    'Requirements': 'ಅರ್ಹತೆಗಳು / ಅಗತ್ಯ ಪರಿಕರಗಳು',
    'Add a Quick Message (Optional)': 'ಸಣ್ಣ ಸಂದೇಶ ಸೇರಿಸಿ (ಐಚ್ಛಿಕ)',
    'The employer will contact you directly on your mobile.': 'ಉದ್ಯೋಗದಾತರು ನಿಮ್ಮ ಮೊಬೈಲ್ ಮೂಲಕ ನೇರವಾಗಿ ಸಂಪರ್ಕಿಸುತ್ತಾರೆ.'
  },
  Tamil: {
    'Plumbing': 'பிளம்பிங் வேலை (Plumbing)',
    'Electrical': 'மின்சார வேலை (Electrical)',
    'Masonry': 'கொத்தனார் வேலை (Masonry)',
    'Carpentry': 'தச்சு வேலை (Carpentry)',
    'Painting': 'பெயிண்டிங் வேலை (Painting)',
    'Cleaning': 'சுத்தம் செய்யும் வேலை (Cleaning)',
    'Cooking': 'சமையல் வேலை (Cooking)',
    'Welding': 'வெல்லிங் வேலை (Welding)',
    'Delivery': 'டெலிவரி வேலை (Delivery)',
    'Security': 'செக்யூரிட்டி கார்டு (Security)',
    'All': 'அனைத்து வேலைகளும் (All)',
    'Find Blue-Collar Jobs Near You': 'உங்களுக்கு அருகிலுள்ள வேலைகளைக் கண்டறியவும்',
    'Search Plumber, Mason, Welder...': 'பிளம்பர், கொத்தனார் தேடவும்...',
    'City (e.g. Delhi, Noida, Mumbai)': 'நகரத்தின் பெயர்',
    'Quick Apply Now': 'உடने விண்ணப்பிக்கவும்',
    'Details': 'விவரங்கள்',
    'Applied': 'விண்ணப்பிக்கப்பட்டது',
    'Hired': 'தேர்ந்தெடுக்கப்பட்டார்',
    'Shortlisted': 'பரிசீலனையில் உள்ளது',
    'Rejected': 'நிராகரிக்கப்பட்டது',
    'per day': 'ஒரு நாளைக்கு',
    'per hour': 'ஒரு மணி நேரத்திற்கு',
    'per month': 'ஒரு மாதத்திற்கு',
    'Daily Wage': 'தினசரி கூலி',
    'Full-time': 'முழு நேரம்',
    'Contract': 'ஒப்பந்த வேலை',
    'Job Description': 'வேலை ವಿವರணை',
    'Requirements': 'தேவைகள் / தகுதிகள்',
    'Add a Quick Message (Optional)': 'செய்தி சேர்க்கவும் (விருப்பத்தேர்வு)',
    'The employer will contact you directly on your mobile.': 'முதலாளி உங்களை நேரடியாக மொபைலில் தொடர்புகொள்வார்.'
  },
  Marathi: {
    'Plumbing': 'प्लंबिंगचे काम (Plumbing)',
    'Electrical': 'इलेक्ट्रिकल काम (Electrical)',
    'Masonry': 'गवंडी काम (Masonry)',
    'Carpentry': 'सुतारकाम (Carpentry)',
    'Painting': 'रंगकाम (Painting)',
    'Cleaning': 'साफसफाई काम (Cleaning)',
    'Cooking': 'स्वयंपाक काम (Cooking)',
    'Welding': 'वेल्डिंग काम (Welding)',
    'Delivery': 'डिलिव्हरी काम (Delivery)',
    'Security': 'सुरक्षा रक्षक (Security)',
    'All': 'सर्व कामे (All)',
    'Find Blue-Collar Jobs Near You': 'तुमच्या जवळील नोकऱ्या शोधा',
    'Search Plumber, Mason, Welder...': 'प्लंबर, गवंडी, वेल्डर शोधा...',
    'City (e.g. Delhi, Noida, Mumbai)': 'शहराचे नाव',
    'Quick Apply Now': 'त्वरित अर्ज करा',
    'Details': 'सविस्तर माहिती',
    'Applied': 'अर्ज यशस्वी',
    'Hired': 'नोकरी मिळाली',
    'Shortlisted': 'शॉर्टलिस्टेड',
    'Rejected': 'नाकारले',
    'per day': 'दररोज',
    'per hour': 'ताशी',
    'per month': 'दरमहा',
    'Daily Wage': 'दैनिक मजुरी',
    'Full-time': 'पूर्ण वेळ',
    'Contract': 'कंत्राटी काम',
    'Job Description': 'कामाचे वर्णन',
    'Requirements': 'आवश्यक पात्रता / साधने',
    'Add a Quick Message (Optional)': 'एक छोटा संदेश लिहा (वैकल्पिक)',
    'The employer will contact you directly on your mobile.': 'मालक थेट आपल्या मोबाईलवर संपर्क साधेल.'
  }
};

// Vocabulary transliterator for Titles & Descriptions to mimic actual translation
const translatePhrase = (text: string, lang: string): string => {
  if (lang === 'English') return text;
  const dict = TRANSLATIONS[lang];
  if (!dict) return text;

  // Search replace common key words
  let translated = text;
  
  // Custom words translation dictionary for titles/descriptions
  const customWords: Record<string, Record<string, string>> = {
    Hindi: {
      'assistant': 'सहायक (Assistant)',
      'helper': 'हेल्पर (Helper)',
      'electrician': 'बिजली मिस्त्री (Electrician)',
      'plumber': 'प्लंबर (Plumber)',
      'mason': 'राजमिस्त्री (Mason)',
      'carpenter': 'बढ़ई (Carpenter)',
      'painter': 'पेंटर (Painter)',
      'cook': 'रसोइया (Cook)',
      'security': 'सुरक्षा गार्ड (Security)',
      'construction': 'निर्माण कार्य (Construction)',
      'building': 'बिल्डिंग काम (Building)',
      'site': 'साइट/जगह',
      'needed': 'की आवश्यकता है',
      'immediate': 'तुरंत भर्ती',
      'urgent': 'अर्जेंट काम'
    },
    Telugu: {
      'assistant': 'సహాయకుడు (Assistant)',
      'helper': 'హెల్పర్ (Helper)',
      'electrician': 'ఎలక్ట్రీషియన్ (Electrician)',
      'plumber': 'ప్లంబర్ (Plumber)',
      'mason': 'మేస్త్రీ (Mason)',
      'carpenter': 'వడ్రంగి (Carpenter)',
      'painter': 'పెయింటర్ (Painter)',
      'cook': 'వంట మనిషి (Cook)',
      'security': 'సెక్యూరిటీ గార్డు (Security)',
      'construction': 'నిర్మాణ పని (Construction)',
      'building': 'బిల్డింగ్ పని (Building)',
      'needed': 'అవసరం',
      'immediate': 'వెంటనే చేరవచ్చు',
      'urgent': 'అత్యవసరం'
    },
    Bengali: {
      'assistant': 'সহকারী',
      'helper': 'হেল্পার',
      'electrician': 'ইলেকট্রিশিয়ান',
      'plumber': 'প্লাম্বার',
      'mason': 'রাজমিস্ত্রি',
      'carpenter': 'ছুতোর',
      'painter': 'পেন্টার',
      'cook': 'বাবুর্চি',
      'security': 'নিরাপত্তা প্রহরী',
      'construction': 'নির্মাণ কাজ',
      'building': 'বিল্ডিং কাজ',
      'needed': 'প্রয়োজন',
      'immediate': 'অবিলম্বে নিয়োগ',
      'urgent': 'জরুরি'
    }
  };

  const wordMap = customWords[lang];
  if (wordMap) {
    Object.entries(wordMap).forEach(([en, trans]) => {
      const regex = new RegExp(`\\b${en}\\b`, 'gi');
      translated = translated.replace(regex, trans);
    });
  }

  return translated;
};

// Fallback Mock Cached Jobs list for simulating Offline Mode connectivity loss
const OFFLINE_CACHED_JOBS: Job[] = [
  {
    id: 'offline-1',
    employerId: 'emp-1',
    employerName: 'Ritesh Kumar (Contractor)',
    title: 'Assistant Electrician - Domestic Wiring',
    company: 'RK Electrical Solutions',
    description: 'Emergency domestic wiring project. Needs 2 assistants to handle piping and wire pulling. Food provided on-site.',
    category: 'Electrical',
    location: 'Noida Sector 62',
    wageRate: 750,
    wagePeriod: 'day',
    type: 'Daily Wage',
    requirements: ['Must know domestic piping', 'Carry personal wire stripper', 'Safety boots'],
    createdAt: new Date().toISOString()
  },
  {
    id: 'offline-2',
    employerId: 'emp-2',
    employerName: 'BuildWell Infrastructure',
    title: 'Concrete Mason / Bricklayer',
    company: 'BuildWell Constructions',
    description: 'Urgent bricklaying and concrete mixing for ongoing residential villa. 8 AM to 5 PM shifts.',
    category: 'Masonry',
    location: 'Gurugram Sector 45',
    wageRate: 900,
    wagePeriod: 'day',
    type: 'Daily Wage',
    requirements: ['Minimum 3 years experience', 'Carry personal trowel/kanni', 'Helmet mandatory'],
    createdAt: new Date().toISOString()
  },
  {
    id: 'offline-3',
    employerId: 'emp-3',
    employerName: 'Sharma Household Services',
    title: 'Home Cook for Family Meals',
    company: 'Sharma Residence',
    description: 'Looking for a clean cook who can prepare lunch and dinner meals for a family of 4. Veg dishes mainly.',
    category: 'Cooking',
    location: 'South Delhi, GK-2',
    wageRate: 12000,
    wagePeriod: 'month',
    type: 'Full-time',
    requirements: ['Punctual', 'Maintain hygiene', 'Know traditional North Indian foods'],
    createdAt: new Date().toISOString()
  }
];

export default function JobFeed({ currentUser, applications, onApplySuccess }: JobFeedProps) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search and Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [locationFilter, setLocationFilter] = useState('');
  
  // Selected Job for Detailed View
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [coverNote, setCoverNote] = useState('');
  const [isApplying, setIsApplying] = useState(false);
  const [applyMessage, setApplyMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Employer Trust Score & Review States
  const [customReviews, setCustomReviews] = useState<{ [employerId: string]: Array<{ reviewerName: string; rating: number; text: string; date: string }> }>({
    'employer-1': [
      { reviewerName: 'Suresh Patel', rating: 5, text: 'Always pays on time, safe construction site and safety helmets provided.', date: '1 week ago' },
      { reviewerName: 'Devi Shrestha', rating: 4, text: 'Polite supervisor, clean drinking water is always available.', date: '2 weeks ago' }
    ],
    'employer-2': [
      { reviewerName: 'Anita Roy', rating: 5, text: 'Fair contract, immediately verified my work and paid directly via UPI.', date: '3 days ago' }
    ]
  });
  const [newRating, setNewRating] = useState<number>(5);
  const [newReviewText, setNewReviewText] = useState<string>('');

  // Multilingual State: 'English' | 'Hindi' | 'Telugu' | 'Bengali'
  const [currentLanguage, setCurrentLanguage] = useState<string>('English');

  // Offline Mode Switch State
  const [isOffline, setIsOffline] = useState<boolean>(false);

  useEffect(() => {
    if (isOffline) {
      // Simulate reading from local cached SQLite/JSON database
      setIsLoading(true);
      setTimeout(() => {
        let filtered = OFFLINE_CACHED_JOBS;
        if (selectedCategory !== 'All') {
          filtered = filtered.filter(j => j.category === selectedCategory);
        }
        if (searchTerm) {
          filtered = filtered.filter(j => 
            j.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
            j.description.toLowerCase().includes(searchTerm.toLowerCase())
          );
        }
        if (locationFilter) {
          filtered = filtered.filter(j => j.location.toLowerCase().includes(locationFilter.toLowerCase()));
        }
        setJobs(filtered);
        setIsLoading(false);
      }, 400);
    } else {
      fetchJobs();
    }
  }, [selectedCategory, searchTerm, locationFilter, isOffline]);

  const fetchJobs = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (selectedCategory !== 'All') params.append('category', selectedCategory);
      if (searchTerm) params.append('search', searchTerm);
      if (locationFilter) params.append('location', locationFilter);

      const res = await fetch(`/api/jobs?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to fetch jobs');
      const data = await res.json();
      setJobs(data);
    } catch (err: any) {
      setError(err.message || 'Something went wrong while loading jobs.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob) return;

    if (isOffline) {
      // Offline Simulation: save into local offline outbox
      setIsApplying(true);
      setTimeout(() => {
        setIsApplying(false);
        setApplyMessage({
          type: 'success',
          text: currentLanguage === 'English' 
            ? 'Application saved to Offline Outbox! It will be transmitted automatically when internet is active.' 
            : translate('Applied successfully!') + ' (Offline Outbox Cached)'
        });
        setCoverNote('');
        
        // Emulate applying successfully inside client state
        setTimeout(() => {
          setApplyMessage(null);
          setSelectedJob(null);
        }, 3000);
      }, 1000);
      return;
    }

    setIsApplying(true);
    setApplyMessage(null);

    try {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobId: selectedJob.id,
          coverNote
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit application');
      }

      setApplyMessage({
        type: 'success',
        text: currentLanguage === 'English' 
          ? 'Applied successfully! The employer has been notified.' 
          : translate('Applied successfully!')
      });
      setCoverNote('');
      onApplySuccess();

      // Clear success message and close detailed view after 2.5s
      setTimeout(() => {
        setApplyMessage(null);
        setSelectedJob(null);
      }, 2500);

    } catch (err: any) {
      setApplyMessage({
        type: 'error',
        text: err.message || 'Failed to apply. Please try again.'
      });
    } finally {
      setIsApplying(false);
    }
  };

  // Helper dictionary lookup translator
  const translate = (word: string): string => {
    if (currentLanguage === 'English') return word;
    const langDict = TRANSLATIONS[currentLanguage];
    if (langDict && langDict[word]) {
      return langDict[word];
    }
    return translatePhrase(word, currentLanguage);
  };

  // Helper to determine simulated distance to show hyper-local badges
  const getSimulatedDistance = (jobLocation: string, workerLocation: string) => {
    const hash = (jobLocation.length + workerLocation.length) % 10;
    const distance = (hash * 1.3 + 0.8).toFixed(1);
    return `${distance} km`;
  };

  // Check if current user has already applied to a job
  const hasApplied = (jobId: string) => {
    return applications.some(app => app.jobId === jobId);
  };

  const getApplicationStatus = (jobId: string) => {
    const app = applications.find(a => a.jobId === jobId);
    return app ? app.status : null;
  };

  return (
    <div id="job-feed-parent" className="space-y-6">
      
      {/* Dynamic Top Control Bar: Translation Toggle & Offline Simulation Switch */}
      <div id="feed-control-bar" className="bg-gradient-to-r from-neutral-900 to-neutral-850 text-white rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm border border-neutral-800">
        
        {/* Vernacular languages buttons */}
        <div className="flex items-center gap-2.5 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/20 text-blue-400 shrink-0">
            <Languages className="h-4.5 w-4.5" />
          </div>
          <span className="text-xs text-neutral-300 font-bold shrink-0">Livelihood Language:</span>
          
          <div className="flex items-center gap-1.5 bg-neutral-800 p-1 rounded-lg border border-neutral-750 shrink-0">
            {['English', 'Hindi', 'Telugu', 'Bengali', 'Kannada', 'Tamil', 'Marathi'].map(lang => (
              <button
                key={lang}
                onClick={() => setCurrentLanguage(lang)}
                className={`px-2.5 py-1 text-[11px] font-bold rounded-md transition-colors ${
                  currentLanguage === lang 
                    ? 'bg-amber-500 text-neutral-900' 
                    : 'text-neutral-300 hover:text-white hover:bg-neutral-750'
                }`}
              >
                {lang === 'Hindi' ? 'हिन्दी' : lang === 'Bengali' ? 'বাংলা' : lang === 'Telugu' ? 'తెలుగు' : lang === 'Kannada' ? 'ಕನ್ನಡ' : lang === 'Tamil' ? 'தமிழ்' : lang === 'Marathi' ? 'मराठी' : lang}
              </button>
            ))}
          </div>
        </div>

        {/* Offline Toggle Switch */}
        <div className="flex items-center justify-between md:justify-end gap-3 w-full md:w-auto border-t md:border-t-0 border-neutral-800 pt-3 md:pt-0">
          <div className="flex items-center gap-1.5">
            {isOffline ? (
              <WifiOff className="h-4 w-4 text-amber-500 animate-bounce" />
            ) : (
              <Wifi className="h-4 w-4 text-emerald-500" />
            )}
            <span className="text-xs text-neutral-300 font-bold">
              {isOffline ? 'Offline Mode Active' : 'Connected to Server'}
            </span>
          </div>

          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={isOffline}
              onChange={() => setIsOffline(!isOffline)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-neutral-800 rounded-full peer peer-focus:ring-2 peer-focus:ring-amber-300 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-5 after:width-5 after:transition-all peer-checked:bg-amber-500"></div>
          </label>
        </div>

      </div>

      {/* Offline Alert Banner */}
      {isOffline && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-left flex items-start gap-2.5 shadow-xs">
          <Info className="h-4.5 w-4.5 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-800 leading-relaxed">
            <strong>Offline Match Mode Enabled:</strong> Currently displaying 3 mock local trade jobs loaded from your <strong>Skill Passport Local SQLite Wallet</strong>. You can browse, inspect, and apply safely without data network connectivity. Applications will sync back as soon as you toggle connection on!
          </p>
        </div>
      )}

      {/* Main Grid View */}
      <div id="job-feed-root" className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Job Feed List & Filters */}
        <div id="job-list-section" className={`${selectedJob ? 'lg:col-span-7 xl:col-span-8' : 'lg:col-span-12'} transition-all duration-300`}>
          
          {/* Filters and Search Bar Card */}
          <div id="filters-container" className="rounded-2xl border border-neutral-200 bg-white p-5 md:p-6 shadow-sm text-left">
            <h2 id="search-title" className="text-lg font-extrabold text-neutral-900 mb-4 flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-neutral-500" />
              {translate('Find Blue-Collar Jobs Near You')}
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              {/* Search Box */}
              <div className="relative md:col-span-5">
                <Search className="absolute left-3.5 top-3 h-4.5 w-4.5 text-neutral-400" />
                <input
                  id="input-search-job"
                  type="text"
                  placeholder={translate('Search Plumber, Mason, Welder...')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 py-2.5 pl-10 pr-4 text-sm text-neutral-900 focus:border-neutral-950 focus:outline-none"
                />
              </div>

              {/* Location Filter */}
              <div className="relative md:col-span-4">
                <MapPin className="absolute left-3.5 top-3 h-4.5 w-4.5 text-neutral-400" />
                <input
                  id="input-filter-location"
                  type="text"
                  placeholder={translate('City (e.g. Delhi, Noida, Mumbai)')}
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 py-2.5 pl-10 pr-4 text-sm text-neutral-900 focus:border-neutral-950 focus:outline-none"
                />
              </div>

              {/* Category Select */}
              <div className="md:col-span-3">
                <select
                  id="select-filter-category"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm text-neutral-900 focus:border-neutral-950 focus:outline-none"
                >
                  {CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{translate(cat)}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Quick Category Tags */}
            <div id="category-tags" className="mt-4 flex flex-wrap gap-1.5 overflow-x-auto pb-1">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  id={`btn-tag-${cat.toLowerCase()}`}
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all duration-150 shrink-0 ${
                    selectedCategory === cat
                      ? 'bg-neutral-900 text-white shadow-xs'
                      : 'bg-neutral-50 border border-neutral-150 text-neutral-600 hover:bg-neutral-100'
                  }`}
                >
                  {translate(cat)}
                </button>
              ))}
            </div>
          </div>

          {/* Job Listings List */}
          <div id="job-cards-list" className="space-y-4 mt-6">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-16 text-center bg-white rounded-2xl border border-neutral-200">
                <RefreshCw className="h-8 w-8 animate-spin text-neutral-400" />
                <p className="mt-4 text-xs text-neutral-500 font-bold">Checking nearby trade sites...</p>
              </div>
            ) : error ? (
              <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
                <AlertCircle className="mx-auto h-8 w-8 text-red-500 mb-2" />
                <p className="text-sm font-semibold text-red-800">{error}</p>
                <button onClick={fetchJobs} className="mt-3 text-xs font-bold text-red-600 underline hover:text-red-800">
                  Try Again
                </button>
              </div>
            ) : jobs.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-neutral-200 bg-neutral-50/50 p-12 text-center">
                <Briefcase className="mx-auto h-10 w-10 text-neutral-300 mb-4" />
                <h3 className="text-sm font-bold text-neutral-900 mb-1">No matches found</h3>
                <p className="text-xs text-neutral-500 max-w-sm mx-auto">
                  Try searching other trades, or toggling onto Offline Mode to view simulated local cached postings.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {jobs.map((job) => {
                  const applied = hasApplied(job.id);
                  const status = getApplicationStatus(job.id);
                  const distance = getSimulatedDistance(job.location, currentUser.location);

                  return (
                    <div
                      key={job.id}
                      id={`job-card-${job.id}`}
                      onClick={() => setSelectedJob(job)}
                      className={`group cursor-pointer rounded-2xl border p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                        selectedJob?.id === job.id
                          ? 'border-neutral-950 bg-neutral-50/60 ring-1 ring-neutral-950 shadow-xs'
                          : 'border-neutral-200 bg-white hover:border-neutral-300'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <div>
                          <span className="inline-block rounded-md bg-neutral-100 px-2 py-0.5 text-[9px] font-black text-neutral-700 uppercase tracking-wide font-mono">
                            {translate(job.category)}
                          </span>
                          <h3 className="mt-2 text-base font-black text-neutral-900 group-hover:text-neutral-950 transition-colors">
                            {translatePhrase(job.title, currentLanguage)}
                          </h3>
                          <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                            <p className="text-xs font-bold text-slate-700">{job.company}</p>
                            <span className="h-1 w-1 bg-slate-300 rounded-full"></span>
                            <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-100 px-1.5 py-0.2 rounded font-mono font-bold flex items-center gap-0.5">
                              ★ 4.8 Trust Score
                            </span>
                            <span className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider">
                              98% Fast Payer
                            </span>
                          </div>
                        </div>
                        
                        {/* Distance Badge */}
                        <span className="flex items-center gap-1 shrink-0 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-800 border border-amber-200/50 shadow-2xs">
                          <MapPin className="h-3 w-3 text-amber-600" />
                          {distance}
                        </span>
                      </div>

                      <p className="text-xs text-neutral-600 line-clamp-2 mt-2.5 mb-4">
                        {translatePhrase(job.description, currentLanguage)}
                      </p>

                      <div className="flex flex-wrap items-center justify-between border-t border-neutral-100 pt-3.5 gap-3">
                        <div className="flex items-center gap-1.5 text-neutral-900">
                          <DollarSign className="h-4.5 w-4.5 text-neutral-500 -mr-1" />
                          <span className="text-base font-black">₹{job.wageRate}</span>
                          <span className="text-xs text-neutral-500">/ {translate(job.wagePeriod)}</span>
                          <span className="ml-2 rounded-full bg-neutral-100 px-2.5 py-0.5 text-[10px] font-bold text-neutral-600 font-mono">
                            {translate(job.type)}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {applied ? (
                            <span className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold uppercase tracking-wider ${
                              status === 'Hired' ? 'bg-green-100 text-green-800' :
                              status === 'Shortlisted' ? 'bg-blue-100 text-blue-800' :
                              status === 'Rejected' ? 'bg-red-100 text-red-800' :
                              'bg-neutral-100 text-neutral-600'
                            }`}>
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              {translate(status || 'Applied')}
                            </span>
                          ) : (
                            <span className="flex items-center gap-0.5 text-xs font-black text-neutral-900 group-hover:underline">
                              {translate('Details')}
                              <ChevronRight className="h-3.5 w-3.5" />
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Job Detailed Drawer */}
        <AnimatePresence>
          {selectedJob && (
            <motion.div
              id="job-detail-drawer"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 30 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="lg:col-span-5 xl:col-span-4 rounded-3xl border border-neutral-200 bg-white p-6 shadow-md h-fit text-left sticky top-20"
            >
              {/* Header */}
              <div className="flex items-start justify-between border-b border-neutral-100 pb-4 mb-4">
                <div>
                  <span className="inline-block rounded-md bg-neutral-100 px-2 py-0.5 text-[10px] font-bold text-neutral-700 uppercase tracking-wide">
                    {translate(selectedJob.category)}
                  </span>
                  <h2 id="detail-job-title" className="text-base font-black text-neutral-900 mt-2">
                    {translatePhrase(selectedJob.title, currentLanguage)}
                  </h2>
                  <p id="detail-job-company" className="text-xs font-bold text-neutral-500 mt-0.5">{selectedJob.company}</p>
                </div>
                <button
                  id="btn-close-detail"
                  onClick={() => { setSelectedJob(null); setApplyMessage(null); }}
                  className="rounded-full p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Core Details */}
              <div className="space-y-4 mb-6">
                <div className="flex items-center gap-3 text-neutral-700 text-sm">
                  <MapPin className="h-4.5 w-4.5 text-neutral-400 shrink-0" />
                  <span id="detail-job-location" className="font-semibold">{selectedJob.location}</span>
                  <span className="ml-auto text-[10px] font-black text-blue-600 rounded-md bg-blue-50 px-2 py-0.5 border border-blue-100">
                    {getSimulatedDistance(selectedJob.location, currentUser.location)}
                  </span>
                </div>

                <div className="flex items-center gap-3 text-neutral-700 text-sm">
                  <Clock className="h-4.5 w-4.5 text-neutral-400 shrink-0" />
                  <span id="detail-job-type" className="font-semibold">{translate(selectedJob.type)}</span>
                </div>

                <div className="flex items-center gap-3 text-neutral-950 text-sm font-bold bg-neutral-50 rounded-2xl p-3.5 border border-neutral-150">
                  <DollarSign className="h-5 w-5 text-neutral-500" />
                  <div className="flex flex-col">
                    <span className="text-base font-black">₹{selectedJob.wageRate}</span>
                    <span className="text-[10px] text-neutral-500 font-medium">Estimated payout per {translate(selectedJob.wagePeriod)}</span>
                  </div>
                </div>

                <div className="border-t border-neutral-100 pt-4">
                  <h4 className="text-xs font-black text-neutral-900 uppercase tracking-wider mb-2">{translate('Job Description')}</h4>
                  <p id="detail-job-desc" className="text-xs text-neutral-600 leading-relaxed font-medium">
                    {translatePhrase(selectedJob.description, currentLanguage)}
                  </p>
                </div>

                {/* Employer Trust Profile & Worker Reviews */}
                <div className="border-t border-neutral-100 pt-4 space-y-3">
                  <div className="flex justify-between items-center">
                    <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">Employer Trust Profile</h4>
                    <span className="text-[10px] bg-amber-50 text-amber-800 font-bold px-2 py-0.5 rounded border border-amber-200">★ 4.8 / 5.0</span>
                  </div>

                  {/* Trust Score stats list */}
                  <div className="grid grid-cols-2 gap-2 text-[10px] bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-medium">Payment Speed:</span>
                      <strong className="text-slate-700">98% same-day</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-medium">Safety Gear:</span>
                      <strong className="text-slate-700">100% Provided</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-medium">Verified ID:</span>
                      <strong className="text-emerald-600 font-bold">Aadhaar Secured</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-medium">Disputes raised:</span>
                      <strong className="text-green-600 font-bold">0</strong>
                    </div>
                  </div>

                  {/* Review history */}
                  <div className="space-y-2">
                    <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Worker Reviews</h5>
                    <div className="space-y-2 max-h-[110px] overflow-y-auto pr-1">
                      {(customReviews[selectedJob.employerId || 'employer-1'] || []).map((rev, idx) => (
                        <div key={idx} className="p-2 bg-slate-50 border border-slate-100 rounded-lg text-left text-[11px] leading-relaxed">
                          <div className="flex justify-between text-[10px] font-bold text-slate-700">
                            <span>{rev.reviewerName}</span>
                            <span className="text-amber-500 font-mono">{'★'.repeat(rev.rating)}</span>
                          </div>
                          <p className="text-slate-500 mt-0.5">{rev.text}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Review submission Form */}
                  <div className="p-2.5 bg-slate-50 border border-slate-100 rounded-2xl space-y-1.5 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-[10px] text-slate-400 uppercase">Rate Recruiter</span>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => setNewRating(s)}
                            className={`text-sm leading-none p-0.5 transition-colors ${s <= newRating ? 'text-amber-500' : 'text-slate-300'}`}
                          >
                            ★
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-1.5 items-center">
                      <input
                        type="text"
                        placeholder="Share your payout & safety feedback..."
                        value={newReviewText}
                        onChange={(e) => setNewReviewText(e.target.value)}
                        className="flex-1 px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs placeholder-slate-400 text-slate-800 focus:outline-hidden"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newReviewText.trim()) return;
                          const empId = selectedJob.employerId || 'employer-1';
                          const prev = customReviews[empId] || [];
                          setCustomReviews({
                            ...customReviews,
                            [empId]: [
                              ...prev,
                              {
                                reviewerName: currentUser.name || 'Anonymous Worker',
                                rating: newRating,
                                text: newReviewText,
                                date: 'Just now'
                              }
                            ]
                          });
                          setNewReviewText('');
                          alert('Thank you! Your verified worker review has been published, updating the employer trust score.');
                        }}
                        className="px-2.5 py-1.5 bg-blue-600 text-white rounded-xl text-[10px] font-bold active:scale-95 hover:bg-blue-700"
                      >
                        Submit
                      </button>
                    </div>
                  </div>
                </div>

                {selectedJob.requirements && selectedJob.requirements.length > 0 && (
                  <div className="border-t border-neutral-100 pt-4">
                    <h4 className="text-xs font-black text-neutral-900 uppercase tracking-wider mb-2">{translate('Requirements')}</h4>
                    <ul id="detail-job-requirements" className="list-disc pl-4 space-y-1.5">
                      {selectedJob.requirements.map((req, idx) => (
                        <li key={idx} className="text-xs text-neutral-600 leading-relaxed font-semibold">
                          {translatePhrase(req, currentLanguage)}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Apply Action / Feedback Panel */}
              <div className="border-t border-neutral-100 pt-4">
                {hasApplied(selectedJob.id) ? (
                  <div className="rounded-2xl bg-neutral-50 border border-neutral-150 p-4 text-center">
                    <CheckCircle2 className="mx-auto h-6 w-6 text-green-500 mb-1" />
                    <p className="text-xs font-extrabold text-neutral-900">Application Submitted</p>
                    <p className="text-[11px] text-neutral-500 mt-1">
                      Status: <span className="font-bold text-blue-600">{translate(getApplicationStatus(selectedJob.id) || 'Applied')}</span>
                    </p>
                    <p className="text-[10px] text-neutral-400 mt-1">{translate('The employer will contact you directly on your mobile.')}</p>
                  </div>
                ) : (
                  <form id="form-apply" onSubmit={handleApply} className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-bold text-neutral-900 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                        <FileText className="h-3.5 w-3.5 text-neutral-400" />
                        {translate('Add a Quick Message (Optional)')}
                      </label>
                      <textarea
                        id="input-apply-cover"
                        rows={3}
                        placeholder={
                          currentLanguage === 'English' 
                            ? "e.g. I live nearby. I can start immediately and have my own toolkit."
                            : translatePhrase("e.g. I live nearby. I can start immediately.", currentLanguage)
                        }
                        value={coverNote}
                        onChange={(e) => setCoverNote(e.target.value)}
                        className="w-full rounded-xl border border-neutral-200 p-2.5 text-xs text-neutral-900 placeholder-neutral-400 focus:border-neutral-950 focus:outline-none"
                      />
                    </div>

                    {applyMessage && (
                      <div className={`flex items-start gap-2 rounded-xl p-3.5 text-xs ${
                        applyMessage.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'
                      }`}>
                        {applyMessage.type === 'success' ? <CheckCircle2 className="h-4 w-4 shrink-0 text-green-600 mt-0.5" /> : <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />}
                        <span>{applyMessage.text}</span>
                      </div>
                    )}

                    <button
                      id="btn-submit-apply"
                      type="submit"
                      disabled={isApplying}
                      className="w-full rounded-xl bg-neutral-900 py-3 text-center text-xs font-extrabold text-white hover:bg-neutral-800 transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5 shadow-xs"
                    >
                      {isApplying ? (
                        <>
                          <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                          Applying...
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                          {translate('Quick Apply Now')}
                        </>
                      )}
                    </button>
                    <p className="text-[10px] text-center text-neutral-400 leading-normal">
                      Your registered phone, avatar, and digital passport details will be securely shared instantly.
                    </p>
                  </form>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
