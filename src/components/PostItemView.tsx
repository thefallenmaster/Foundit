import React, { useRef, useState } from 'react';
import { ImagePlus, ShieldCheck, Trash2 } from 'lucide-react';
import { compressImageFile } from '../lib/imageUtils';
import { maskContactString, toLocalDateTimeInputValue } from '../lib/format';
import {
  CAMPUS_LOCATIONS,
  CATEGORIES,
  DEPARTMENTS,
  type ContactPreference,
  type ItemCategory,
  type ItemType,
  type LostFoundItem,
  type UserPreferences,
} from '../types';

interface PostItemViewProps {
  prefs: UserPreferences;
  onUpdatePrefs: (patch: Partial<UserPreferences>) => void;
  onCreateItem: (item: LostFoundItem) => { ok: boolean; error?: string };
}

interface FormErrors {
  title?: string;
  location?: string;
  description?: string;
  photo?: string;
  verificationQuestion?: string;
  maskedContact?: string;
  submit?: string;
}

export const PostItemView: React.FC<PostItemViewProps> = ({
  prefs,
  onUpdatePrefs,
  onCreateItem,
}) => {
  const [type, setType] = useState<ItemType>('found');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ItemCategory>('Electronics');
  const [location, setLocation] = useState('Library');
  const [spotDetail, setSpotDetail] = useState('');
  const [occurredAt, setOccurredAt] = useState(() => toLocalDateTimeInputValue());
  const [description, setDescription] = useState('');
  const [verificationQuestion, setVerificationQuestion] = useState('');
  const [contactPreference, setContactPreference] = useState<ContactPreference>('in-app');
  const [rawContact, setRawContact] = useState('');
  const [posterName, setPosterName] = useState(
    prefs.defaultName === 'You' ? '' : prefs.defaultName
  );
  const [posterDepartment, setPosterDepartment] = useState(prefs.defaultDepartment || 'CSE');

  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);
  const [photoSizeKB, setPhotoSizeKB] = useState<number | null>(null);
  const [compressing, setCompressing] = useState(false);

  const [errors, setErrors] = useState<FormErrors>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrors((prev) => ({ ...prev, photo: undefined }));
    setCompressing(true);
    const result = await compressImageFile(file);
    setCompressing(false);

    if (!result.ok || !result.dataUrl) {
      setErrors((prev) => ({ ...prev, photo: result.error || 'Could not load image.' }));
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setPhotoDataUrl(result.dataUrl);
    setPhotoSizeKB(result.sizeKB ?? null);
  };

  const handleRemovePhoto = () => {
    setPhotoDataUrl(undefined);
    setPhotoSizeKB(null);
    setErrors((prev) => ({ ...prev, photo: undefined }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: FormErrors = {};

    if (title.trim().length < 3) {
      nextErrors.title = 'Enter a short, clear item title (at least 3 characters).';
    }
    if (!location.trim()) {
      nextErrors.location = 'Specify a campus location.';
    }
    if (description.trim().length < 10) {
      nextErrors.description = 'Add a brief description (at least 10 characters).';
    }
    if (type === 'found' && verificationQuestion.trim().length < 6) {
      nextErrors.verificationQuestion =
        'Add a quick verification question so only the true owner can claim it.';
    }
    if (contactPreference === 'masked-contact' && !rawContact.trim()) {
      nextErrors.maskedContact = 'Enter a college email or roll number to mask and display.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const cleanName = posterName.trim() || 'You';
    const parsedDate = new Date(occurredAt);
    const isoOccurred = Number.isNaN(parsedDate.getTime())
      ? new Date().toISOString()
      : parsedDate.toISOString();

    const newItem: LostFoundItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      type,
      status: 'open',
      title: title.trim(),
      category,
      location: location.trim(),
      spotDetail: spotDetail.trim() || undefined,
      occurredAt: isoOccurred,
      createdAt: Date.now(),
      description: description.trim(),
      photoDataUrl,
      verificationQuestion:
        type === 'found' ? verificationQuestion.trim() : undefined,
      posterName: cleanName,
      posterDepartment,
      contactPreference,
      maskedContact:
        contactPreference === 'masked-contact'
          ? maskContactString(rawContact)
          : undefined,
      isOwnPost: true,
    };

    const result = onCreateItem(newItem);
    if (!result.ok) {
      setErrors({ submit: result.error });
      return;
    }

    if (cleanName !== 'You' || posterDepartment !== prefs.defaultDepartment) {
      onUpdatePrefs({
        defaultName: cleanName,
        defaultDepartment: posterDepartment,
      });
    }
  };

  const previewMasked = rawContact.trim() ? maskContactString(rawContact) : '';

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl md:text-[28px] font-semibold tracking-tight text-neutral-900 dark:text-neutral-100 leading-tight">
          Post an item
        </h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          Keep details specific enough to recognize, without exposing sensitive info publicly.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-6 p-5 sm:p-6 rounded-2xl bg-white dark:bg-zinc-900/50 border border-neutral-200 dark:border-neutral-800"
      >
        {/* Top segmented switch: Lost vs Found */}
        <div
          role="radiogroup"
          aria-label="Report type"
          className="grid grid-cols-2 p-1 rounded-xl bg-neutral-100 dark:bg-zinc-900 border border-neutral-200/70 dark:border-neutral-800"
        >
          <button
            type="button"
            role="radio"
            aria-checked={type === 'lost'}
            onClick={() => {
              setType('lost');
              setErrors((prev) => ({ ...prev, verificationQuestion: undefined }));
            }}
            className={`min-h-[44px] rounded-lg text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-neutral-100 ${
              type === 'lost'
                ? 'bg-white dark:bg-zinc-800 text-rose-700 dark:text-rose-300 border border-neutral-200/80 dark:border-neutral-700'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 border border-transparent'
            }`}
          >
            I Lost Something
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={type === 'found'}
            onClick={() => setType('found')}
            className={`min-h-[44px] rounded-lg text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-neutral-100 ${
              type === 'found'
                ? 'bg-white dark:bg-zinc-800 text-emerald-700 dark:text-emerald-300 border border-neutral-200/80 dark:border-neutral-700'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 border border-transparent'
            }`}
          >
            I Found Something
          </button>
        </div>

        {/* Title */}
        <div className="space-y-1.5">
          <label
            htmlFor="post-title"
            className="block text-sm font-medium text-neutral-900 dark:text-neutral-100"
          >
            Item title <span className="text-rose-500">*</span>
          </label>
          <input
            id="post-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={80}
            placeholder={
              type === 'found'
                ? 'e.g., Black Casio scientific calculator'
                : 'e.g., Silver steel water bottle (750ml)'
            }
            className={`w-full h-11 px-3.5 text-sm rounded-xl bg-neutral-50/70 dark:bg-zinc-950 border ${
              errors.title
                ? 'border-rose-400 dark:border-rose-700'
                : 'border-neutral-200 dark:border-neutral-800'
            } text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-neutral-100`}
          />
          {errors.title && (
            <p className="text-xs text-rose-600 dark:text-rose-400">{errors.title}</p>
          )}
        </div>

        {/* Category chip selector */}
        <div className="space-y-2">
          <span className="block text-sm font-medium text-neutral-900 dark:text-neutral-100">
            Category <span className="text-rose-500">*</span>
          </span>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const selected = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`min-h-[40px] px-3.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-neutral-100 ${
                    selected
                      ? 'bg-neutral-900 text-white border-neutral-900 dark:bg-neutral-100 dark:text-neutral-950 dark:border-neutral-100'
                      : 'bg-neutral-50/70 dark:bg-zinc-950 text-neutral-700 dark:text-neutral-300 border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Campus Location with searchable datalist + quick chips */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="post-location"
              className="block text-sm font-medium text-neutral-900 dark:text-neutral-100"
            >
              Campus location <span className="text-rose-500">*</span>
            </label>
            <input
              id="post-location"
              type="text"
              list="campus-locations-list"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Select or type location"
              className={`w-full h-11 px-3.5 text-sm rounded-xl bg-neutral-50/70 dark:bg-zinc-950 border ${
                errors.location
                  ? 'border-rose-400 dark:border-rose-700'
                  : 'border-neutral-200 dark:border-neutral-800'
              } text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-neutral-100`}
            />
            <datalist id="campus-locations-list">
              {CAMPUS_LOCATIONS.map((loc) => (
                <option key={loc} value={loc} />
              ))}
            </datalist>
            {errors.location && (
              <p className="text-xs text-rose-600 dark:text-rose-400">{errors.location}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="post-spot"
              className="block text-sm font-medium text-neutral-900 dark:text-neutral-100"
            >
              Exact spot <span className="text-neutral-400 font-normal">(optional)</span>
            </label>
            <input
              id="post-spot"
              type="text"
              value={spotDetail}
              onChange={(e) => setSpotDetail(e.target.value)}
              placeholder="e.g., 2nd floor, Desk 14"
              className="w-full h-11 px-3.5 text-sm rounded-xl bg-neutral-50/70 dark:bg-zinc-950 border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-neutral-100"
            />
          </div>
        </div>

        {/* Date & approximate time */}
        <div className="space-y-1.5">
          <label
            htmlFor="post-datetime"
            className="block text-sm font-medium text-neutral-900 dark:text-neutral-100"
          >
            Date &amp; approximate time
          </label>
          <input
            id="post-datetime"
            type="datetime-local"
            value={occurredAt}
            onChange={(e) => setOccurredAt(e.target.value)}
            className="w-full h-11 px-3.5 text-sm rounded-xl bg-neutral-50/70 dark:bg-zinc-950 border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-neutral-100"
          />
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <label
            htmlFor="post-description"
            className="block text-sm font-medium text-neutral-900 dark:text-neutral-100"
          >
            Description <span className="text-rose-500">*</span>
          </label>
          <textarea
            id="post-description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={
              type === 'found'
                ? 'Color, brand, condition — keep one hidden detail for your verification question.'
                : 'Distinguishing marks, scratches, case color, or anything attached.'
            }
            className={`w-full px-3.5 py-2.5 text-sm rounded-xl bg-neutral-50/70 dark:bg-zinc-950 border ${
              errors.description
                ? 'border-rose-400 dark:border-rose-700'
                : 'border-neutral-200 dark:border-neutral-800'
            } text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-neutral-100 resize-none`}
          />
          {errors.description && (
            <p className="text-xs text-rose-600 dark:text-rose-400">{errors.description}</p>
          )}
        </div>

        {/* Verification Question (Found items only) */}
        {type === 'found' && (
          <div className="space-y-1.5 p-4 rounded-xl bg-neutral-50 dark:bg-zinc-950/70 border border-neutral-200 dark:border-neutral-800">
            <label
              htmlFor="post-verify-q"
              className="flex items-center gap-1.5 text-sm font-medium text-neutral-900 dark:text-neutral-100"
            >
              <ShieldCheck className="w-4 h-4 text-neutral-500" />
              Verification question <span className="text-rose-500">*</span>
            </label>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Only shown when someone clicks “This is Mine” to prevent false claims.
            </p>
            <input
              id="post-verify-q"
              type="text"
              value={verificationQuestion}
              onChange={(e) => setVerificationQuestion(e.target.value)}
              placeholder="e.g., What color is the phone case or what initials are inside?"
              className={`w-full h-11 px-3.5 mt-1 text-sm rounded-lg bg-white dark:bg-zinc-900 border ${
                errors.verificationQuestion
                  ? 'border-rose-400 dark:border-rose-700'
                  : 'border-neutral-200 dark:border-neutral-800'
              } text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-neutral-100`}
            />
            {errors.verificationQuestion && (
              <p className="text-xs text-rose-600 dark:text-rose-400">
                {errors.verificationQuestion}
              </p>
            )}
          </div>
        )}

        {/* Photo Upload (Optional, compressed base64) */}
        <div className="space-y-2">
          <span className="block text-sm font-medium text-neutral-900 dark:text-neutral-100">
            Photo <span className="text-neutral-400 font-normal">(optional)</span>
          </span>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handlePhotoSelect}
            className="hidden"
            id="post-photo-input"
          />

          {photoDataUrl ? (
            <div className="relative rounded-xl overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-zinc-950">
              <img
                src={photoDataUrl}
                alt="Preview of uploaded item"
                className="w-full h-48 object-cover"
              />
              <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 bg-white dark:bg-zinc-900 border-t border-neutral-200 dark:border-neutral-800">
                <span className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
                  Compressed for local storage{photoSizeKB ? ` · ${photoSizeKB} KB` : ''}
                </span>
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove
                </button>
              </div>
            </div>
          ) : (
            <label
              htmlFor="post-photo-input"
              className="flex flex-col items-center justify-center gap-2 py-7 px-4 rounded-xl border border-dashed border-neutral-300 dark:border-neutral-700 bg-neutral-50/50 dark:bg-zinc-950/40 hover:border-neutral-400 dark:hover:border-neutral-600 transition-colors cursor-pointer text-center"
            >
              <ImagePlus className="w-5 h-5 text-neutral-400" strokeWidth={1.6} />
              <div className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                {compressing ? 'Compressing photo...' : 'Upload a photo'}
              </div>
              <div className="text-xs text-neutral-500 dark:text-neutral-400">
                JPG, PNG, or WebP · automatically resized for browser storage
              </div>
            </label>
          )}

          {errors.photo && (
            <p className="text-xs text-rose-600 dark:text-rose-400" role="alert">
              {errors.photo}
            </p>
          )}
        </div>

        {/* Poster details & Contact Preference */}
        <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="post-name"
                className="block text-sm font-medium text-neutral-900 dark:text-neutral-100"
              >
                Your first name <span className="text-neutral-400 font-normal">(optional)</span>
              </label>
              <input
                id="post-name"
                type="text"
                value={posterName}
                onChange={(e) => setPosterName(e.target.value)}
                placeholder="e.g., Arjun"
                className="w-full h-11 px-3.5 text-sm rounded-xl bg-neutral-50/70 dark:bg-zinc-950 border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-neutral-100"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="post-dept"
                className="block text-sm font-medium text-neutral-900 dark:text-neutral-100"
              >
                Department
              </label>
              <select
                id="post-dept"
                value={posterDepartment}
                onChange={(e) => setPosterDepartment(e.target.value)}
                className="w-full h-11 px-3.5 text-sm rounded-xl bg-neutral-50/70 dark:bg-zinc-950 border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-neutral-100"
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-sm font-medium text-neutral-900 dark:text-neutral-100">
              Contact preference
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setContactPreference('in-app');
                  setErrors((prev) => ({ ...prev, maskedContact: undefined }));
                }}
                className={`min-h-[44px] px-3.5 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  contactPreference === 'in-app'
                    ? 'border-neutral-900 dark:border-neutral-100 bg-neutral-50 dark:bg-zinc-900'
                    : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700'
                }`}
              >
                <div className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                  In-app claim request
                </div>
                <div className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                  Review responses privately in My Activity
                </div>
              </button>

              <button
                type="button"
                onClick={() => setContactPreference('masked-contact')}
                className={`min-h-[44px] px-3.5 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  contactPreference === 'masked-contact'
                    ? 'border-neutral-900 dark:border-neutral-100 bg-neutral-50 dark:bg-zinc-900'
                    : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700'
                }`}
              >
                <div className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                  Masked email / roll no.
                </div>
                <div className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                  Show a partially masked campus identifier
                </div>
              </button>
            </div>

            {contactPreference === 'masked-contact' && (
              <div className="pt-1.5 space-y-1">
                <input
                  type="text"
                  value={rawContact}
                  onChange={(e) => setRawContact(e.target.value)}
                  placeholder="e.g., rohan@campus.edu or CS23B042"
                  className={`w-full h-11 px-3.5 text-sm rounded-xl bg-neutral-50/70 dark:bg-zinc-950 border ${
                    errors.maskedContact
                      ? 'border-rose-400 dark:border-rose-700'
                      : 'border-neutral-200 dark:border-neutral-800'
                  } text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-neutral-100`}
                />
                {previewMasked && (
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    Publicly shown as:{' '}
                    <span className="font-mono text-neutral-800 dark:text-neutral-200">
                      {previewMasked}
                    </span>
                  </p>
                )}
                {errors.maskedContact && (
                  <p className="text-xs text-rose-600 dark:text-rose-400">
                    {errors.maskedContact}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {errors.submit && (
          <p className="text-xs text-rose-600 dark:text-rose-400" role="alert">
            {errors.submit}
          </p>
        )}

        <button
          type="submit"
          className="w-full min-h-[48px] px-5 rounded-xl bg-neutral-900 text-white hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-neutral-200 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-neutral-100 cursor-pointer"
        >
          {type === 'found' ? 'Publish Found Item' : 'Publish Lost Item'}
        </button>
      </form>
    </div>
  );
};
