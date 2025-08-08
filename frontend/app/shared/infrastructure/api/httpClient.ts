import axios from "axios";

// API 기본 URL (백엔드 서버)
export const BASE_URL =
  process.env.NODE_ENV === "production"
    ? "https://api.handi.com"
    : "https://mutual-crab-preferably.ngrok-free.app";
//: ''

// 공통 API 응답 타입
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  result: T;
}

export const httpClient = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true, // 쿠키 포함
});

// 요청 인터셉터
httpClient.interceptors.request.use(
  (config) => {
    // 쿠키에서 accessToken 가져오기
    const cookies = document.cookie.split(";");
    const accessTokenCookie = cookies.find((cookie) =>
      cookie.trim().startsWith("accessToken="),
    );

    if (accessTokenCookie) {
      const accessToken = accessTokenCookie.split("=")[1];
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// 응답 인터셉터
httpClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // 401 에러 시 로그인 페이지로 리다이렉트
    if (error.response?.status === 401) {
      // 쿠키 삭제
      document.cookie =
        "accessToken=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;";
      window.location.href = "/social-login";
    }
    return Promise.reject(error);
  },
);
