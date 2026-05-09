'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import type { ApiResponse, CreateProfileRequest, Profile } from '@/types';

interface ProfileSetupFormProps {
  nextPath: string;
}

export function ProfileSetupForm({ nextPath }: Readonly<ProfileSetupFormProps>) {
  const router = useRouter();
  const [nickname, setNickname] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const requestBody: CreateProfileRequest = {
        nickname,
      };

      const response = await fetch('/api/profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });
      const payload = (await response.json()) as ApiResponse<Profile | null>;

      if (!response.ok || !payload.success || !payload.data) {
        throw new Error(payload.error ?? '닉네임을 저장하지 못했습니다.');
      }

      router.push(nextPath);
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : '닉네임을 저장하지 못했습니다.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <label className="block">
        <span className="text-sm font-medium text-text-secondary">닉네임</span>
        <input
          type="text"
          required
          minLength={2}
          maxLength={20}
          value={nickname}
          onChange={(event) => setNickname(event.target.value)}
          className="form-field mt-2 w-full rounded-lg px-4 py-3 text-sm outline-none"
          placeholder="응원할 때 사용할 이름을 입력해 주세요"
        />
      </label>

      <p className="text-sm leading-6 text-text-muted">
        커뮤니티 글과 댓글에 표시될 이름입니다. 나중에 바꿀 수 있습니다.
      </p>

      {errorMessage ? (
        <p className="rounded-card border border-warning-muted/25 bg-warning-muted/10 px-4 py-3 text-sm text-amber-700">
          {errorMessage}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isSubmitting}
        className="primary-cta inline-flex rounded-full px-5 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isSubmitting ? '저장 중' : '닉네임 저장'}
      </button>
    </form>
  );
}
