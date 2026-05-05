import type { H3Event } from 'h3';
import { USER_COOKIE_NAME, generateUserId } from '~/server/data/user';

export const getOrCreateUserId = (event: H3Event): string => {
  let userId = getCookie(event, USER_COOKIE_NAME);
  
  if (!userId) {
    userId = generateUserId();
    setCookie(event, USER_COOKIE_NAME, userId, {
      maxAge: 60 * 60 * 24 * 365,
      httpOnly: true,
      sameSite: 'lax',
      path: '/'
    });
  }
  
  return userId;
};
