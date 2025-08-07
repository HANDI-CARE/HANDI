import { authApi } from '../../infrastructure/api/authApi';
import type { LoginRequest, SocialLoginRequest, RegisterRequest } from '../../infrastructure/api/authApi';

// AuthResponse 타입을 직접 정의
interface AuthResponse {
  access_token: string;
  refresh_token: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    organizationId?: string;
    needsAdditionalInfo?: boolean;
  };
}

export class AuthService {
  // 로그인
  static async login(credentials: LoginRequest): Promise<AuthResponse> {
    try {
      const response = await authApi.login(credentials);
      
      // 토큰을 로컬 스토리지에 저장
      localStorage.setItem('access_token', response.access_token);
      localStorage.setItem('refresh_token', response.refresh_token);
      
      return response;
    } catch (error) {
      throw new Error('로그인에 실패했습니다.');
    }
  }

  // 소셜 로그인
  static async socialLogin(provider: 'google' | 'naver' | 'kakao', code: string): Promise<AuthResponse> {
    try {
      const response = await authApi.socialLogin({ provider, code });
      
      // 토큰을 로컬 스토리지에 저장
      localStorage.setItem('access_token', response.access_token);
      localStorage.setItem('refresh_token', response.refresh_token);
      
      return response;
    } catch (error) {
      throw new Error(`${provider} 로그인에 실패했습니다.`);
    }
  }

  // 회원가입
  static async register(userData: RegisterRequest): Promise<AuthResponse> {
    try {
      const response = await authApi.register(userData);
      
      // 토큰을 로컬 스토리지에 저장
      localStorage.setItem('access_token', response.access_token);
      localStorage.setItem('refresh_token', response.refresh_token);
      
      return response;
    } catch (error) {
      throw new Error('회원가입에 실패했습니다.');
    }
  }

  // 로그아웃
  static async logout(): Promise<void> {
    try {
      await authApi.logout();
    } catch (error) {
      console.error('로그아웃 중 오류:', error);
    } finally {
      // 로컬 스토리지에서 토큰 제거
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('userProfile');
      localStorage.removeItem('organizationCode');
      localStorage.removeItem('organizationInfo');
    }
  }

  // 토큰 갱신
  static async refreshToken(): Promise<AuthResponse> {
    try {
      const refreshToken = localStorage.getItem('refresh_token');
      if (!refreshToken) {
        throw new Error('리프레시 토큰이 없습니다.');
      }

      const response = await authApi.refreshToken(refreshToken);
      
      // 새로운 토큰을 로컬 스토리지에 저장
      localStorage.setItem('access_token', response.access_token);
      localStorage.setItem('refresh_token', response.refresh_token);
      
      return response;
    } catch (error) {
      // 토큰 갱신 실패 시 로그아웃 처리
      this.logout();
      throw new Error('토큰 갱신에 실패했습니다.');
    }
  }

  // 현재 사용자 정보 조회
  static async getCurrentUser(): Promise<AuthResponse['user']> {
    try {
      return await authApi.getCurrentUser();
    } catch (error) {
      throw new Error('사용자 정보 조회에 실패했습니다.');
    }
  }

  // 기관코드 검증
  static async verifyOrganizationCode(code: string): Promise<{
    isValid: boolean;
    organization?: {
      id: string;
      name: string;
      code: string;
      type: string;
      address: string;
      phone: string;
    };
  }> {
    try {
      return await authApi.verifyOrganizationCode(code);
    } catch (error) {
      throw new Error('기관코드 검증에 실패했습니다.');
    }
  }

  // 추가 정보 입력
  static async updateAdditionalInfo(userData: {
    name: string;
    phone: string;
    address?: string;
    role: string;
    organizationCode?: string;
  }): Promise<AuthResponse['user']> {
    try {
      return await authApi.updateAdditionalInfo(userData);
    } catch (error) {
      throw new Error('추가 정보 입력에 실패했습니다.');
    }
  }

  // 프로필 업데이트
  static async updateProfile(profileData: {
    name?: string;
    email?: string;
    phone?: string;
    birthDate?: string;
    gender?: string;
    department?: string;
    licenseNumber?: string;
  }): Promise<AuthResponse['user']> {
    try {
      return await authApi.updateProfile(profileData);
    } catch (error) {
      throw new Error('프로필 업데이트에 실패했습니다.');
    }
  }

  // 인증 상태 확인
  static isAuthenticated(): boolean {
    const token = localStorage.getItem('access_token');
    return !!token;
  }

  // 토큰 만료 확인
  static isTokenExpired(): boolean {
    const token = localStorage.getItem('access_token');
    if (!token) return true;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Date.now() / 1000;
      return payload.exp < currentTime;
    } catch (error) {
      return true;
    }
  }
} 