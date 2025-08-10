import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { UserRole } from "../../domain/User";
import { UserService } from "../services/UserService";

const userService = UserService.getInstance();

/**
 * 사용자 목록 조회 훅 (관리자 전용)
 */
export const useUsers = (role?: UserRole) => {
  return useQuery({
    queryKey: ["users", role],
    queryFn: () => userService.getUsers(role),
    staleTime: 5 * 60 * 1000, // 5분
    gcTime: 10 * 60 * 1000, // 10분
  });
};

/**
 * 현재 사용자 정보 조회 훅
 */
export const useCurrentUser = () => {
  return useQuery({
    queryKey: ["currentUser"],
    queryFn: () => userService.getCurrentUser(),
    staleTime: 10 * 60 * 1000, // 10분
    retry: false, // 인증 실패 시 재시도하지 않음
  });
};

/**
 * 사용자 삭제 뮤테이션 훅 (관리자 전용)
 */
export const useDeleteUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => userService.deleteUser(userId),
    onSuccess: () => {
      // 사용자 목록 쿼리 무효화
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
};

/**
 * 로그아웃 뮤테이션 훅
 */
export const useLogout = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => userService.logout(),
    onSuccess: () => {
      // 로그아웃 시 모든 쿼리 캐시 클리어
      queryClient.clear();
    },
  });
};
