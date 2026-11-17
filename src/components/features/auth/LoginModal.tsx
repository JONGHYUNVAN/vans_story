'use client';

import Image from 'next/image';
import { useState, useSyncExternalStore } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store/store';
import { useAppDispatch } from '@/store/hooks';
import { closeLoginModal } from '@/store/modal/slice';
import {
  loginFailure,
  loginStart,
  loginSuccess,
  loginFinish,
  oauthStart,
  oauthFailure,
  oauthFinish,
} from '@/store/auth/slice';
import { useTranslation } from '@/hooks/useTranslation';
import { showWelcomeAlert } from '@/lib/alerts';
import { authService } from '@/lib/auth/authService';

// localStorage에 저장된 이메일 읽기 (useSyncExternalStore용, 서버에서는 빈 문자열)
const subscribeNoop = () => () => {};
const getSavedEmail = () => localStorage.getItem('savedEmail') ?? '';
const getServerSavedEmail = () => '';

function LoginModal() {
  const dispatch = useAppDispatch();
  const isOpen = useSelector((state: RootState) => state.modal.isLoginModalOpen);
  const [passwordError, setPasswordError] = useState('');
  const { t } = useTranslation('');
  const isLoading = useSelector((state: RootState) => state.auth.isLoading);
  const oauthLoading = useSelector((state: RootState) => state.auth.oauthLoading);
  const oauthProvider = useSelector((state: RootState) => state.auth.oauthProvider);
  const oauthError = useSelector((state: RootState) => state.auth.oauthError);
  // 저장된 이메일 불러오기 (사용자가 입력하기 전까지는 저장된 값을 기본값으로 사용)
  const savedEmail = useSyncExternalStore(subscribeNoop, getSavedEmail, getServerSavedEmail);
  const [emailInput, setEmailInput] = useState<string | null>(null);
  const [saveEmailInput, setSaveEmailInput] = useState<boolean | null>(null);
  const email = emailInput ?? savedEmail;
  const saveEmail = saveEmailInput ?? savedEmail !== '';

  /**
   * 로그인 폼 제출 핸들러
   * @param {React.FormEvent} event - 폼 제출 이벤트
   * @returns {Promise<void>} - 비동기 작업
   * @description
   * 사용자가 입력한 이메일과 비밀번호로 로그인 시도를 합니다.  
   * 로그인 성공 시 환영 메시지를 표시하고 모달을 닫습니다.  
   * 로그인 실패 시 에러 메시지를 표시합니다.
   */
  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const formData = new FormData(event.target as HTMLFormElement);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    try {
      dispatch(loginStart());
      await authService.login({ email, password });
      dispatch(loginSuccess({ email }));

      // 이메일 저장 처리
      if (saveEmail) {
        localStorage.setItem('savedEmail', email);
      } else {
        localStorage.removeItem('savedEmail');
      }

      const title = t('auth.welcome', { username: email.split('@')[0] });
      setPasswordError('');
      showWelcomeAlert(title);
      dispatch(closeLoginModal());
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? t(`auth.loginError.${error.message}`)
          : t('auth.loginError.default');
      dispatch(loginFailure(errorMessage));
      setPasswordError(errorMessage);
    } finally {
      dispatch(loginFinish());
    }
  };

  /**
   * Kakao OAuth 로그인 핸들러
   * @description OAuth 중간 서버로 리다이렉트하여 Kakao 로그인 시작
   */
  const handleKakaoLogin = () => {
    try {
      dispatch(oauthStart('kakao'));

      authService.kakaoLogin();
    } catch (error) {
      console.error('Kakao login error:', error);
      dispatch(oauthFailure('카카오 로그인 중 오류가 발생했습니다.'));
      dispatch(oauthFinish());
    }
  };

  /**
   * Google OAuth 로그인 핸들러
   * @description OAuth 중간 서버로 리다이렉트하여 Google 로그인 시작
   */
  const handleGoogleLogin = () => {
    try {
      dispatch(oauthStart('google'));

      // 디버깅: 실제 생성된 URL 확인
      const frontendUrl = window.location.origin;
      const oauthUrl = `${process.env.NEXT_PUBLIC_OAUTH_SERVER_URL}/api/auth/google/login?frontend_url=${encodeURIComponent(frontendUrl)}`;
      console.log('🔍 OAuth URL 디버깅:', {
        frontendUrl,
        oauthServerUrl: process.env.NEXT_PUBLIC_OAUTH_SERVER_URL,
        finalUrl: oauthUrl,
      });

      authService.googleLogin();
    } catch (error) {
      console.error('Google login error:', error);
      dispatch(oauthFailure('구글 로그인 중 오류가 발생했습니다.'));
      dispatch(oauthFinish());
    }
  };

  const handleCloseModal = () => {
    setPasswordError('');
    // OAuth 상태도 초기화
    if (oauthLoading) {
      dispatch(oauthFinish());
    }
    dispatch(closeLoginModal());
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      {/* 모달의 외부 배경 */}
      <div className="electric-border rounded-xl">
        {/* 모달의 내부 컨테이너 */}
        <div className="relative rounded-xl bg-[#191919] opacity-80 transition-opacity duration-200 hover:opacity-95">
          {/* 모달 닫기 버튼 */}
          <span
            className="absolute top-2 right-2 z-10 cursor-pointer text-3xl text-white"
            onClick={() => handleCloseModal()}
          >
            &times;
          </span>
          <div className="flex h-auto items-center justify-center">
            {/* 로그인 이미지 */}
            <Image
              src="/login.webp"
              alt="login"
              width={400}
              height={900}
              className="rounded-l-xl"
              style={{ width: 'auto', height: 'auto' }}
            />
            <div className="w-[400px] p-10 text-center">
              {/* 환영 메시지 */}
              <h1 className="neon-text mt-5 text-3xl font-bold text-white uppercase" translate="no">
                Welcome !
              </h1>
              {/* 로그인 폼 */}
              <form name="login-form" className="mt-10" onSubmit={handleSubmit} autoComplete="on">
                <input
                  type="email"
                  name="email"
                  value={email}
                  onChange={(e) => setEmailInput(e.target.value)}
                  inputMode="email"
                  placeholder="User Email"
                  className="mx-auto mt-5 mb-5 block w-3/5 rounded-full border-2 border-[#3498db] bg-transparent p-3 text-center text-white outline-hidden transition-all duration-200 focus:w-[300px] focus:border-[#2ecc71]"
                  autoComplete="username"
                  spellCheck="false"
                  autoCapitalize="off"
                />
                <input
                  type="password"
                  name="password"
                  placeholder="Password"
                  className="mx-auto mt-5 mb-5 block w-3/5 rounded-full border-2 border-[#3498db] bg-transparent p-3 text-center text-white outline-hidden transition-all duration-200 focus:w-[300px] focus:border-[#2ecc71]"
                  autoComplete="current-password"
                />

                {/* 아이디 저장 체크박스 */}
                <div className="group mb-4 flex items-center justify-center">
                  <div className="relative">
                    <input
                      type="checkbox"
                      id="saveEmail"
                      checked={saveEmail}
                      onChange={(e) => setSaveEmailInput(e.target.checked)}
                      className="peer sr-only" // 원래 체크박스는 숨김
                    />
                    <div
                      onClick={() => setSaveEmailInput(!saveEmail)}
                      className="h-5 w-5 cursor-pointer rounded-md border-2 border-[#3498db] transition-all duration-200 peer-checked:border-[#2ecc71] peer-checked:bg-[#2ecc71]/20 peer-checked:shadow-[0_0_10px_#2ecc71] peer-focus:ring-2 peer-focus:ring-[#2ecc71]/50 after:absolute after:top-1/2 after:left-1/2 after:block after:h-3 after:w-2 after:-translate-x-1/2 after:translate-y-[-70%] after:rotate-45 after:border-r-2 after:border-b-2 after:border-white after:opacity-0 after:transition-opacity after:content-[''] peer-checked:after:opacity-100"
                    />
                  </div>
                  <label
                    htmlFor="saveEmail"
                    className="ml-2 cursor-pointer text-sm text-gray-400 transition-colors select-none group-hover:text-gray-300 group-hover:text-shadow-[0_0_10px_#3498db]"
                  >
                    Remember Email
                  </label>
                </div>

                {/* 비밀번호 에러 메시지 */}
                {passwordError && (
                  <p className="Nanum-Pen-Script neon-text-red mb-4 text-xl text-red-500">
                    {passwordError}
                  </p>
                )}

                {/* OAuth 에러 메시지 */}
                {oauthError && (
                  <p className="Nanum-Pen-Script neon-text-red mb-4 text-xl text-red-500">
                    {oauthError}
                  </p>
                )}

                {/* OAuth 로딩 상태 */}
                {oauthLoading && (
                  <div className="mb-4 rounded-lg border border-blue-500 bg-blue-900/30 p-3">
                    <p className="text-center text-blue-300">
                      {oauthProvider === 'kakao' ? '카카오' : '구글'} 로그인 처리 중...
                    </p>
                  </div>
                )}

                {/* 로그인 및 회원가입 안내 */}
                <div className="my-5 mt-10 flex items-center justify-center">
                  <div className="grow border-t border-gray-600" />
                  {isLoading ? (
                    <p className="px-4 text-gray-300">Logging in... wait a second</p>
                  ) : (
                    <a href="/signup" className="link-underline px-4 text-gray-300">
                      Need new account?
                    </a>
                  )}
                  <div className="grow border-t border-gray-600" />
                </div>

                {/* 로그인 버튼 */}
                <input
                  type="submit"
                  value="Login"
                  className="mx-auto mt-5 mb-3 w-3/5 cursor-pointer rounded-full border-2 border-[#2ecc71] bg-transparent p-3 text-white transition duration-300 hover:bg-[#2ecc71]"
                />
              </form>
              {/* 소셜 로그인 버튼들 */}
              <ul className="mt-6 flex justify-center space-x-14">
                <li>
                  <button
                    onClick={handleKakaoLogin}
                    disabled={oauthLoading || isLoading}
                    className={`social-icon icoKakao flex h-12 w-12 items-center justify-center rounded-full text-2xl text-white transition-transform duration-200 ${
                      oauthLoading || isLoading
                        ? 'cursor-not-allowed opacity-50'
                        : 'cursor-pointer hover:scale-110'
                    }`}
                  >
                    <Image
                      src="/kakao.webp"
                      alt="Kakao"
                      width={32}
                      height={32}
                      className="rounded-full"
                      style={{ width: 'auto', height: 'auto' }}
                    />
                  </button>
                </li>
                <li>
                  <button
                    onClick={handleGoogleLogin}
                    disabled={oauthLoading || isLoading}
                    className={`social-icon icoGoogle flex h-12 w-12 items-center justify-center rounded-full text-2xl text-white transition-transform duration-200 ${
                      oauthLoading || isLoading
                        ? 'cursor-not-allowed opacity-50'
                        : 'cursor-pointer hover:scale-110'
                    }`}
                  >
                    <Image
                      src="/google.webp"
                      alt="Google"
                      width={30}
                      height={30}
                      className="rounded-full"
                      style={{ width: 30, height: 30 }}
                    />
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginModal;
