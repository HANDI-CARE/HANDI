import type { Hospital } from "../../domain/Hospital";
import { hospitalApi } from "../../infrastructure/api/hospitalApi";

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
  async getHospitalsForGuardian(guardianId: string): Promise<Hospital[]> {
    // API가 없는 경우 mock 데이터 반환
    console.warn("Hospitals for guardian API not available, using mock data");
    return this.getMockHospitals();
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
}
