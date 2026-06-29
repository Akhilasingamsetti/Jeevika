import React, { useState } from 'react';
import { Job } from '../types';
import { Plus, Trash2, ArrowLeft, Sparkles, Check, ClipboardList, Briefcase, IndianRupee } from 'lucide-react';

interface PostJobFormProps {
  onPostSuccess: (newJob: Job) => void;
  onCancel: () => void;
}

const CATEGORIES = [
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

export default function PostJobForm({ onPostSuccess, onCancel }: PostJobFormProps) {
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [location, setLocation] = useState('');
  const [wageRate, setWageRate] = useState('');
  const [wagePeriod, setWagePeriod] = useState<'hour' | 'day' | 'month'>('day');
  const [type, setType] = useState<'Full-time' | 'Daily Wage' | 'Contract'>('Daily Wage');
  const [description, setDescription] = useState('');
  
  // Custom Requirements Tags
  const [requirements, setRequirements] = useState<string[]>([]);
  const [newReq, setNewReq] = useState('');

  // UI States
  const [isPosting, setIsPosting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleAddRequirement = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanReq = newReq.trim();
    if (cleanReq && !requirements.includes(cleanReq)) {
      setRequirements([...requirements, cleanReq]);
      setNewReq('');
    }
  };

  const handleRemoveRequirement = (idxToRemove: number) => {
    setRequirements(requirements.filter((_, idx) => idx !== idxToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !company || !location || !wageRate || !description) {
      setErrorMsg('Please fill in all mandatory fields.');
      return;
    }

    setIsPosting(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          company,
          category,
          location,
          wageRate: Number(wageRate),
          wagePeriod,
          type,
          description,
          requirements
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to post job');

      setShowSuccess(true);
      setTimeout(() => {
        onPostSuccess(data);
      }, 1500);

    } catch (err: any) {
      setErrorMsg(err.message || 'Something went wrong while posting.');
    } finally {
      setIsPosting(false);
    }
  };

  return (
    <div id="post-job-form-root" className="max-w-3xl mx-auto text-left bg-white rounded-2xl border border-neutral-200 p-6 md:p-8 shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-2 mb-6 border-b border-neutral-150 pb-4">
        <button
          onClick={onCancel}
          className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600 transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h2 className="text-xl font-bold text-neutral-900 flex items-center gap-1.5">
            <Briefcase className="h-5 w-5 text-neutral-500" />
            Post a New Blue-Collar Job
          </h2>
          <p className="text-xs text-neutral-500 mt-1">Provide clear wage and location details to find local workers instantly.</p>
        </div>
      </div>

      {showSuccess ? (
        <div className="py-12 text-center space-y-3">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-600">
            <Check className="h-8 w-8" />
          </div>
          <h3 className="text-base font-bold text-neutral-900">Job Posted Successfully!</h3>
          <p className="text-xs text-neutral-500">Redirecting you to the recruiter dashboard...</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {errorMsg && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-800">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Title */}
            <div>
              <label className="block text-xs font-bold text-neutral-900 uppercase tracking-wider mb-1.5">
                Job Title *
              </label>
              <input
                id="input-post-title"
                type="text"
                placeholder="e.g. Concrete Mason, Assistant Electrician"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none"
                required
              />
            </div>

            {/* Company */}
            <div>
              <label className="block text-xs font-bold text-neutral-900 uppercase tracking-wider mb-1.5">
                Company / Agency Name *
              </label>
              <input
                id="input-post-company"
                type="text"
                placeholder="e.g. BuildWell Constructions"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Category */}
            <div>
              <label className="block text-xs font-bold text-neutral-900 uppercase tracking-wider mb-1.5">
                Category Trade *
              </label>
              <select
                id="select-post-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none"
              >
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Location */}
            <div>
              <label className="block text-xs font-bold text-neutral-900 uppercase tracking-wider mb-1.5">
                Job Location / Site Area *
              </label>
              <input
                id="input-post-location"
                type="text"
                placeholder="e.g. Noida, Sector 150 site"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none"
                required
              />
            </div>
          </div>

          {/* Wage details & Payout */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-neutral-50 rounded-xl p-5 border border-neutral-150">
            {/* Wage rate */}
            <div>
              <label className="block text-xs font-bold text-neutral-900 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <IndianRupee className="h-3.5 w-3.5 text-neutral-400" />
                Wage Rate (INR) *
              </label>
              <input
                id="input-post-wage"
                type="number"
                placeholder="e.g. 800"
                value={wageRate}
                onChange={(e) => setWageRate(e.target.value)}
                className="w-full rounded-xl border border-neutral-200 px-3.5 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none bg-white"
                required
              />
            </div>

            {/* Wage period */}
            <div>
              <label className="block text-xs font-bold text-neutral-900 uppercase tracking-wider mb-1.5">
                Payout Period *
              </label>
              <select
                id="select-post-period"
                value={wagePeriod}
                onChange={(e) => setWagePeriod(e.target.value as any)}
                className="w-full rounded-xl border border-neutral-200 px-3.5 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none bg-white"
              >
                <option value="hour">per hour</option>
                <option value="day">per day</option>
                <option value="month">per month</option>
              </select>
            </div>

            {/* Work Type */}
            <div>
              <label className="block text-xs font-bold text-neutral-900 uppercase tracking-wider mb-1.5">
                Contract Type *
              </label>
              <select
                id="select-post-type"
                value={type}
                onChange={(e) => setType(e.target.value as any)}
                className="w-full rounded-xl border border-neutral-200 px-3.5 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none bg-white"
              >
                <option value="Daily Wage">Daily Wage</option>
                <option value="Full-time">Full-time</option>
                <option value="Contract">Contract</option>
              </select>
            </div>
          </div>

          {/* Job Description */}
          <div>
            <label className="block text-xs font-bold text-neutral-900 uppercase tracking-wider mb-1.5">
              Work Description *
            </label>
            <textarea
              id="input-post-desc"
              rows={4}
              placeholder="Describe the tasks, working environment, hours, and if food/housing is provided on-site."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-neutral-200 p-3 text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none"
              required
            />
          </div>

          {/* Job Requirements */}
          <div>
            <label className="block text-xs font-bold text-neutral-900 uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <ClipboardList className="h-4 w-4 text-neutral-400" />
              Requirements & Equipment
            </label>

            {/* Requirement Tag builder */}
            <div className="flex gap-2 mb-3">
              <input
                id="input-post-req"
                type="text"
                placeholder="e.g. Minimum 3 years exp, carried safety helmet"
                value={newReq}
                onChange={(e) => setNewReq(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddRequirement(e))}
                className="flex-1 rounded-xl border border-neutral-200 px-3.5 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none"
              />
              <button
                id="btn-add-req-plus"
                type="button"
                onClick={handleAddRequirement}
                className="rounded-xl bg-neutral-100 p-2 text-neutral-600 hover:bg-neutral-200 hover:text-neutral-900 transition-colors"
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>

            {/* List of Requirements */}
            {requirements.length > 0 && (
              <ul className="rounded-xl border border-neutral-250 p-3 space-y-2 bg-neutral-50">
                {requirements.map((req, idx) => (
                  <li key={idx} className="flex items-center justify-between text-xs text-neutral-700 font-medium">
                    <span>• {req}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveRequirement(idx)}
                      className="text-red-500 hover:text-red-700 p-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-150">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-xl border border-neutral-200 px-5 py-2.5 text-xs font-bold text-neutral-600 hover:bg-neutral-50 transition-colors"
            >
              Cancel
            </button>
            <button
              id="btn-submit-post-job"
              type="submit"
              disabled={isPosting}
              className="rounded-xl bg-neutral-900 px-6 py-2.5 text-xs font-bold text-white hover:bg-neutral-800 transition-colors disabled:opacity-50 flex items-center gap-1.5"
            >
              {isPosting ? 'Posting...' : 'Post Job Now'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
