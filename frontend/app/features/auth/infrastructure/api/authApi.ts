import { httpClient } from '../../../../shared/infrastructure/api/httpClient';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SocialLoginRequest {
  provider: 'google' | 'naver' | 'kakao';
  code: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role: string;
  organizationCode?: string;
}

export interface AuthResponse {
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

export const authApi = {
  // 일반 로그인
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await httpClient.post('/auth/login', data);
    return response.data;
  },

  // 소셜 로그인
  socialLogin: async (data: SocialLoginRequest): Promise<AuthResponse> => {
    try {
      // 실제 백엔드 API 호출
      const response = await httpClient.post(`/auth/${data.provider}`, {
        code: data.code
      });
      
      // 응답에서 쿠키 설정
      if (response.data.accessToken) {
        document.cookie = `accessToken=${response.data.accessToken}; Path=/; Expires=${new Date(Date.now() + 24 * 60 * 60 * 1000).toUTCString()}`;
      }
      
      return response.data;
    } catch (error) {
      console.error('Social login error:', error);
      throw error;
    }
  },

  // 회원가입
  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await httpClient.post('/auth/register', data);
    return response.data;
  },

  // 로그아웃
  logout: async (): Promise<void> => {
    await httpClient.post('/auth/logout');
  },

  // 토큰 갱신
  refreshToken: async (refreshToken: string): Promise<AuthResponse> => {
    const response = await httpClient.post('/auth/refresh', {
      refresh_token: refreshToken
    });
    return response.data;
  },

  // 현재 사용자 정보 조회
  getCurrentUser: async (): Promise<AuthResponse['user']> => {
    const response = await httpClient.get('/auth/me');
    return response.data;
  },

  // 추가 정보 입력
  updateAdditionalInfo: async (userData: {
    name: string;
    phone: string;
    address?: string;
    role: string;
    organizationCode?: string;
  }): Promise<AuthResponse['user']> => {
    const response = await httpClient.post('/auth/additional-info', userData);
    return response.data;
  },

  // 기관코드 검증
  verifyOrganizationCode: async (code: string): Promise<{
    isValid: boolean;
    organization?: {
      id: string;
      name: string;
      code: string;
      type: string;
      address: string;
      phone: string;
    };
  }> => {
    try {
      // 임시로 모의 데이터 사용 (백엔드 서버가 없을 때)
      console.log('Validating organization code:', code);
      console.log('Code type:', typeof code);
      console.log('Code length:', code.length);
      
      // 1초 지연으로 실제 API 호출 시뮬레이션
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // 테스트용 기관코드: "TEST123", "HOSPITAL456"
      if (code === 'TEST123' || code === 'HOSPITAL456') {
        console.log('Code is valid, returning success response');
        return {
          isValid: true,
          organization: {
            id: '1',
            name: '테스트 병원',
            code: code,
            type: 'hospital',
            address: '서울시 강남구 테스트로 123',
            phone: '02-1234-5678'
          }
        };
      } else {
        console.log('Code is invalid, returning error response');
        return {
          isValid: false,
          organization: undefined
        };
      }
      
      // 실제 API 호출 (백엔드 서버가 있을 때)
      // const response = await httpClient.post('/auth/verify-organization', { code });
      // return response.data;
    } catch (error: any) {
      console.error('Error in verifyOrganizationCode:', error);
      return {
        isValid: false,
        organization: undefined
      };
    }
  },

  // 프로필 업데이트
  updateProfile: async (profileData: {
    name?: string;
    email?: string;
    phone?: string;
    birthDate?: string;
    gender?: string;
    department?: string;
    licenseNumber?: string;
  }): Promise<AuthResponse['user']> => {
    const response = await httpClient.put('/auth/profile', profileData);
    return response.data;
  }
}; 