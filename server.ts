import express, { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { db, STATIC_CROPS, STATIC_SCHEMES, STATIC_COURSES } from './server/db';
import { 
  User, Job, Application, Review, AIRecommendation, 
  WalletTransaction, BusinessInvoice, InventoryItem 
} from './src/types';

// Initialize Gemini Client
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
  console.log('Gemini API initialized successfully.');
} else {
  console.warn('GEMINI_API_KEY environment variable is not defined. Falling back to local AI simulation.');
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Mock Session / Active User context
  let currentUserId: string | null = null;

  // API ROUTES FIRST

  // Auth & Session
  app.get('/api/auth/me', (req: Request, res: Response) => {
    if (!currentUserId) {
      return res.json(null);
    }
    const user = db.getUser(currentUserId);
    if (!user) {
      return res.json(null);
    }
    res.json(user);
  });

  app.get('/api/auth/users', (req: Request, res: Response) => {
    res.json(db.getUsers());
  });

  app.post('/api/auth/switch', (req: Request, res: Response) => {
    const { userId } = req.body;
    const user = db.getUser(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    currentUserId = userId;
    res.json({ success: true, user });
  });

  app.post('/api/auth/logout', (req: Request, res: Response) => {
    currentUserId = null;
    res.json({ success: true });
  });

  app.post('/api/auth/register', (req: Request, res: Response) => {
    const { name, email, role, phone, location, gender } = req.body;
    if (!name || !email || !role || !phone || !location) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const existingUser = db.getUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const id = `${role}-${Date.now()}`;
    const newUser: User = {
      id,
      name,
      email,
      role,
      phone,
      location,
      gender: gender || 'female',
      skills: role === 'worker' ? [] : undefined,
      experience: role === 'worker' ? '' : undefined,
      bio: '',
      avatarUrl: `https://images.unsplash.com/photo-${role === 'worker' ? '1540569014015-19a7be504e3a' : '1519085360753-af0119f7cbe7'}?w=150&h=150&fit=crop&crop=faces`,
      walletBalance: 2500.00, // starting balance for new users
      aadhaarVerified: false
    };

    db.addUser(newUser);
    currentUserId = id;
    res.status(201).json(newUser);
  });

  // Jobs
  app.get('/api/jobs', (req: Request, res: Response) => {
    const { category, search, location } = req.query;
    let filteredJobs = db.getJobs();

    if (category && category !== 'All') {
      filteredJobs = filteredJobs.filter(j => j.category.toLowerCase() === (category as string).toLowerCase());
    }

    if (search) {
      const q = (search as string).toLowerCase();
      filteredJobs = filteredJobs.filter(j => 
        j.title.toLowerCase().includes(q) || 
        j.company.toLowerCase().includes(q) || 
        j.description.toLowerCase().includes(q)
      );
    }

    if (location) {
      const loc = (location as string).toLowerCase();
      filteredJobs = filteredJobs.filter(j => j.location.toLowerCase().includes(loc));
    }

    res.json(filteredJobs);
  });

  app.get('/api/jobs/:id', (req: Request, res: Response) => {
    const job = db.getJob(req.params.id);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    res.json(job);
  });

  app.post('/api/jobs', (req: Request, res: Response) => {
    const employer = db.getUser(currentUserId);
    if (!employer || employer.role !== 'employer') {
      return res.status(403).json({ error: 'Only employers can post jobs' });
    }

    const { title, company, description, category, location, wageRate, wagePeriod, type, requirements } = req.body;
    if (!title || !company || !description || !category || !location || !wageRate || !wagePeriod || !type) {
      return res.status(400).json({ error: 'Missing required job fields' });
    }

    const newJob: Job = {
      id: `job-${Date.now()}`,
      employerId: employer.id,
      employerName: employer.name,
      title,
      company,
      description,
      category,
      location,
      wageRate: Number(wageRate),
      wagePeriod,
      type,
      requirements: Array.isArray(requirements) ? requirements : [requirements],
      createdAt: new Date().toISOString()
    };

    db.addJob(newJob);
    res.status(201).json(newJob);
  });

  app.delete('/api/jobs/:id', (req: Request, res: Response) => {
    const job = db.getJob(req.params.id);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    if (job.employerId !== currentUserId) {
      return res.status(403).json({ error: 'You can only delete your own posted jobs' });
    }

    db.deleteJob(req.params.id);
    res.json({ success: true });
  });

  // Applications
  app.get('/api/applications', (req: Request, res: Response) => {
    const user = db.getUser(currentUserId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const allApps = db.getApplications();
    if (user.role === 'worker') {
      const workerApps = allApps.filter(a => a.workerId === user.id);
      res.json(workerApps);
    } else {
      const employerJobs = db.getJobs().filter(j => j.employerId === user.id);
      const jobIds = employerJobs.map(j => j.id);
      const employerApps = allApps.filter(a => jobIds.includes(a.jobId));
      res.json(employerApps);
    }
  });

  app.post('/api/applications', (req: Request, res: Response) => {
    const worker = db.getUser(currentUserId);
    if (!worker || worker.role !== 'worker') {
      return res.status(403).json({ error: 'Only workers can apply for jobs' });
    }

    const { jobId, coverNote } = req.body;
    if (!jobId) {
      return res.status(400).json({ error: 'Job ID is required' });
    }

    const job = db.getJob(jobId);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    const alreadyApplied = db.getApplications().some(a => a.jobId === jobId && a.workerId === worker.id);
    if (alreadyApplied) {
      return res.status(400).json({ error: 'You have already applied for this job' });
    }

    const newApp: Application = {
      id: `app-${Date.now()}`,
      jobId,
      workerId: worker.id,
      workerName: worker.name,
      workerPhone: worker.phone,
      workerLocation: worker.location,
      workerSkills: worker.skills || [],
      workerExperience: worker.experience || 'Not specified',
      status: 'Applied',
      appliedAt: new Date().toISOString(),
      coverNote,
      jobTitle: job.title,
      company: job.company
    };

    db.addApplication(newApp);
    res.status(201).json(newApp);
  });

  app.patch('/api/applications/:id/status', (req: Request, res: Response) => {
    const employer = db.getUser(currentUserId);
    if (!employer || employer.role !== 'employer') {
      return res.status(403).json({ error: 'Only employers can update application status' });
    }

    const { status } = req.body;
    if (!status || !['Applied', 'Shortlisted', 'Hired', 'Rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid or missing status value' });
    }

    const app = db.getApplication(req.params.id);
    if (!app) {
      return res.status(404).json({ error: 'Application not found' });
    }

    const job = db.getJob(app.jobId);
    if (!job || job.employerId !== employer.id) {
      return res.status(403).json({ error: 'Unauthorized to update this application status' });
    }

    const updatedApp = db.updateApplicationStatus(req.params.id, status);

    // If application status becomes Hired, trigger automatic wallet credit of ₹1000 signon/joining bonus simulated
    if (status === 'Hired') {
      db.addTransaction({
        id: `tx-auto-${Date.now()}`,
        userId: app.workerId,
        type: 'credit',
        amount: 1000,
        title: `Joining Bonus: ${job.title} at ${job.company}`,
        timestamp: new Date().toISOString(),
        category: 'Wage',
        status: 'Completed'
      });
    }

    res.json(updatedApp);
  });

  // Profile updates
  app.put('/api/profile', (req: Request, res: Response) => {
    const { skills, experience, bio, location, phone, aadhaarVerified } = req.body;
    
    const updatedUser = db.updateUser(currentUserId!, {
      skills: Array.isArray(skills) ? skills : undefined,
      experience,
      bio,
      location,
      phone,
      aadhaarVerified: aadhaarVerified !== undefined ? aadhaarVerified : undefined
    });

    if (!updatedUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    const allApps = db.getApplications();
    allApps.forEach(a => {
      if (a.workerId === currentUserId) {
        if (location) a.workerLocation = location;
        if (phone) a.workerPhone = phone;
        if (skills) a.workerSkills = skills;
        if (experience) a.workerExperience = experience;
      }
    });

    res.json(updatedUser);
  });

  // Digital Wallet API
  app.get('/api/wallet/transactions', (req: Request, res: Response) => {
    if (!currentUserId) return res.status(401).json({ error: 'Unauthorized' });
    res.json(db.getTransactions(currentUserId));
  });

  app.post('/api/wallet/transactions', (req: Request, res: Response) => {
    if (!currentUserId) return res.status(401).json({ error: 'Unauthorized' });
    const { type, amount, title, category } = req.body;
    if (!type || !amount || !title || !category) {
      return res.status(400).json({ error: 'Missing required transaction details' });
    }

    const newTx: WalletTransaction = {
      id: `tx-${Date.now()}`,
      userId: currentUserId,
      type,
      amount: Number(amount),
      title,
      timestamp: new Date().toISOString(),
      category,
      status: 'Completed'
    };

    db.addTransaction(newTx);
    res.status(201).json(newTx);
  });

  // Micro-Business Invoices API
  app.get('/api/business/invoices', (req: Request, res: Response) => {
    if (!currentUserId) return res.status(401).json({ error: 'Unauthorized' });
    res.json(db.getInvoices(currentUserId));
  });

  app.post('/api/business/invoices', (req: Request, res: Response) => {
    if (!currentUserId) return res.status(401).json({ error: 'Unauthorized' });
    const { customerName, customerPhone, amount, items, dueDate } = req.body;
    if (!customerName || !amount || !items || !dueDate) {
      return res.status(400).json({ error: 'Missing customer details or billing items' });
    }

    const newInv: BusinessInvoice = {
      id: `inv-${Date.now()}`,
      userId: currentUserId,
      customerName,
      customerPhone: customerPhone || '',
      amount: Number(amount),
      items,
      dueDate,
      status: 'Unpaid',
      createdAt: new Date().toISOString()
    };

    db.addInvoice(newInv);
    res.status(201).json(newInv);
  });

  app.patch('/api/business/invoices/:id/status', (req: Request, res: Response) => {
    const { status } = req.body;
    if (!status) return res.status(400).json({ error: 'Status is required' });
    
    const updated = db.updateInvoiceStatus(req.params.id, status);
    if (!updated) return res.status(404).json({ error: 'Invoice not found' });
    
    // If invoice is marked Paid, automatically credit user wallet with that business revenue!
    if (status === 'Paid') {
      db.addTransaction({
        id: `tx-inv-${Date.now()}`,
        userId: updated.userId,
        type: 'credit',
        amount: updated.amount,
        title: `Invoice Paid: ${updated.customerName}`,
        timestamp: new Date().toISOString(),
        category: 'Business',
        status: 'Completed'
      });
    }

    res.json(updated);
  });

  // Micro-Business Inventory API
  app.get('/api/business/inventory', (req: Request, res: Response) => {
    if (!currentUserId) return res.status(401).json({ error: 'Unauthorized' });
    res.json(db.getInventory(currentUserId));
  });

  app.post('/api/business/inventory', (req: Request, res: Response) => {
    if (!currentUserId) return res.status(401).json({ error: 'Unauthorized' });
    const { name, stock, price } = req.body;
    if (!name || stock === undefined || price === undefined) {
      return res.status(400).json({ error: 'Missing inventory name, stock count, or selling price' });
    }

    const newItem: InventoryItem = {
      id: `item-${Date.now()}`,
      userId: currentUserId,
      name,
      stock: Number(stock),
      price: Number(price)
    };

    db.addInventoryItem(newItem);
    res.status(201).json(newItem);
  });

  app.patch('/api/business/inventory/:id/stock', (req: Request, res: Response) => {
    const { stock } = req.body;
    if (stock === undefined) return res.status(400).json({ error: 'Stock count is required' });
    const updated = db.updateInventoryStock(req.params.id, Number(stock));
    if (!updated) return res.status(404).json({ error: 'Item not found' });
    res.json(updated);
  });

  // Agricultural crops, welfare schemes, and skills list API
  app.get('/api/farmer/crops', (req: Request, res: Response) => {
    res.json(STATIC_CROPS);
  });

  app.get('/api/schemes', (req: Request, res: Response) => {
    res.json(STATIC_SCHEMES);
  });

  app.get('/api/learning/courses', (req: Request, res: Response) => {
    res.json(STATIC_COURSES);
  });

  // AI Career Advice Chat & Recommendation Powered by Gemini
  app.post('/api/ai/chat', async (req: Request, res: Response) => {
    const { message, chatHistory } = req.body;
    if (!message) return res.status(400).json({ error: 'Message is required' });

    const worker = db.getUser(currentUserId || 'worker-1');
    const systemInstruction = `
You are 'Jeevika', a premium, highly supportive, and dignified FinTech and livelihood advisor built by Jeevika.
Your focus is to provide smart, honest, and highly practical micro-financial planning, crop analysis, government benefit guidance, or interview preparation tips to India's hard-working unorganized workers, farmers, and women entrepreneurs.

Current User Profile:
- Name: ${worker?.name || 'User'}
- Role: ${worker?.role || 'worker'}
- Location: ${worker?.location || 'India'}
- Skills: ${(worker?.skills || []).join(', ') || 'Not specified'}
- Experience: ${worker?.experience || 'Not specified'}
- Wallet Balance: ₹${worker?.walletBalance || 0}

Guidelines for responding:
1. Speak with professional, humble, warm composure. Do not use complex corporate jargon. Keep your response highly readable, structured, and action-oriented.
2. If asked about nearby jobs, suggest realistic local listings or categories (Plumbing, Electrical, Delivery, Masonry, Tailoring, Cooking).
3. If asked about saving money or business planning, give clear numeric steps, budgets, and suggest micro-loans or schemes like PM SVANidhi or Lakhpati Didi.
4. If asked about crops or agriculture, mention ICAR advisory, fertilizer subsidies, and suggest optimal market timing.
5. Support multi-language phrases seamlessly. Keep responses under 150 words.
`;

    if (ai) {
      try {
        const formattedContents = [
          { text: message }
        ];

        const response = await ai.models.generateContent({
          model: 'gemini-3.5-flash',
          contents: formattedContents,
          config: {
            systemInstruction: systemInstruction,
            temperature: 0.7
          }
        });

        return res.json({ reply: response.text || "I am here to guide you to better opportunities." });
      } catch (err) {
        console.error('Gemini chat failed, running fallback simulation:', err);
      }
    }

    // High quality local simulation fallback in case of no API keys
    const text = message.toLowerCase();
    let reply = `Dhanyawad ${worker?.name || 'Sir/Ma\'am'} for reaching out to Jeevika. `;
    
    if (text.includes('job') || text.includes('work') || text.includes('salary')) {
      reply += `Based on your verified trade location in ${worker?.location || 'India'}, I suggest applying to 'CP Facility Services' or 'BuildWell Constructions'. Plumbers and electricians are in urgent demand today with average daily wages of ₹700 - ₹900. Try building your EarnIndia QR Skill Passport to attract supervisors instantly!`;
    } else if (text.includes('crop') || text.includes('farmer') || text.includes('agriculture') || text.includes('soil')) {
      reply += `For agricultural productivity in ${worker?.location || 'Anand, Gujarat'}, I recommend soil testing for optimal nitrogen levels. The current MSP for Wheat is ₹2275/Quintal, and prices are trending upwards. You are also eligible for the 50% seed block discount.`;
    } else if (text.includes('business') || text.includes('woman') || text.includes('entrepreneur') || text.includes('loan')) {
      reply += `Under the Lakhpati Didi Initiative, women entrepreneurs can claim collateral-free micro-business seed capital up to ₹1 Lakh. I recommend opening a digital ledger in your Micro Business Hub here to track invoices and unlock high loan scores.`;
    } else if (text.includes('benefit') || text.includes('scheme') || text.includes('government') || text.includes('help')) {
      reply += `You should register for the PM Shram Yogi Maan-dhan (PM-SYM) pension. Since your profile lists active trade certifications, claiming an e-Shram identity card will unlock direct insurance cover of up to ₹2 Lakhs in case of site accidents.`;
    } else {
      reply += `I am your personal livelihood assistant. I can guide you on getting daily-wage jobs, starting micro-businesses with interest-free government loans, tracking your wallet savings, or downloading certified skills passes. What can I calculate or search for you today?`;
    }

    await new Promise(resolve => setTimeout(resolve, 800));
    res.json({ reply });
  });

  // Original AI recommender route preserved
  app.post('/api/ai/recommend', async (req: Request, res: Response) => {
    const { skills, experience, bio } = req.body;
    
    if (!skills || !Array.isArray(skills) || skills.length === 0) {
      return res.status(400).json({ error: 'Please provide at least one skill' });
    }

    const promptText = `
You are an expert blue-collar employment advisor in India on the platform "EarnIndia".
Analyze this worker's profile:
Skills: ${skills.join(', ')}
Experience: ${experience || 'Not specified'}
Bio/Background: ${bio || 'Not specified'}

Tasks:
1. Identify 2-3 specific blue-collar job categories that perfectly match their skills. Standard categories include: Plumbing, Electrical, Masonry, Carpentry, Painting, Cleaning, Cooking, Security, Gardening, Delivery, Welding, Machining.
2. Write a professional and dignified 2-3 sentence resume summary for this worker. Use clear, simple, active, and encouraging English that makes them stand out to employers. Avoid corporate jargon; keep it honest, practical, and hardworking.
3. Provide 3 practical on-the-job safety or professionalism tips tailored to their trade.

Your response MUST be a single JSON object matching the following structure exactly (no other text around it):
{
  "recommendedCategories": ["Category 1", "Category 2"],
  "resumeSummary": "The 2-3 sentence professional summary...",
  "tips": [
    "Practical Tip 1",
    "Practical Tip 2",
    "Practical Tip 3"
  ]
}
`;

    if (ai) {
      try {
        const response = await ai.models.generateContent({
          model: 'gemini-3.5-flash',
          contents: promptText,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                recommendedCategories: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: 'List of matching blue-collar job categories.'
                },
                resumeSummary: {
                  type: Type.STRING,
                  description: 'Dignified and polished professional summary for their profile.'
                },
                tips: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: 'Three highly practical trade-specific safety or professional tips.'
                }
              },
              required: ['recommendedCategories', 'resumeSummary', 'tips']
            }
          }
        });

        const jsonText = response.text || '';
        const recommendation: AIRecommendation = JSON.parse(jsonText.trim());
        return res.json(recommendation);
      } catch (err) {
        console.error('Gemini API call failed, generating simulated smart recommendation:', err);
      }
    }

    const matchedCategories: string[] = [];
    const lowerSkills = skills.map(s => s.toLowerCase());

    if (lowerSkills.some(s => s.includes('plumb') || s.includes('pipe') || s.includes('leak') || s.includes('water'))) {
      matchedCategories.push('Plumbing');
    }
    if (lowerSkills.some(s => s.includes('wire') || s.includes('electr') || s.includes('light') || s.includes('meter') || s.includes('switch'))) {
      matchedCategories.push('Electrical');
    }
    if (lowerSkills.some(s => s.includes('cook') || s.includes('food') || s.includes('kitchen') || s.includes('meal') || s.includes('chef'))) {
      matchedCategories.push('Cooking');
    }
    if (lowerSkills.some(s => s.includes('clean') || s.includes('house') || s.includes('dust') || s.includes('wash') || s.includes('maid'))) {
      matchedCategories.push('Cleaning');
    }
    if (lowerSkills.some(s => s.includes('brick') || s.includes('mason') || s.includes('cement') || s.includes('wall') || s.includes('stone'))) {
      matchedCategories.push('Masonry');
    }
    if (lowerSkills.some(s => s.includes('wood') || s.includes('carp') || s.includes('furnit') || s.includes('table') || s.includes('chair'))) {
      matchedCategories.push('Carpentry');
    }
    if (lowerSkills.some(s => s.includes('drive') || s.includes('bike') || s.includes('car') || s.includes('deliv') || s.includes('ride'))) {
      matchedCategories.push('Delivery');
    }

    if (matchedCategories.length === 0) {
      matchedCategories.push('General Labor', 'Maintenance');
    }

    const formattedSkills = skills.slice(0, 3).join(', ');
    const simSummary = `Reliable and disciplined worker skilled in ${formattedSkills}${experience ? ` with ${experience}` : ''}. Hardworking, focused on safety, and committed to completing all assigned tasks with professional quality and high integrity.`;
    
    const fallbackRec: AIRecommendation = {
      recommendedCategories: matchedCategories,
      resumeSummary: simSummary,
      tips: [
        'Always inspect your primary tools before starting a task to ensure maximum safety.',
        'Communicate estimated completion times clearly with employers and explain the work process.',
        'Request necessary on-site safety equipment (such as helmets, boots, or gloves) before starting heavy tasks.'
      ]
    };

    await new Promise(resolve => setTimeout(resolve, 1000));
    res.json(fallbackRec);
  });

  // Vite integration
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
