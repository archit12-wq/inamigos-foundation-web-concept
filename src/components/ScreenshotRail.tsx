import React, { useRef, useState } from 'react';
import { ImagePlus, Trash2, Check, X } from 'lucide-react';
import type { Annotation, AuditPage } from '../types/audit';

interface ScreenshotRailProps {
  pages: AuditPage[];
  annotations: Annotation[];
  activePageId: string;
  onSelectPage: (pageId: string) => void;
  onAddPage: (page: Omit<AuditPage, 'id'>) => void;
  onDeletePage: (pageId: string) => void;
}

export const ScreenshotRail: React.FC<ScreenshotRailProps> = ({
  pages,
  annotations,
  activePageId,
  onSelectPage,
  onAddPage,
  onDeletePage,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingImage, setPendingImage] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [newUrl, setNewUrl] = useState('https://inamigosfoundation.org.in/');
  const [newViewport, setNewViewport] = useState('1440 x 900');
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a PNG, JPG, or WebP screenshot image.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : null;
      if (!result) {
        setUploadError('Could not read the selected image file.');
        return;
      }
      setPendingImage(result);
      const baseName = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
      setNewName(baseName.charAt(0).toUpperCase() + baseName.slice(1));
    };
    reader.onerror = () => setUploadError('Failed to read image file.');
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingImage) return;
    if (!newName.trim()) {
      setUploadError('Please enter a page title for this screenshot.');
      return;
    }
    const today = new Date().toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
    onAddPage({
      name: newName.trim(),
      url: newUrl.trim() || 'https://inamigosfoundation.org.in/',
      viewport: newViewport.trim() || 'Desktop',
      capturedAt: today,
      imageSrc: pendingImage,
      notes: 'Custom uploaded website screenshot for improvement analysis.',
    });
    setPendingImage(null);
    setNewName('');
    setUploadError(null);
  };

  return (
    <aside
      aria-label="Captured website screenshots"
      className="w-full lg:w-64 xl:w-72 shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col"
    >
      <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-sm font-semibold text-slate-900">
            Screenshots
          </h2>
          <p className="text-xs text-slate-500 tabular-nums mt-0.5">
            {pages.length} captured · {annotations.length} findings
          </p>
        </div>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1B4D3E] bg-[#1B4D3E]/8 hover:bg-[#1B4D3E]/14 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E]"
        >
          <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Upload</span>
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleFileChange}
          aria-label="Upload website screenshot image"
          className="hidden"
        />
      </div>

      {uploadError && (
        <div
          role="alert"
          className="mx-4 mt-3 p-2.5 text-xs text-red-700 bg-red-50 border border-red-200 rounded-md"
        >
          {uploadError}
        </div>
      )}

      {pendingImage && (
        <form
          onSubmit={handleSaveUpload}
          className="m-4 p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-800">
              Add Uploaded Screenshot
            </span>
            <button
              type="button"
              onClick={() => setPendingImage(null)}
              aria-label="Cancel screenshot upload"
              className="text-slate-400 hover:text-slate-600 p-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <img
            src={pendingImage}
            alt="Screenshot upload preview"
            referrerPolicy="no-referrer"
            className="w-full h-24 object-cover rounded border border-slate-200 bg-white"
          />
          <div>
            <label
              htmlFor="upload-page-name"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Section Title
            </label>
            <input
              id="upload-page-name"
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g., Volunteer Form"
              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
            />
          </div>
          <div>
            <label
              htmlFor="upload-page-url"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Page URL
            </label>
            <input
              id="upload-page-url"
              type="text"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
            />
          </div>
          <div>
            <label
              htmlFor="upload-page-viewport"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Viewport
            </label>
            <input
              id="upload-page-viewport"
              type="text"
              value={newViewport}
              onChange={(e) => setNewViewport(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
            />
          </div>
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#1B4D3E] hover:bg-[#143B2F] rounded-md transition-colors"
          >
            <Check className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add to Audit</span>
          </button>
        </form>
      )}

      <div className="flex lg:flex-col gap-2 p-3 overflow-x-auto lg:overflow-y-auto">
        {pages.map((page, index) => {
          const isActive = page.id === activePageId;
          const count = annotations.filter((a) => a.pageId === page.id).length;
          const highCount = annotations.filter(
            (a) => a.pageId === page.id && a.severity === 'High'
          ).length;

          return (
            <div
              key={page.id}
              className={`group relative shrink-0 w-56 lg:w-full rounded-lg border transition-colors ${
                isActive
                  ? 'bg-[#1B4D3E]/5 border-[#1B4D3E]'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectPage(page.id)}
                className="w-full text-left p-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E] rounded-lg"
              >
                <div className="aspect-[16/10] w-full rounded overflow-hidden bg-slate-100 border border-slate-200 mb-2">
                  <img
                    src={page.imageSrc}
                    alt={`${page.name} screenshot thumbnail`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-900 leading-snug line-clamp-1">
                    {index + 1}. {page.name}
                  </p>
                </div>
                <p className="text-[11px] text-slate-500 mt-1 tabular-nums">
                  {count} {count === 1 ? 'finding' : 'findings'}
                  {highCount > 0 ? ` · ${highCount} high` : ''}
                </p>
              </button>

              {pages.length > 1 && (
                <button
                  type="button"
                  onClick={() => onDeletePage(page.id)}
                  aria-label={`Remove screenshot ${page.name}`}
                  className="opacity-0 group-hover:opacity-100 focus:opacity-100 absolute top-3.5 right-3.5 p-1.5 bg-white/90 hover:bg-red-50 text-slate-500 hover:text-red-600 rounded border border-slate-200 transition-opacity"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
};
