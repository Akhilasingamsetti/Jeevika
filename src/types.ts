export type UserRole = 'worker' | 'employer';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  phone: string;
  location: string;
  skills?: string[];
  experience?: string; // e.g., "3 years of masonry", "Entry level plumber"
  bio?: string;
  avatarUrl?: string;
  company?: string;
  walletBalance?: number;
  aadhaarVerified?: boolean;
  gender?: 'male' | 'female' | 'other';
}

export interface Job {
  id: string;
  employerId: string;
  employerName: string;
  title: string;
  company: string;
  description: string;
  category: string;
  location: string;
  wageRate: number;
  wagePeriod: 'hour' | 'day' | 'month';
  type: 'Full-time' | 'Daily Wage' | 'Contract';
  requirements: string[];
  latitude?: number;
  longitude?: number;
  createdAt: string;
}

export interface Application {
  id: string;
  jobId: string;
  workerId: string;
  workerName: string;
  workerPhone: string;
  workerLocation: string;
  workerSkills: string[];
  workerExperience: string;
  status: 'Applied' | 'Shortlisted' | 'Hired' | 'Rejected';
  appliedAt: string;
  coverNote?: string;
  jobTitle?: string;
  company?: string;
}

export interface Review {
  id: string;
  jobId: string;
  workerId: string;
  employerId: string;
  reviewerId: string;
  reviewerName: string;
  reviewerRole: UserRole;
  rating: number; // 1-5
  comment: string;
  createdAt: string;
}

export interface AIRecommendation {
  recommendedCategories: string[];
  resumeSummary: string;
  tips: string[];
}

// Wallet Transaction
export interface WalletTransaction {
  id: string;
  userId: string;
  type: 'credit' | 'debit';
  amount: number;
  title: string;
  timestamp: string;
  category: 'Wage' | 'Transfer' | 'Scheme' | 'Expense' | 'Withdrawal' | 'Business';
  status: 'Completed' | 'Pending' | 'Failed';
}

// Invoice
export interface BusinessInvoice {
  id: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  amount: number;
  items: string;
  dueDate: string;
  status: 'Paid' | 'Unpaid' | 'Overdue';
  createdAt: string;
}

// Business Inventory Item
export interface InventoryItem {
  id: string;
  userId: string;
  name: string;
  stock: number;
  price: number;
}

// Farmer Portal Crop Information
export interface CropData {
  id: string;
  name: string;
  marketPrice: number; // in ₹ per Quintal
  priceTrend: 'up' | 'down' | 'stable';
  weatherAlert?: string;
  subsidies?: string[];
  cropCalendar: string; // e.g. "Sowing: July, Harvesting: Oct"
}

// Government Scheme
export interface GovScheme {
  id: string;
  name: string;
  department: string;
  benefit: string;
  eligibility: string;
  requiredDocs: string[];
  link: string;
}

// Skill Course
export interface Course {
  id: string;
  title: string;
  category: string;
  provider: string;
  duration: string;
  lessonsCount: number;
  progress: number; // 0 to 100
  completed: boolean;
  certificateUrl?: string;
  rating: number;
}
