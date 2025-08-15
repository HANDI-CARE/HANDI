import type { 
  Consultation, 
  RegisterEmployeeScheduleRequest,
  EmployeeScheduleResponse 
} from "../../domain/Consultation";
import { consultationApi } from "../../infrastructure/api/consultationApi";
import { ConsultationMapper } from "../mappers/ConsultationMapper";

export class ConsultationService {
  private readonly basePath = "/api/v1/consultation-schedules";

  // 싱글톤 인스턴스
  private static instance: ConsultationService | null = null;

  // 싱글톤 인스턴스 반환
  public static getInstance(): ConsultationService {
    if (!ConsultationService.instance) {
      ConsultationService.instance = new ConsultationService();
    }
    return ConsultationService.instance;
  }

  // 생성자를 private으로 만들어 외부에서 new로 생성 불가
  private constructor() {}

  /**
   * 대시보드용 상담 일정 목록 조회 (쿠키 기반 사용자 식별)
   */
  async getConsultations(): Promise<Consultation[]> {
    try {
      const response = await consultationApi.getConsultations();
      return response.map((dto) => this.mapDtoToEntity(dto));
    } catch (error) {
      // API가 없는 경우 목업 데이터 반환
      console.warn("Consultations API not available, using mock data");
      return this.getMockConsultations();
    }
  }

  async registerEmployeeSchedule(request: RegisterEmployeeScheduleRequest): Promise<void> {
    return await consultationApi.registerEmployeeSchedule(ConsultationMapper.toDto(request));
  }

  // 간호사가 선택한 상담 일정 조회 메서드 추가
  async getEmployeeSchedule(): Promise<EmployeeScheduleResponse> {
    try {
      const response = await consultationApi.getEmployeeSchedule();
      return ConsultationMapper.toEmployeeScheduleEntity(response);
    } catch (error) {
      console.warn("Employee schedule API not available, returning empty array");
      return { checkedTime: [] };
    }
  }

  /**
   * 보호자용 상담 일정 목록 조회 (calendar)
   */
  async getConsultationsForGuardian(
    guardianId: number
  ): Promise<Consultation[]> {
    // API가 없는 경우 mock 데이터 반환
    console.warn(
      "Consultations for guardian API not available, using mock data",
    );
    return this.getMockConsultations();
  }

  /**
   * DTO를 Entity로 변환
   */
  private mapDtoToEntity(dto: any): Consultation {
    return {
      id: dto.id,
      patientName: dto.patientName,
      title: dto.title,
      guardianName: dto.guardianName,
      employeeName: dto.employeeName,
      meetingTime: dto.meetingTime,
    };
  }

  /**
   * Mock 데이터 생성
   */
  private getMockConsultations(): Consultation[] {
    const today = new Date();
    // 한국 시간으로 오늘 날짜 생성
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    const todayStr = `${year}-${month}-${day}`;

    return [
      {
        id: 1,
        patientName: "김환자",
        title: "당뇨 관리 상담",
        guardianName: "김아들",
        employeeName: "박간호사",
        meetingTime: `2030-08-15T10:00:00+09:00`,
      },
      {
        id: 2,
        patientName: "이할머니",
        title: "관절염 관리 상담",
        guardianName: "이딸",
        employeeName: "김간호사",
        meetingTime: `2030-08-15T13:00:00+09:00`,
      },
      {
        id: 3,
        patientName: "박할아버지",
        title: "혈압 관리 상담",
        guardianName: "박아들",
        employeeName: "이간호사",
        meetingTime: `2030-08-15T15:00:00+09:00`,
      },
      {
        id: 4,
        patientName: "최환자",
        title: "천식 관리 상담",
        guardianName: "최딸",
        employeeName: "정간호사",
        meetingTime: `2030-08-15T16:30:00+09:00`,
      },
    ];
  }
}
