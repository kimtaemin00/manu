import { NextRequest, NextResponse } from 'next/server';

import {
  applyAnonymousKeyCookie,
  getOrCreateAnonymousKey,
} from '@/lib/server/anonymous-key';
import {
  getSupabaseAdminClient,
  getSupabaseAdminConfigError,
  isSupabaseAdminConfigured,
} from '@/lib/supabase/admin';
import type { ApiResponse, NotificationSubscriptionRequest } from '@/types';

const SUBSCRIBER_KEY_COOKIE = 'rr_subscriber_key';

function normalizeText(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function createSupabaseUnavailableResponse() {
  const response: ApiResponse<null> = {
    success: false,
    data: null,
    error: getSupabaseAdminConfigError() ?? 'Supabase 설정을 확인해 주세요.',
    meta: {
      provider: 'supabase',
      available: false,
    },
  };

  return NextResponse.json(response, { status: 503 });
}

function getSupabaseErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (
    error &&
    typeof error === 'object' &&
    'message' in error &&
    typeof error.message === 'string'
  ) {
    return error.message;
  }

  return '알림 신청을 저장하지 못했습니다.';
}

function createSupabaseErrorResponse(error: unknown) {
  const message = getSupabaseErrorMessage(error);
  const loweredMessage = message.toLowerCase();
  const hasSchemaMismatch =
    loweredMessage.includes('subscriber_key') ||
    loweredMessage.includes('schema cache') ||
    loweredMessage.includes('column');

  const userMessage =
    loweredMessage.includes('notification_subscriptions') ||
    loweredMessage.includes('public.notification_subscriptions') ||
    hasSchemaMismatch
      ? 'notification_subscriptions 테이블 구조가 현재 앱과 맞지 않습니다. reset SQL을 적용해 주세요.'
      : '알림 신청을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.';

  const response: ApiResponse<null> = {
    success: false,
    data: null,
    error: userMessage,
    meta: {
      provider: 'supabase',
      detail: message,
    },
  };

  return NextResponse.json(response, { status: 500 });
}

export async function POST(request: NextRequest) {
  const body = (await request.json()) as Partial<NotificationSubscriptionRequest>;
  const fixtureId = normalizeText(body.fixtureId);
  const topic = body.topic;
  const channel = body.channel;
  const target = normalizeText(body.target) ?? null;

  if (!fixtureId || !topic || !channel) {
    const badRequest: ApiResponse<null> = {
      success: false,
      data: null,
      error: 'fixtureId, topic, channel 값이 필요합니다.',
    };

    return NextResponse.json(badRequest, { status: 400 });
  }

  const { key: subscriberKey, shouldSetCookie } = getOrCreateAnonymousKey(
    request,
    SUBSCRIBER_KEY_COOKIE,
  );

  if (!isSupabaseAdminConfigured()) {
    return createSupabaseUnavailableResponse();
  }

  try {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from('notification_subscriptions')
      .upsert(
        {
          fixture_id: fixtureId,
          topic,
          channel,
          target,
          subscriber_key: subscriberKey,
        },
        {
          onConflict: 'fixture_id,topic,channel,subscriber_key',
        },
      )
      .select('id')
      .single();

    if (error) {
      throw error;
    }

    const accepted: ApiResponse<{
      subscriptionId: string;
      status: 'accepted';
    }> = {
      success: true,
      data: {
        subscriptionId: data.id,
        status: 'accepted',
      },
      meta: {
        provider: 'supabase',
      },
    };

    const response = NextResponse.json(accepted, { status: 202 });

    if (shouldSetCookie) {
      applyAnonymousKeyCookie(response, SUBSCRIBER_KEY_COOKIE, subscriberKey);
    }

    return response;
  } catch (error) {
    return createSupabaseErrorResponse(error);
  }
}
