'use client';

import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: Readonly<{
  error: Error & { digest?: string };
  reset: () => void;
}>) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="rounded-card border border-mu-red/25 bg-mu-red/10 p-5">
      <h2 className="text-lg font-semibold text-text-primary">문제가 발생했습니다.</h2>
      <p className="mt-2 text-sm text-text-secondary">
        데이터를 불러오는 중 오류가 발생했습니다.
      </p>
      <button
        type="button"
        onClick={reset}
        className="primary-cta mt-4 rounded-xl px-4 py-2 text-sm font-semibold"
      >
        다시 시도
      </button>
    </div>
  );
}
