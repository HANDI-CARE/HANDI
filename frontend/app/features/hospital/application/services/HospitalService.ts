import type {
  OffsetPaginatedRequestParams,
  OffsetPaginatedResponseDto,
} from "~/shared/infrastructure/api/dto";
import type { AllSchedules, Hospital } from "../../domain/Hospital";
import { hospitalApi } from "../../infrastructure/api/hospitalApi";
import { HospitalMapper } from "../mappers/HospitalMapper";

export class HospitalService {
  private readonly basePath = "/api/v1/hospital-schedules";

  // 싱글톤 인스턴스
  private static instance: HospitalService | null = null;

  // 싱글톤 인스턴스 반환
  public static getInstance(): HospitalService {
    if (!HospitalService.instance) {
      HospitalService.instance = new HospitalService();
    }
    return HospitalService.instance;
  }

  // 생성자를 private으로 만들어 외부에서 new로 생성 불가
  private constructor() {}

  /**
   * 대시보드용 병원 일정 목록 조회 (쿠키 기반 사용자 식별)
   */
  async getHospitals(): Promise<Hospital[]> {
    try {
      const response = await hospitalApi.getHospitals();
      return response.map((dto) => this.mapDtoToEntity(dto));
    } catch (error) {
      // API가 없는 경우 목업 데이터 반환
      console.warn("Hospitals API not available, using mock data");
      return this.getMockHospitals();
    }
  }

  /**
   * 보호자용 병원 일정 목록 조회 (calendar)
   */
  async getHospitalsForGuardian(guardianId: number): Promise<Hospital[]> {
    // API가 없는 경우 mock 데이터 반환
    console.warn("Hospitals for guardian API not available, using mock data");
    return this.getMockHospitals();
  }

  /**
   * 모든 스케줄 조회
   */
  async getAllSchedules(
    searchParams: {
      meetingType: "withDoctor" | "withEmployee";
    },
    paginationParams: OffsetPaginatedRequestParams
  ): Promise<OffsetPaginatedResponseDto<AllSchedules[]>> {
    try {
      const response = await hospitalApi.getAllSchedules(
        searchParams,
        paginationParams
      );
      return {
        ...response,
        result:
          response.result?.map((dto) => HospitalMapper.toEntity(dto)) || [],
      };
    } catch (error) {
      console.error("Error fetching schedules:", error);
      return this.getMockSchedules();
    }
  }

  /**
   * DTO를 Entity로 변환
   */
  private mapDtoToEntity(dto: any): Hospital {
    return {
      id: dto.id,
      seniorId: dto.seniorId,
      patientName: dto.patientName,
      hospitalName: dto.hospitalName,
      department: dto.department,
      appointmentTime: dto.appointmentTime,
      status: dto.status,
      note: dto.note,
      doctorName: dto.doctorName,
    };
  }

  /**
   * Mock 데이터 생성
   */
  private getMockHospitals(): Hospital[] {
    const today = new Date();
    // 한국 시간으로 오늘 날짜 생성
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    const todayStr = `${year}-${month}-${day}`;

    return [
      {
        id: 1,
        seniorId: 1,
        patientName: "김환자",
        hospitalName: "서울대병원",
        department: "내분비내과",
        appointmentTime: `${todayStr}T09:30:00+09:00`,
        status: "SCHEDULED",
        note: "혈당 수치가 불안정하여 주의가 필요합니다.",
        doctorName: "김의사",
      },
      {
        id: 2,
        seniorId: 2,
        patientName: "이할머니",
        hospitalName: "연세대병원",
        department: "정형외과",
        appointmentTime: `${todayStr}T11:00:00+09:00`,
        status: "SCHEDULED",
        note: "관절 상태가 안정적으로 유지되고 있습니다.",
        doctorName: "박의사",
      },
      {
        id: 3,
        seniorId: 3,
        patientName: "박할아버지",
        hospitalName: "삼성서울병원",
        department: "심장내과",
        appointmentTime: `${todayStr}T14:00:00+09:00`,
        status: "SCHEDULED",
        note: "혈압이 높아 즉시 의료진 상담이 필요합니다.",
        doctorName: "이의사",
      },
      {
        id: 4,
        seniorId: 4,
        patientName: "최환자",
        hospitalName: "고려대병원",
        department: "호흡기내과",
        appointmentTime: `${todayStr}T16:30:00+09:00`,
        status: "SCHEDULED",
        note: "호흡이 다소 불안정하여 모니터링이 필요합니다.",
        doctorName: "최의사",
      },
      {
        id: 5,
        seniorId: 5,
        patientName: "정환자",
        hospitalName: "성균관대병원",
        department: "소화기내과",
        appointmentTime: `${todayStr}T17:30:00+09:00`,
        status: "SCHEDULED",
        note: "소화 기능이 정상적으로 유지되고 있습니다.",
        doctorName: "정의사",
      },
    ];
  }

  private getMockSchedules(): OffsetPaginatedResponseDto<AllSchedules[]> {
    // 모든 스케줄에서 동일한 nurse 정보 사용 (간호사 기준으로 모든 스케줄을 반환하므로)
    const commonNurse = {
      id: 1,
      name: "박간호사",
      email: "nurse.park@example.com",
      phoneNumber: "010-1234-5678",
    };

    const mockData: AllSchedules[] = [
      {
        id: 1,
        title: "병원 정기 상담",
        meetingTime: new Date("2025-08-13T09:30:00+09:00"),
        status: "CONDUCTED" as const,
        meetingType: "withDoctor" as const,
        content: "정기 상담입니다",
        classification: "내과",
        hospitalName: "서울대병원",
        doctorName: "김의사",
        nurse: commonNurse,
        guardian: {
          id: 1,
          name: "박보호자",
          email: "kim@example.com",
          phoneNumber: "010-1234-2678",
        },
        senior: {
          id: 1,
          name: "김환자",
          gender: "MALE" as const,
          note: "당뇨 관리중인 환자",
          age: 70,
        },
        startedAt: new Date("2025-01-01T09:30:00+09:00"),
        endedAt: new Date("2025-01-01T10:30:00+09:00"),
      },
      {
        id: 2,
        title: "심장 검사 상담",
        meetingTime: new Date("2025-08-13T10:00:00+09:00"),
        status: "CONDUCTED" as const,
        meetingType: "withDoctor" as const,
        content: "심장 기능 검사 결과 상담",
        classification: "심장내과",
        hospitalName: "연세대병원",
        doctorName: "이의사",
        nurse: commonNurse,
        guardian: {
          id: 2,
          name: "이보호자",
          email: "guardian.lee@example.com",
          phoneNumber: "010-2345-6789",
        },
        senior: {
          id: 2,
          name: "이할머니",
          gender: "FEMALE" as const,
          note: "고혈압 환자",
          age: 75,
        },
        startedAt: new Date("2025-01-02T10:00:00+09:00"),
        endedAt: new Date("2025-01-02T11:00:00+09:00"),
      },
      {
        id: 3,
        title: "관절 치료 상담",
        meetingTime: new Date("2025-08-13T14:30:00+09:00"),
        status: "CONDUCTED" as const,
        meetingType: "withEmployee" as const,
        content: "무릎 관절 통증 치료 상담",
        classification: null,
        hospitalName: null,
        doctorName: null,
        nurse: commonNurse,
        guardian: {
          id: 3,
          name: "박보호자",
          email: "guardian.park@example.com",
          phoneNumber: "010-3456-7890",
        },
        senior: {
          id: 3,
          name: "박할아버지",
          gender: "MALE" as const,
          note: "관절염 환자",
          age: 80,
        },
        startedAt: new Date("2025-01-03T14:30:00+09:00"),
        endedAt: new Date("2025-01-03T15:30:00+09:00"),
      },
      {
        id: 4,
        title: "호흡기 검사 상담",
        meetingTime: new Date("2025-08-13T10:30:00+09:00"),
        status: "CONDUCTED" as const,
        meetingType: "withDoctor" as const,
        content: "폐 기능 검사 및 상담",
        classification: "호흡기내과",
        hospitalName: "고려대병원",
        doctorName: "최의사",
        nurse: commonNurse,
        guardian: {
          id: 4,
          name: "최보호자",
          email: "guardian.choi@example.com",
          phoneNumber: "010-4567-8901",
        },
        senior: {
          id: 4,
          name: "최환자",
          gender: "FEMALE" as const,
          note: "천식 환자",
          age: 68,
        },
        startedAt: new Date("2025-01-04T11:00:00+09:00"),
        endedAt: new Date("2025-01-04T12:00:00+09:00"),
      },
      {
        id: 5,
        title: "소화기 검사 상담",
        meetingTime: new Date("2025-01-05T15:00:00+09:00"),
        status: "CONDUCTED" as const,
        meetingType: "withDoctor" as const,
        content: "위내시경 검사 결과 상담",
        classification: "소화기내과",
        hospitalName: "성균관대병원",
        doctorName: "정의사",
        nurse: commonNurse,
        guardian: {
          id: 5,
          name: "정보호자",
          email: "guardian.jung@example.com",
          phoneNumber: "010-5678-9012",
        },
        senior: {
          id: 5,
          name: "정환자",
          gender: "MALE" as const,
          note: "위염 환자",
          age: 72,
        },
        startedAt: new Date("2025-01-05T15:00:00+09:00"),
        endedAt: new Date("2025-01-05T16:00:00+09:00"),
      },
      {
        id: 6,
        title: "간호사 정기 방문",
        meetingTime: new Date("2025-01-06T09:00:00+09:00"),
        status: "CONDUCTED" as const,
        meetingType: "withEmployee",
        content: "정기 건강 상태 점검",
        classification: null,
        hospitalName: null,
        doctorName: null,
        nurse: commonNurse,
        guardian: {
          id: 6,
          name: "김보호자",
          email: "guardian.kim@example.com",
          phoneNumber: "010-6789-0123",
        },
        senior: {
          id: 6,
          name: "김할머니",
          gender: "FEMALE" as const,
          note: "당뇨 관리중인 환자",
          age: 78,
        },
        startedAt: new Date("2025-01-06T09:00:00+09:00"),
        endedAt: new Date("2025-01-06T10:00:00+09:00"),
      },
      {
        id: 7,
        title: "영양사 상담",
        meetingTime: new Date("2025-01-07T13:00:00+09:00"),
        status: "CONDUCTED" as const,
        meetingType: "withEmployee",
        content: "식단 조정 및 영양 상담",
        classification: null,
        hospitalName: null,
        doctorName: null,
        nurse: commonNurse,
        guardian: {
          id: 7,
          name: "박보호자",
          email: "guardian.park@example.com",
          phoneNumber: "010-7890-1234",
        },
        senior: {
          id: 7,
          name: "박할아버지",
          gender: "MALE" as const,
          note: "저염식 필요",
          age: 82,
        },
        startedAt: new Date("2025-01-07T13:00:00+09:00"),
        endedAt: new Date("2025-01-07T14:00:00+09:00"),
      },
      {
        id: 8,
        title: "물리치료사 상담",
        meetingTime: new Date("2025-01-08T16:00:00+09:00"),
        status: "CONDUCTED" as const,
        meetingType: "withEmployee",
        content: "재활 운동 프로그램 상담",
        classification: null,
        hospitalName: null,
        doctorName: null,
        nurse: commonNurse,
        guardian: {
          id: 8,
          name: "이보호자",
          email: "guardian.lee@example.com",
          phoneNumber: "010-8901-2345",
        },
        senior: {
          id: 8,
          name: "이환자",
          gender: "FEMALE" as const,
          note: "뇌졸중 후유증",
          age: 76,
        },
        startedAt: new Date("2025-01-08T16:00:00+09:00"),
        endedAt: new Date("2025-01-08T17:00:00+09:00"),
      },
      {
        id: 9,
        title: "정신건강 상담",
        meetingTime: new Date("2025-01-09T10:30:00+09:00"),
        status: "CONDUCTED" as const,
        meetingType: "withEmployee",
        content: "우울증 증상 상담",
        classification: null,
        hospitalName: null,
        doctorName: null,
        nurse: commonNurse,
        guardian: {
          id: 9,
          name: "최보호자",
          email: "guardian.choi@example.com",
          phoneNumber: "010-9012-3456",
        },
        senior: {
          id: 9,
          name: "최할머니",
          gender: "FEMALE" as const,
          note: "우울증 환자",
          age: 74,
        },
        startedAt: new Date("2025-01-09T10:30:00+09:00"),
        endedAt: new Date("2025-01-09T11:30:00+09:00"),
      },
      {
        id: 10,
        title: "사회복지사 상담",
        meetingTime: new Date("2025-01-10T14:00:00+09:00"),
        status: "CONDUCTED" as const,
        meetingType: "withEmployee",
        content: "복지 혜택 및 서비스 상담",
        classification: null,
        hospitalName: null,
        doctorName: null,
        nurse: commonNurse,
        guardian: {
          id: 10,
          name: "정보호자",
          email: "guardian.jung@example.com",
          phoneNumber: "010-0123-4567",
        },
        senior: {
          id: 10,
          name: "정할아버지",
          gender: "MALE" as const,
          note: "독거노인",
          age: 85,
        },
        startedAt: new Date("2025-01-10T14:00:00+09:00"),
        endedAt: new Date("2025-01-10T15:00:00+09:00"),
      },
    ];

    return {
      success: true,
      message: "목업 데이터가 성공적으로 조회되었습니다.",
      result: mockData,
      pageInfo: {
        page: 0,
        size: mockData.length,
        totalElements: mockData.length,
        totalPages: 1,
        first: true,
        last: true,
        hasNext: false,
        hasPrevious: false,
        empty: false,
      },
    };
  }
}
