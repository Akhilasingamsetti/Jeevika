import fs from 'fs';
import path from 'path';
import { 
  User, Job, Application, Review, WalletTransaction, 
  BusinessInvoice, InventoryItem, CropData, GovScheme, Course 
} from '../src/types';

const DB_FILE = path.join(process.cwd(), 'database.json');

interface DatabaseSchema {
  users: User[];
  jobs: Job[];
  applications: Application[];
  reviews: Review[];
  transactions: WalletTransaction[];
  invoices: BusinessInvoice[];
  inventory: InventoryItem[];
}

const INITIAL_DATA: DatabaseSchema = {
  users: [
    {
      id: 'worker-1',
      email: 'ramesh@rozgaar.in',
      name: 'Ramesh Kumar',
      role: 'worker',
      phone: '+91 98765 43210',
      location: 'New Delhi, Okhla Phase 3',
      skills: ['Plumbing', 'Pipe Fitting', 'Leak Repair', 'Drain Cleaning'],
      experience: '5 years of commercial and residential plumbing',
      bio: 'Hardworking plumber with strong problem-solving skills and experience in copper, PVC pipe installation.',
      avatarUrl: 'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=150&h=150&fit=crop&crop=faces',
      walletBalance: 4850.00,
      aadhaarVerified: true,
      gender: 'male'
    },
    {
      id: 'worker-2',
      email: 'sunita@rozgaar.in',
      name: 'Sunita Sharma',
      role: 'worker',
      phone: '+91 87654 32109',
      location: 'Mumbai, Andheri East',
      skills: ['Domestic Cooking', 'Housekeeping', 'Meal Prep', 'Deep Cleaning'],
      experience: '3 years with multi-cuisine cooking skills',
      bio: 'Punctual and honest housekeeper specializing in healthy home-cooked meals (North & South Indian).',
      avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop&crop=faces',
      walletBalance: 8200.00,
      aadhaarVerified: true,
      gender: 'female'
    },
    {
      id: 'worker-3',
      email: 'rajesh_farm@jeevika.in',
      name: 'Rajesh Patel',
      role: 'worker',
      phone: '+91 99887 76655',
      location: 'Anand, Gujarat',
      skills: ['Organic Farming', 'Drip Irrigation', 'Tractor Driving', 'Crop Storage'],
      experience: '12 years of progressive crop cultivation and dairy farming',
      bio: 'Independent wheat and cotton farmer seeking direct market prices, crop suggestions, and buyer connects.',
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=faces',
      walletBalance: 12500.00,
      aadhaarVerified: true,
      gender: 'male'
    },
    {
      id: 'worker-4',
      email: 'priya_boutique@jeevika.in',
      name: 'Priya Das',
      role: 'worker',
      phone: '+91 70123 45678',
      location: 'Kolkata, Salt Lake',
      skills: ['Handicrafts', 'Tailoring', 'Embroidery', 'Digital Selling'],
      experience: '4 years running small apparel boutique and stitching shop',
      bio: 'Owner of Priya Fashion Boutique. Looking for micro-loans, SHG mentorship, and selling direct products.',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=faces',
      walletBalance: 2100.00,
      aadhaarVerified: true,
      gender: 'female'
    },
    {
      id: 'employer-1',
      email: 'rajesh@buildwell.in',
      name: 'Rajesh Gupta',
      role: 'employer',
      phone: '+91 91234 56789',
      location: 'Noida, Sector 62',
      bio: 'Project Manager at BuildWell Constructions. We construct premium residential blocks.',
      avatarUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&h=150&fit=crop&crop=faces',
      walletBalance: 85000.00,
      aadhaarVerified: true,
      gender: 'male'
    },
    {
      id: 'employer-2',
      email: 'amit@services.in',
      name: 'Amit Verma',
      role: 'employer',
      phone: '+91 92345 67890',
      location: 'New Delhi, Connaught Place',
      bio: 'Owner of CP Facility Services. We provide corporate and residential maintenance.',
      avatarUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&h=150&fit=crop&crop=faces',
      walletBalance: 42000.00,
      aadhaarVerified: true,
      gender: 'male'
    }
  ],
  jobs: [
    {
      id: 'job-1',
      employerId: 'employer-1',
      employerName: 'Rajesh Gupta',
      title: 'Senior Mason / Bricklayer',
      company: 'BuildWell Constructions',
      description: 'Looking for an experienced Mason to lead the bricklaying team for a new residential villa project. Must be able to interpret basic blueprints, lay bricks/blocks accurately, and mix mortar correctly. Safety gear will be provided on-site.',
      category: 'Masonry',
      location: 'Noida, Sector 150',
      wageRate: 800,
      wagePeriod: 'day',
      type: 'Daily Wage',
      requirements: [
        'Minimum 4 years of bricklaying/masonry experience',
        'Physical fitness and ability to lift heavy blocks',
        'Punctual and strictly adheres to site safety guidelines'
      ],
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'job-2',
      employerId: 'employer-2',
      employerName: 'Amit Verma',
      title: 'Emergency Residential Plumber',
      company: 'CP Facility Services',
      description: 'Urgent requirement for an on-call plumber for active leak troubleshooting and water tank repairs at a residential society. Work includes finding pipe bursts, repairing valves, and standard faucet fittings.',
      category: 'Plumbing',
      location: 'New Delhi, Connaught Place',
      wageRate: 150,
      wagePeriod: 'hour',
      type: 'Contract',
      requirements: [
        'Must carry basic plumbing hand tools (wrenches, thread seal tape, pliers)',
        'Ability to identify complex pipeline leaks quickly',
        'Polite behavior and professional attitude with residents'
      ],
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'job-3',
      employerId: 'employer-1',
      employerName: 'Rajesh Gupta',
      title: 'Commercial Welder & Fabricator',
      company: 'BuildWell Constructions',
      description: 'Hiring a certified structural welder for MIG/ARC welding of steel frames and decorative iron gates. The workshop is based in Okhla, but duties may require travel to Noida sites with the team.',
      category: 'Welding',
      location: 'New Delhi, Okhla Phase 3',
      wageRate: 18000,
      wagePeriod: 'month',
      type: 'Full-time',
      requirements: [
        'Strong hands-on experience with ARC and MIG welding equipment',
        'Ability to read simple assembly layouts/drawings',
        'Ownership of safety welding helmet preferred'
      ],
      createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'job-4',
      employerId: 'employer-2',
      employerName: 'Amit Verma',
      title: 'Commercial Electrician',
      company: 'CP Facility Services',
      description: 'We are looking for an electrician to assist with laying internal wiring, conduits, and connecting distribution boxes in a newly renovated office space.',
      category: 'Electrical',
      location: 'Gurugram, Sector 45',
      wageRate: 700,
      wagePeriod: 'day',
      type: 'Daily Wage',
      requirements: [
        'Must understand three-phase connections and MCB wiring',
        'Minimum 2 years of commercial internal wiring experience',
        'Owns multimeters and insulating wire cutters'
      ],
      createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString()
    }
  ],
  applications: [
    {
      id: 'app-1',
      jobId: 'job-2',
      workerId: 'worker-1',
      workerName: 'Ramesh Kumar',
      workerPhone: '+91 98765 43210',
      workerLocation: 'New Delhi, Okhla Phase 3',
      workerSkills: ['Plumbing', 'Pipe Fitting', 'Leak Repair'],
      workerExperience: '5 years of commercial and residential plumbing',
      status: 'Shortlisted',
      appliedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
      coverNote: 'I live nearby CP and can reach within 30 minutes for any urgent plumbing work. I have all necessary tools with me.',
      jobTitle: 'Emergency Residential Plumber',
      company: 'CP Facility Services'
    }
  ],
  reviews: [
    {
      id: 'review-1',
      jobId: 'dummy-job',
      workerId: 'worker-1',
      employerId: 'employer-2',
      reviewerId: 'employer-2',
      reviewerName: 'Amit Verma',
      reviewerRole: 'employer',
      rating: 5,
      comment: 'Ramesh did an incredible job fixing a complex plumbing block last week. Extremely polite and professional.',
      createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
    }
  ],
  transactions: [
    {
      id: 'tx-1',
      userId: 'worker-1',
      type: 'credit',
      amount: 4500.00,
      title: 'Daily Wage: BuildWell Plaza Site',
      timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      category: 'Wage',
      status: 'Completed'
    },
    {
      id: 'tx-2',
      userId: 'worker-1',
      type: 'debit',
      amount: 350.00,
      title: 'Transfer to family: CP Shop',
      timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      category: 'Transfer',
      status: 'Completed'
    },
    {
      id: 'tx-3',
      userId: 'worker-2',
      type: 'credit',
      amount: 8000.00,
      title: 'Monthly Contract Service Pay',
      timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      category: 'Wage',
      status: 'Completed'
    },
    {
      id: 'tx-4',
      userId: 'worker-3',
      type: 'credit',
      amount: 6000.00,
      title: 'PM-Kisan Subvention Direct Benefit',
      timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      category: 'Scheme',
      status: 'Completed'
    },
    {
      id: 'tx-5',
      userId: 'worker-4',
      type: 'credit',
      amount: 5000.00,
      title: 'Lakhpati Didi Seed Capital Grant',
      timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
      category: 'Scheme',
      status: 'Completed'
    }
  ],
  invoices: [
    {
      id: 'inv-1',
      userId: 'worker-4',
      customerName: 'Shalini Roy',
      customerPhone: '+91 91234 51234',
      amount: 2500,
      items: 'Handloom Cotton Kurti - Blue Embroidery',
      dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: 'Paid',
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'inv-2',
      userId: 'worker-4',
      customerName: 'Asha Sengupta',
      customerPhone: '+91 82345 61234',
      amount: 1200,
      items: 'Stitching Services & Decorative Dupatta',
      dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: 'Unpaid',
      createdAt: new Date().toISOString()
    }
  ],
  inventory: [
    {
      id: 'item-1',
      userId: 'worker-4',
      name: 'Cotton Designer Kurti',
      stock: 14,
      price: 850
    },
    {
      id: 'item-2',
      userId: 'worker-4',
      name: 'Embroidered Salwar Suit',
      stock: 6,
      price: 1200
    },
    {
      id: 'item-3',
      userId: 'worker-4',
      name: 'Premium Woolen Shawl',
      stock: 3,
      price: 1800
    }
  ]
};

// Global non-persistent static data for reference matching
export const STATIC_COURSES: Course[] = [
  {
    id: 'course-1',
    title: 'Digital Bookkeeping & Mobile Billing',
    category: 'Micro Business',
    provider: 'Jeevika Academy',
    duration: '6 Hours',
    lessonsCount: 8,
    progress: 80,
    completed: false,
    rating: 4.8
  },
  {
    id: 'course-2',
    title: 'Advanced Electrical Wiring & Circuit Safety',
    category: 'Electrical',
    provider: 'National Skill Development Corp (NSDC)',
    duration: '14 Hours',
    lessonsCount: 12,
    progress: 100,
    completed: true,
    certificateUrl: 'https://images.unsplash.com/photo-1589330694653-ded6df03f754?w=600&h=400&fit=crop',
    rating: 4.9
  },
  {
    id: 'course-3',
    title: 'Professional Home Care & Hospitality Standards',
    category: 'Domestic',
    provider: 'Livelihood Mission',
    duration: '8 Hours',
    lessonsCount: 10,
    progress: 0,
    completed: false,
    rating: 4.7
  },
  {
    id: 'course-4',
    title: 'Organic Fertilizer Making & Soil Health Management',
    category: 'Farming',
    provider: 'ICAR KVK Centre',
    duration: '10 Hours',
    lessonsCount: 6,
    progress: 40,
    completed: false,
    rating: 4.8
  },
  {
    id: 'course-5',
    title: 'Basic GST Filing & Digital Cashbooks',
    category: 'Micro Business',
    provider: 'Government Trade Portal',
    duration: '5 Hours',
    lessonsCount: 5,
    progress: 0,
    completed: false,
    rating: 4.5
  }
];

export const STATIC_SCHEMES: GovScheme[] = [
  {
    id: 'sch-1',
    name: 'Pradhan Mantri Shram Yogi Maan-dhan (PM-SYM)',
    department: 'Ministry of Labour & Employment',
    benefit: '₹3,000 monthly pension post 60 years of age with safety cover.',
    eligibility: 'Unorganized workers aged 18-40 years, monthly income < ₹15,000.',
    requiredDocs: ['Aadhaar Card', 'Savings Bank Account Passbook', 'e-Shram ID'],
    link: 'https://maandhan.in/'
  },
  {
    id: 'sch-2',
    name: 'PM SVANidhi (Street Vendor\'s AtmaNirbhar Nidhi)',
    department: 'Ministry of Housing and Urban Affairs',
    benefit: 'Collateral-free micro business working capital loan of up to ₹10,000 / ₹20,000.',
    eligibility: 'Urban and semi-urban street vendors operational before March 2020.',
    requiredDocs: ['Vending Certificate / Identity Card', 'Aadhaar Card', 'Mobile linked bank account'],
    link: 'https://pmsvanidhi.mohua.gov.in/'
  },
  {
    id: 'sch-3',
    name: 'PM-Kisan Samman Nidhi',
    department: 'Ministry of Agriculture & Farmers Welfare',
    benefit: '₹6,000 direct income support per year paid in 3 equal installments.',
    eligibility: 'All landholding farming families across India with cultivable land.',
    requiredDocs: ['Land ownership records / Khatauni', 'Aadhaar card', 'Bank details'],
    link: 'https://pmkisan.gov.in/'
  },
  {
    id: 'sch-4',
    name: 'Lakhpati Didi Scheme',
    department: 'Ministry of Rural Development',
    benefit: 'Interest-free seed capital of up to ₹1 Lakh and financial literacy training.',
    eligibility: 'Active female members of registered Self-Help Groups (SHGs).',
    requiredDocs: ['SHG Membership Certificate', 'Aadhaar card', 'Bank Passbook', 'Income Self-Declaration'],
    link: 'https://lakhpatididi.gov.in/'
  }
];

export const STATIC_CROPS: CropData[] = [
  {
    id: 'crop-1',
    name: 'Wheat (Malaviya-12)',
    marketPrice: 2275, // ₹ per Quintal (MSP)
    priceTrend: 'up',
    weatherAlert: 'Moderate dry weather expected, suitable for watering cycles.',
    subsidies: ['Fertilizer urea subsidy: ₹242/bag', 'Subsidized drip sprinklers: 80% off'],
    cropCalendar: 'Sowing: Nov-Dec, Harvesting: Mar-Apr'
  },
  {
    id: 'crop-2',
    name: 'Paddy / Rice (Basmati Extra Long)',
    marketPrice: 2183, // ₹ per Quintal
    priceTrend: 'stable',
    weatherAlert: 'Heavy monsoon rains predicted next 48 hours. Ensure active drainage.',
    subsidies: ['Certified seed subsidy: 50% discount at block office'],
    cropCalendar: 'Sowing: Jun-Jul, Harvesting: Nov-Dec'
  },
  {
    id: 'crop-3',
    name: 'Cotton (MCU-5 Premium)',
    marketPrice: 7020, // ₹ per Quintal
    priceTrend: 'up',
    weatherAlert: 'Clear sunshine expected, optimal for pest protection sprays.',
    subsidies: ['Pest control sprayer kits: 100% free for SHG Farmers'],
    cropCalendar: 'Sowing: May-Jun, Harvesting: Oct-Jan'
  },
  {
    id: 'crop-4',
    name: 'Potato (Kufri Jyoti)',
    marketPrice: 1450, // ₹ per Quintal
    priceTrend: 'down',
    weatherAlert: 'Slight night frost risk. Cover sprouting potato beds with mulch.',
    subsidies: ['Cold storage subsidy: 35% reimbursement on rental booking'],
    cropCalendar: 'Sowing: Oct-Nov, Harvesting: Feb-Mar'
  }
];

class LocalDB {
  private cache: DatabaseSchema | null = null;

  constructor() {
    this.init();
  }

  private init() {
    try {
      if (!fs.existsSync(DB_FILE)) {
        fs.writeFileSync(DB_FILE, JSON.stringify(INITIAL_DATA, null, 2));
        this.cache = JSON.parse(JSON.stringify(INITIAL_DATA));
      } else {
        const dataStr = fs.readFileSync(DB_FILE, 'utf-8');
        this.cache = JSON.parse(dataStr);
      }
    } catch (e) {
      console.error('Failed to initialize local JSON DB, falling back to in-memory', e);
      this.cache = JSON.parse(JSON.stringify(INITIAL_DATA));
    }
  }

  private persist() {
    if (this.cache) {
      try {
        fs.writeFileSync(DB_FILE, JSON.stringify(this.cache, null, 2));
      } catch (e) {
        console.error('Failed to persist local JSON DB', e);
      }
    }
  }

  getUsers(): User[] {
    return this.cache?.users || [];
  }

  getUser(id: string): User | undefined {
    return this.getUsers().find(u => u.id === id);
  }

  getUserByEmail(email: string): User | undefined {
    return this.getUsers().find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  addUser(user: User): User {
    if (!this.cache) this.init();
    this.cache!.users.push(user);
    this.persist();
    return user;
  }

  updateUser(id: string, updates: Partial<User>): User | undefined {
    if (!this.cache) this.init();
    const userIndex = this.cache!.users.findIndex(u => u.id === id);
    if (userIndex === -1) return undefined;
    
    this.cache!.users[userIndex] = {
      ...this.cache!.users[userIndex],
      ...updates
    };
    this.persist();
    return this.cache!.users[userIndex];
  }

  getJobs(): Job[] {
    return this.cache?.jobs || [];
  }

  getJob(id: string): Job | undefined {
    return this.getJobs().find(j => j.id === id);
  }

  addJob(job: Job): Job {
    if (!this.cache) this.init();
    this.cache!.jobs.unshift(job);
    this.persist();
    return job;
  }

  deleteJob(id: string): boolean {
    if (!this.cache) this.init();
    const originalLength = this.cache!.jobs.length;
    this.cache!.jobs = this.cache!.jobs.filter(j => j.id !== id);
    if (this.cache!.jobs.length !== originalLength) {
      this.persist();
      return true;
    }
    return false;
  }

  getApplications(): Application[] {
    return this.cache?.applications || [];
  }

  getApplication(id: string): Application | undefined {
    return this.getApplications().find(a => a.id === id);
  }

  addApplication(app: Application): Application {
    if (!this.cache) this.init();
    this.cache!.applications.unshift(app);
    this.persist();
    return app;
  }

  updateApplicationStatus(id: string, status: Application['status']): Application | undefined {
    if (!this.cache) this.init();
    const appIndex = this.cache!.applications.findIndex(a => a.id === id);
    if (appIndex === -1) return undefined;

    this.cache!.applications[appIndex].status = status;
    this.persist();
    return this.cache!.applications[appIndex];
  }

  getReviews(): Review[] {
    return this.cache?.reviews || [];
  }

  addReview(review: Review): Review {
    if (!this.cache) this.init();
    this.cache!.reviews.unshift(review);
    this.persist();
    return review;
  }

  // Wallet operations
  getTransactions(userId: string): WalletTransaction[] {
    return (this.cache?.transactions || []).filter(tx => tx.userId === userId);
  }

  addTransaction(tx: WalletTransaction): WalletTransaction {
    if (!this.cache) this.init();
    if (!this.cache!.transactions) this.cache!.transactions = [];
    this.cache!.transactions.unshift(tx);
    
    // Dynamically adjust user balance
    const user = this.getUser(tx.userId);
    if (user) {
      const currentBal = user.walletBalance || 0;
      const netChange = tx.type === 'credit' ? tx.amount : -tx.amount;
      this.updateUser(tx.userId, { walletBalance: Math.max(0, currentBal + netChange) });
    }

    this.persist();
    return tx;
  }

  // Invoices operations
  getInvoices(userId: string): BusinessInvoice[] {
    return (this.cache?.invoices || []).filter(inv => inv.userId === userId);
  }

  addInvoice(inv: BusinessInvoice): BusinessInvoice {
    if (!this.cache) this.init();
    if (!this.cache!.invoices) this.cache!.invoices = [];
    this.cache!.invoices.unshift(inv);
    this.persist();
    return inv;
  }

  updateInvoiceStatus(id: string, status: BusinessInvoice['status']): BusinessInvoice | undefined {
    if (!this.cache) this.init();
    const index = this.cache!.invoices.findIndex(inv => inv.id === id);
    if (index === -1) return undefined;
    this.cache!.invoices[index].status = status;
    this.persist();
    return this.cache!.invoices[index];
  }

  // Inventory operations
  getInventory(userId: string): InventoryItem[] {
    return (this.cache?.inventory || []).filter(i => i.userId === userId);
  }

  addInventoryItem(item: InventoryItem): InventoryItem {
    if (!this.cache) this.init();
    if (!this.cache!.inventory) this.cache!.inventory = [];
    this.cache!.inventory.push(item);
    this.persist();
    return item;
  }

  updateInventoryStock(id: string, stock: number): InventoryItem | undefined {
    if (!this.cache) this.init();
    const index = this.cache!.inventory.findIndex(i => i.id === id);
    if (index === -1) return undefined;
    this.cache!.inventory[index].stock = stock;
    this.persist();
    return this.cache!.inventory[index];
  }
}

export const db = new LocalDB();
