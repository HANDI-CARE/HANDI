import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ConfigProvider } from "antd";
import koKR from "antd/locale/ko_KR";
import {
  isRouteErrorResponse,
  Links,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";

import { LiveKitRoom, RoomContext } from "@livekit/components-react";
import { Room } from "livekit-client";
import { useRef, useState } from "react";
import Draggable from "react-draggable";
import type { Route } from "./+types/root";
import "./app.css";
import MiniVideoCall from "./presentation/pages/video-call/MiniVideoCall";
import { useVideoCallStore } from "./presentation/stores/videoCallStore";
import { LIVEKIT_URL } from "./shared/constants/url";

// QueryClient 인스턴스 생성
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5분
      gcTime: 10 * 60 * 1000, // 10분
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  // 화상 통화 관련
  const [room] = useState(() => new Room());
  const miniVideoCallRef = useRef<HTMLDivElement>(null);
  const { token } = useVideoCallStore();

  return (
    <html lang="ko">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content="Handi - 환자 관리 서비스" />
        <Links />
        <title>Handi - 환자 관리 서비스</title>
      </head>
      <body>
        <QueryClientProvider client={queryClient}>
          <ConfigProvider locale={koKR}>
            <RoomContext.Provider value={room}>
              <LiveKitRoom
                token={token ?? undefined}
                serverUrl={LIVEKIT_URL}
                audio={true}
                video={true}
                data-lk-theme="default"
              >
                {children}
                <Draggable nodeRef={miniVideoCallRef}>
                  <div
                    ref={miniVideoCallRef}
                    className="fixed left-24 bottom-24 z-9999"
                  >
                    <MiniVideoCall />
                  </div>
                </Draggable>
              </LiveKitRoom>
            </RoomContext.Provider>
          </ConfigProvider>
        </QueryClientProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "오류 발생!";
  let details = "예상치 못한 오류가 발생했습니다.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "오류";
    details =
      error.status === 404
        ? "요청하신 페이지를 찾을 수 없습니다."
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="pt-16 p-4 container mx-auto">
      <h1 className="text-2xl font-bold text-red-600 mb-4">{message}</h1>
      <p className="text-gray-700 mb-4">{details}</p>
      {stack && (
        <pre className="w-full p-4 overflow-x-auto bg-gray-100 rounded">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
