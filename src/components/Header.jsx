import React from 'react';
import { ChevronLeft, BookOpen } from 'lucide-react';

export default function Header({ title, showBack, onBack }) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 shadow-xs">
      <div className="max-w-2xl mx-auto px-3 sm:px-4 h-14 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          {showBack ? (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1 px-2.5 py-2 -ml-1.5 rounded-xl text-slate-700 hover:bg-slate-100 active:bg-slate-200 font-semibold text-sm shrink-0"
              aria-label="홈으로 돌아가기"
            >
              <ChevronLeft className="w-5 h-5" />
              <span>홈</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-blue-700 text-white flex items-center justify-center shrink-0">
                <BookOpen className="w-4 h-4" />
              </div>
              <span className="font-bold text-slate-900 truncate text-base">
                {title || '성경고사 연습'}
              </span>
            </div>
          )}
          {showBack && title && (
            <span className="font-bold text-slate-800 truncate text-sm sm:text-base">
              {title}
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
