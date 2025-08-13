import type { DrugInfo } from "~/features/drug/application/domain/DrugInfo";
import type { DrugSummary } from "~/features/drug/application/domain/DrugSummary";
import type { OffsetPaginated } from "~/shared/domain/pagination";
import { formatDate, parseDateTime } from "~/shared/utils/dateUtils";
import type { ObservationRecord } from "../../domain/ObservationRecord";
import type {
  MedicationSchedule,
  ObservationRecords,
  Patient,
  PatientData,
  PatientList,
  PatientMemo,
  SeniorEmployee,
  TodayMedicationSchedule,
} from "../../domain/Patient";
import type { VitalSign } from "../../domain/VitalSign";
import { patientApi } from "../../infrastructure/api/patientApi";
import type {
  CreatePatientRequestDto,
  PatientDataDto,
  UpdatePatientRequestDto,
} from "../../infrastructure/dto/PatientDto";
import { PatientMapper } from "../mappers/PatientMapper";

export class PatientService {
  private readonly basePath = "/patients";

  // 싱글톤 인스턴스
  private static instance: PatientService | null = null;

  // 싱글톤 인스턴스 반환
  public static getInstance(): PatientService {
    if (!PatientService.instance) {
      PatientService.instance = new PatientService();
    }
    return PatientService.instance;
  }

  // 생성자를 private으로 만들어 외부에서 new로 생성 불가
  private constructor() {}

  /**
   * 대시보드용 환자 리스트 조회 (쿠키 기반 사용자 식별)
   */
  async getRecentSignificant(): Promise<PatientList[]> {
    try {
      const response = await patientApi.getRecentSignificant();
      return PatientMapper.patientListToEntityList(response);
    } catch (error) {
      console.warn("Recent significant API not available, using mock data");
      return this.getMockSignificantData();
    }
  }

  /**
   * 대시보드용 환자 데이터 조회
   */
  async getPatientDataForDashboard(nurseId: string): Promise<PatientData[]> {
    // Mock nurse ID인 경우 바로 mock 데이터 반환
    if (nurseId === "mock-nurse-id") {
      return this.getMockPatientData();
    }

    try {
      const response = await patientApi.getPatientDataForDashboard(nurseId);
      return response.map((dto) => this.mapDtoToEntity(dto));
    } catch (error) {
      console.warn("Patient dashboard API not available, using mock data");
      return this.getMockPatientData();
    }
  }

  /**
   * 전체 환자목록 (/nurse/patients)
   */
  async getPatientsForDashboard(nurseId: string): Promise<PatientData[]> {
    // API가 없는 경우 mock 데이터 반환
    console.warn("Patients for dashboard API not available, using mock data");
    return this.getMockPatientData();
  }

  /**
   * 오늘 복약 스케줄 조회 (쿠키 기반 사용자 식별)
   */
  async getTodayMedicationSchedules(): Promise<MedicationSchedule[]> {
    try {
      const response = await patientApi.getTodayMedicationSchedules();
      return PatientMapper.medicationScheduleToEntityList(response);
    } catch (error) {
      console.warn(
        "Today medication schedules API not available, using mock data"
      );
      return this.getMockMedicationSchedules();
    }
  }

  /**
   * 특정 복약 스케줄 조회
   */
  async getMedicationSchedule(id: number): Promise<MedicationSchedule> {
    try {
      const response = await patientApi.getMedicationSchedule(id);
      return PatientMapper.medicationScheduleToEntity(response);
    } catch (error) {
      console.warn("Medication schedule API not available, using mock data");
      return this.getMockMedicationSchedule(id);
    }
  }

  /**
   * 오늘 복약 내역 조회 (새로운 API 응답 구조)
   */
  async getTodayMedicationSchedulesNew(): Promise<TodayMedicationSchedule[]> {
    try {
      const response = await patientApi.getTodayMedicationSchedulesNew();
      return PatientMapper.todayMedicationScheduleToEntityList(response);
    } catch (error) {
      console.warn(
        "Today medication schedules new API not available, using mock data"
      );
      return this.getMockTodayMedicationSchedules();
    }
  }

  /**
   * 처방 생성
   */
  async createPrescription(
    patientId: number,
    data: {
      medicationName: string;
      startDate: string;
      endDate: string;
      description: {
        drug_candidates: DrugInfo[];
      };
      medicationTimes: string[];
      drug_summary: DrugSummary[];
    }
  ): Promise<void> {
    return patientApi.createPrescription(patientId, data);
  }

  /**
   * Mock 복약 스케줄 데이터 반환
   */
  private getMockMedicationSchedules(): MedicationSchedule[] {
    return [
      {
        id: 1,
        seniorId: 1,
        seniorName: "김할머니",
        medicationName: "아스피린",
        startDate: "2025-01-01",
        endDate: "2025-01-31",
        description: {
          drug_candidates: [
            {
              image:
                "https://nedrug.mfds.go.kr/pbp/cmn/itemImageDownload/1Oi0vWfEzG0",
              dosage: "",
              category: "소화성궤양용제",
              extraInfo: "시메티딘",
              appearance: "이약은연녹색의원형정제이다.",
              dosageForm: "원형",
              description: {
                상세: {
                  "용법 및 용량":
                    "노인 환자는 신장 기능이 저하될 수 있으므로, 일반 성인 용법인 1회 400mg을 하루 2회 또는 취침 시 800mg으로 투여할 수 있지만, 신장 기능에 따라 용량을 조절해야 합니다. 필요 시 1회 300mg을 하루 4회로 나누어 복용할 수 있으며, 최대 1일 2.4g을 초과하지 않도록 주의해야 합니다.",
                  "효능 및 효과":
                    "타가틴정은 위염, 위 및 십이지장 궤양, 역류성 식도염 등의 증상을 개선하는 데 도움을 줍니다. 특히 노인 환자에게는 위 점막의 병변을 개선하여 소화기 건강을 유지하는 데 중요한 역할을 합니다.",
                  "복약 시 주의 사항":
                    "타가틴정을 복용할 때는 졸음이 올 수 있으므로 운전이나 위험한 기계 조작을 피해야 합니다. 또한, 신장 기능이 저하된 환자는 용량을 조절해야 하며, 유당을 함유하고 있어 유당불내증이 있는 환자는 복용을 피해야 합니다. 이 약물은 다른 약물과 상호작용할 수 있으므로, 특히 쿠마린계 항응고제와 함께 복용할 경우 프로트롬빈 시간을 주의 깊게 관찰해야 합니다.",
                },
                키워드: {
                  "용법 및 용량": "1회 400mg, 하루 2회, 취침 시 800mg 가능",
                  "효능 및 효과": "위염 개선, 궤양 치료, 역류성 식도염 완화",
                  "복약 시 주의 사항":
                    "졸음 주의, 신장 기능 저하 시 용량 조절, 유당불내증 주의",
                },
              },
              productName: "타가틴정",
              thicknessMm: "4.7",
              formCodeName: "나정",
              manufacturer: "위더스제약(주)",
              similarity_score: 1,
            },
          ],
        },
        medicationInfo: "혈압 조절을 위한 약물",
        medicationTimes: ["AFTER_BREAKFAST", "AFTER_DINNER"],
        scheduledTimes: ["08:30", "19:30"],
        isCompleted: false,
        completedAt: undefined,
      },
      {
        id: 2,
        seniorId: 2,
        seniorName: "박할아버지",
        medicationName: "메트포르민",
        startDate: "2025-01-01",
        endDate: "2025-01-31",
        description: {
          drug_candidates: [
            {
              image:
                "https://nedrug.mfds.go.kr/pbp/cmn/itemImageDownload/1Oi0vWfEzG0",
              dosage: "",
              category: "소화성궤양용제",
              extraInfo: "시메티딘",
              appearance: "이약은연녹색의원형정제이다.",
              dosageForm: "원형",
              description: {
                상세: {
                  "용법 및 용량":
                    "노인 환자는 신장 기능이 저하될 수 있으므로, 일반 성인 용법인 1회 400mg을 하루 2회 또는 취침 시 800mg으로 투여할 수 있지만, 신장 기능에 따라 용량을 조절해야 합니다. 필요 시 1회 300mg을 하루 4회로 나누어 복용할 수 있으며, 최대 1일 2.4g을 초과하지 않도록 주의해야 합니다.",
                  "효능 및 효과":
                    "타가틴정은 위염, 위 및 십이지장 궤양, 역류성 식도염 등의 증상을 개선하는 데 도움을 줍니다. 특히 노인 환자에게는 위 점막의 병변을 개선하여 소화기 건강을 유지하는 데 중요한 역할을 합니다.",
                  "복약 시 주의 사항":
                    "타가틴정을 복용할 때는 졸음이 올 수 있으므로 운전이나 위험한 기계 조작을 피해야 합니다. 또한, 신장 기능이 저하된 환자는 용량을 조절해야 하며, 유당을 함유하고 있어 유당불내증이 있는 환자는 복용을 피해야 합니다. 이 약물은 다른 약물과 상호작용할 수 있으므로, 특히 쿠마린계 항응고제와 함께 복용할 경우 프로트롬빈 시간을 주의 깊게 관찰해야 합니다.",
                },
                키워드: {
                  "용법 및 용량": "1회 400mg, 하루 2회, 취침 시 800mg 가능",
                  "효능 및 효과": "위염 개선, 궤양 치료, 역류성 식도염 완화",
                  "복약 시 주의 사항":
                    "졸음 주의, 신장 기능 저하 시 용량 조절, 유당불내증 주의",
                },
              },
              productName: "타가틴정",
              thicknessMm: "4.7",
              formCodeName: "나정",
              manufacturer: "위더스제약(주)",
              similarity_score: 1,
            },
          ],
        },
        medicationInfo: "당뇨 관리 약물",
        medicationTimes: ["BEFORE_BREAKFAST", "BEFORE_DINNER"],
        scheduledTimes: ["07:30", "18:30"],
      },
      {
        id: 3,
        seniorId: 3,
        seniorName: "이할머니",
        medicationName: "칼슘제",
        startDate: "2025-01-01",
        endDate: "2025-01-31",
        description: {
          drug_candidates: [
            {
              image:
                "https://nedrug.mfds.go.kr/pbp/cmn/itemImageDownload/1Oi0vWfEzG0",
              dosage: "",
              category: "소화성궤양용제",
              extraInfo: "시메티딘",
              appearance: "이약은연녹색의원형정제이다.",
              dosageForm: "원형",
              description: {
                상세: {
                  "용법 및 용량":
                    "노인 환자는 신장 기능이 저하될 수 있으므로, 일반 성인 용법인 1회 400mg을 하루 2회 또는 취침 시 800mg으로 투여할 수 있지만, 신장 기능에 따라 용량을 조절해야 합니다. 필요 시 1회 300mg을 하루 4회로 나누어 복용할 수 있으며, 최대 1일 2.4g을 초과하지 않도록 주의해야 합니다.",
                  "효능 및 효과":
                    "타가틴정은 위염, 위 및 십이지장 궤양, 역류성 식도염 등의 증상을 개선하는 데 도움을 줍니다. 특히 노인 환자에게는 위 점막의 병변을 개선하여 소화기 건강을 유지하는 데 중요한 역할을 합니다.",
                  "복약 시 주의 사항":
                    "타가틴정을 복용할 때는 졸음이 올 수 있으므로 운전이나 위험한 기계 조작을 피해야 합니다. 또한, 신장 기능이 저하된 환자는 용량을 조절해야 하며, 유당을 함유하고 있어 유당불내증이 있는 환자는 복용을 피해야 합니다. 이 약물은 다른 약물과 상호작용할 수 있으므로, 특히 쿠마린계 항응고제와 함께 복용할 경우 프로트롬빈 시간을 주의 깊게 관찰해야 합니다.",
                },
                키워드: {
                  "용법 및 용량": "1회 400mg, 하루 2회, 취침 시 800mg 가능",
                  "효능 및 효과": "위염 개선, 궤양 치료, 역류성 식도염 완화",
                  "복약 시 주의 사항":
                    "졸음 주의, 신장 기능 저하 시 용량 조절, 유당불내증 주의",
                },
              },
              productName: "타가틴정",
              thicknessMm: "4.7",
              formCodeName: "나정",
              manufacturer: "위더스제약(주)",
              similarity_score: 1,
            },
          ],
        },
        medicationInfo: "뼈 건강을 위한 보조제",
        medicationTimes: ["AFTER_LUNCH", "BEDTIME"],
        scheduledTimes: ["13:30", "21:00"],
      },
      {
        id: 4,
        seniorId: 4,
        seniorName: "최할아버지",
        medicationName: "비타민D",
        startDate: "2025-01-01",
        endDate: "2025-01-31",
        description: {
          drug_candidates: [
            {
              image:
                "https://nedrug.mfds.go.kr/pbp/cmn/itemImageDownload/1Oi0vWfEzG0",
              dosage: "",
              category: "소화성궤양용제",
              extraInfo: "시메티딘",
              appearance: "이약은연녹색의원형정제이다.",
              dosageForm: "원형",
              description: {
                상세: {
                  "용법 및 용량":
                    "노인 환자는 신장 기능이 저하될 수 있으므로, 일반 성인 용법인 1회 400mg을 하루 2회 또는 취침 시 800mg으로 투여할 수 있지만, 신장 기능에 따라 용량을 조절해야 합니다. 필요 시 1회 300mg을 하루 4회로 나누어 복용할 수 있으며, 최대 1일 2.4g을 초과하지 않도록 주의해야 합니다.",
                  "효능 및 효과":
                    "타가틴정은 위염, 위 및 십이지장 궤양, 역류성 식도염 등의 증상을 개선하는 데 도움을 줍니다. 특히 노인 환자에게는 위 점막의 병변을 개선하여 소화기 건강을 유지하는 데 중요한 역할을 합니다.",
                  "복약 시 주의 사항":
                    "타가틴정을 복용할 때는 졸음이 올 수 있으므로 운전이나 위험한 기계 조작을 피해야 합니다. 또한, 신장 기능이 저하된 환자는 용량을 조절해야 하며, 유당을 함유하고 있어 유당불내증이 있는 환자는 복용을 피해야 합니다. 이 약물은 다른 약물과 상호작용할 수 있으므로, 특히 쿠마린계 항응고제와 함께 복용할 경우 프로트롬빈 시간을 주의 깊게 관찰해야 합니다.",
                },
                키워드: {
                  "용법 및 용량": "1회 400mg, 하루 2회, 취침 시 800mg 가능",
                  "효능 및 효과": "위염 개선, 궤양 치료, 역류성 식도염 완화",
                  "복약 시 주의 사항":
                    "졸음 주의, 신장 기능 저하 시 용량 조절, 유당불내증 주의",
                },
              },
              productName: "타가틴정",
              thicknessMm: "4.7",
              formCodeName: "나정",
              manufacturer: "위더스제약(주)",
              similarity_score: 1,
            },
          ],
        },
        medicationInfo: "면역력 증진을 위한 비타민",
        medicationTimes: ["AFTER_BREAKFAST"],
        scheduledTimes: ["08:30"],
        isCompleted: false,
        completedAt: undefined,
      },
    ];
  }

  /**
   * Mock 특정 복약 스케줄 데이터 반환
   */
  private getMockMedicationSchedule(id: number): MedicationSchedule {
    return {
      id: id,
      seniorId: 1,
      seniorName: "김할머니",
      medicationName: "아스피린",
      startDate: "2025-01-01",
      endDate: "2025-01-31",
      description: {
        drug_candidates: [
          {
            image:
              "https://nedrug.mfds.go.kr/pbp/cmn/itemImageDownload/1Oi0vWfEzG0",
            dosage: "",
            category: "소화성궤양용제",
            extraInfo: "시메티딘",
            appearance: "이약은연녹색의원형정제이다.",
            dosageForm: "원형",
            description: {
              상세: {
                "용법 및 용량":
                  "노인 환자는 신장 기능이 저하될 수 있으므로, 일반 성인 용법인 1회 400mg을 하루 2회 또는 취침 시 800mg으로 투여할 수 있지만, 신장 기능에 따라 용량을 조절해야 합니다. 필요 시 1회 300mg을 하루 4회로 나누어 복용할 수 있으며, 최대 1일 2.4g을 초과하지 않도록 주의해야 합니다.",
                "효능 및 효과":
                  "타가틴정은 위염, 위 및 십이지장 궤양, 역류성 식도염 등의 증상을 개선하는 데 도움을 줍니다. 특히 노인 환자에게는 위 점막의 병변을 개선하여 소화기 건강을 유지하는 데 중요한 역할을 합니다.",
                "복약 시 주의 사항":
                  "타가틴정을 복용할 때는 졸음이 올 수 있으므로 운전이나 위험한 기계 조작을 피해야 합니다. 또한, 신장 기능이 저하된 환자는 용량을 조절해야 하며, 유당을 함유하고 있어 유당불내증이 있는 환자는 복용을 피해야 합니다. 이 약물은 다른 약물과 상호작용할 수 있으므로, 특히 쿠마린계 항응고제와 함께 복용할 경우 프로트롬빈 시간을 주의 깊게 관찰해야 합니다.",
              },
              키워드: {
                "용법 및 용량": "1회 400mg, 하루 2회, 취침 시 800mg 가능",
                "효능 및 효과": "위염 개선, 궤양 치료, 역류성 식도염 완화",
                "복약 시 주의 사항":
                  "졸음 주의, 신장 기능 저하 시 용량 조절, 유당불내증 주의",
              },
            },
            productName: "타가틴정",
            thicknessMm: "4.7",
            formCodeName: "나정",
            manufacturer: "위더스제약(주)",
            similarity_score: 1,
          },
        ],
      },
      medicationInfo: "혈압 조절을 위한 약물",
      medicationTimes: ["AFTER_BREAKFAST", "AFTER_DINNER"],
      scheduledTimes: ["08:30", "19:30"],
      isCompleted: false,
      completedAt: undefined,
    };
  }

  /**
   * Mock 환자 데이터 반환
   */
  private getMockPatientData(): PatientData[] {
    const mockPatientData: PatientDataDto[] = [
      {
        id: "1",
        name: "김환자",
        age: 65,
        diagnosis: "당뇨 관리",
        last_visit: "2025-01-02",
        status: "위험",
        note: "최근 혈당 수치가 높아 주의가 필요합니다.",
        medication_schedule: [
          {
            id: 1,
            seniorId: 1,
            seniorName: "김환자",
            medicationName: "메트포르민",
            startDate: "2025-01-01",
            endDate: "2025-01-31",
            description: {
              drug_candidates: [
                {
                  image:
                    "https://nedrug.mfds.go.kr/pbp/cmn/itemImageDownload/1Oi0vWfEzG0",
                  dosage: "",
                  category: "소화성궤양용제",
                  extraInfo: "시메티딘",
                  appearance: "이약은연녹색의원형정제이다.",
                  dosageForm: "원형",
                  description: {
                    상세: {
                      "용법 및 용량":
                        "노인 환자는 신장 기능이 저하될 수 있으므로, 일반 성인 용법인 1회 400mg을 하루 2회 또는 취침 시 800mg으로 투여할 수 있지만, 신장 기능에 따라 용량을 조절해야 합니다. 필요 시 1회 300mg을 하루 4회로 나누어 복용할 수 있으며, 최대 1일 2.4g을 초과하지 않도록 주의해야 합니다.",
                      "효능 및 효과":
                        "타가틴정은 위염, 위 및 십이지장 궤양, 역류성 식도염 등의 증상을 개선하는 데 도움을 줍니다. 특히 노인 환자에게는 위 점막의 병변을 개선하여 소화기 건강을 유지하는 데 중요한 역할을 합니다.",
                      "복약 시 주의 사항":
                        "타가틴정을 복용할 때는 졸음이 올 수 있으므로 운전이나 위험한 기계 조작을 피해야 합니다. 또한, 신장 기능이 저하된 환자는 용량을 조절해야 하며, 유당을 함유하고 있어 유당불내증이 있는 환자는 복용을 피해야 합니다. 이 약물은 다른 약물과 상호작용할 수 있으므로, 특히 쿠마린계 항응고제와 함께 복용할 경우 프로트롬빈 시간을 주의 깊게 관찰해야 합니다.",
                    },
                    키워드: {
                      "용법 및 용량": "1회 400mg, 하루 2회, 취침 시 800mg 가능",
                      "효능 및 효과":
                        "위염 개선, 궤양 치료, 역류성 식도염 완화",
                      "복약 시 주의 사항":
                        "졸음 주의, 신장 기능 저하 시 용량 조절, 유당불내증 주의",
                    },
                  },
                  productName: "타가틴정",
                  thicknessMm: "4.7",
                  formCodeName: "나정",
                  manufacturer: "위더스제약(주)",
                  similarity_score: 1,
                },
              ],
            },
            medicationInfo: "혈당 조절을 위한 약물",
            medicationTimes: ["AFTER_BREAKFAST", "AFTER_DINNER"],
            scheduledTimes: ["08:30", "19:30"],
            isCompleted: false,
            completedAt: undefined,
          },
          {
            id: 2,
            seniorId: 1,
            seniorName: "김환자",
            medicationName: "아스피린",
            startDate: "2025-01-01",
            endDate: "2025-01-31",
            description: {
              drug_candidates: [
                {
                  image:
                    "https://nedrug.mfds.go.kr/pbp/cmn/itemImageDownload/1Oi0vWfEzG0",
                  dosage: "",
                  category: "소화성궤양용제",
                  extraInfo: "시메티딘",
                  appearance: "이약은연녹색의원형정제이다.",
                  dosageForm: "원형",
                  description: {
                    상세: {
                      "용법 및 용량":
                        "노인 환자는 신장 기능이 저하될 수 있으므로, 일반 성인 용법인 1회 400mg을 하루 2회 또는 취침 시 800mg으로 투여할 수 있지만, 신장 기능에 따라 용량을 조절해야 합니다. 필요 시 1회 300mg을 하루 4회로 나누어 복용할 수 있으며, 최대 1일 2.4g을 초과하지 않도록 주의해야 합니다.",
                      "효능 및 효과":
                        "타가틴정은 위염, 위 및 십이지장 궤양, 역류성 식도염 등의 증상을 개선하는 데 도움을 줍니다. 특히 노인 환자에게는 위 점막의 병변을 개선하여 소화기 건강을 유지하는 데 중요한 역할을 합니다.",
                      "복약 시 주의 사항":
                        "타가틴정을 복용할 때는 졸음이 올 수 있으므로 운전이나 위험한 기계 조작을 피해야 합니다. 또한, 신장 기능이 저하된 환자는 용량을 조절해야 하며, 유당을 함유하고 있어 유당불내증이 있는 환자는 복용을 피해야 합니다. 이 약물은 다른 약물과 상호작용할 수 있으므로, 특히 쿠마린계 항응고제와 함께 복용할 경우 프로트롬빈 시간을 주의 깊게 관찰해야 합니다.",
                    },
                    키워드: {
                      "용법 및 용량": "1회 400mg, 하루 2회, 취침 시 800mg 가능",
                      "효능 및 효과":
                        "위염 개선, 궤양 치료, 역류성 식도염 완화",
                      "복약 시 주의 사항":
                        "졸음 주의, 신장 기능 저하 시 용량 조절, 유당불내증 주의",
                    },
                  },
                  productName: "타가틴정",
                  thicknessMm: "4.7",
                  formCodeName: "나정",
                  manufacturer: "위더스제약(주)",
                  similarity_score: 1,
                },
              ],
            },
            medicationInfo: "혈액 순환 개선을 위한 약물",
            medicationTimes: ["AFTER_BREAKFAST"],
            scheduledTimes: ["08:30"],
            isCompleted: false,
            completedAt: undefined,
          },
        ],
      },
      {
        id: "2",
        name: "이할머니",
        age: 78,
        diagnosis: "관절염 관리",
        last_visit: "2025-01-01",
        status: "주의",
        note: "관절 통증이 심해져서 약물 조정이 필요합니다.",
        medication_schedule: [
          {
            id: 3,
            seniorId: 2,
            seniorName: "이할머니",
            medicationName: "이부프로펜",
            startDate: "2025-01-01",
            endDate: "2025-01-31",
            description: {
              drug_candidates: [
                {
                  image:
                    "https://nedrug.mfds.go.kr/pbp/cmn/itemImageDownload/1Oi0vWfEzG0",
                  dosage: "",
                  category: "소화성궤양용제",
                  extraInfo: "시메티딘",
                  appearance: "이약은연녹색의원형정제이다.",
                  dosageForm: "원형",
                  description: {
                    상세: {
                      "용법 및 용량":
                        "노인 환자는 신장 기능이 저하될 수 있으므로, 일반 성인 용법인 1회 400mg을 하루 2회 또는 취침 시 800mg으로 투여할 수 있지만, 신장 기능에 따라 용량을 조절해야 합니다. 필요 시 1회 300mg을 하루 4회로 나누어 복용할 수 있으며, 최대 1일 2.4g을 초과하지 않도록 주의해야 합니다.",
                      "효능 및 효과":
                        "타가틴정은 위염, 위 및 십이지장 궤양, 역류성 식도염 등의 증상을 개선하는 데 도움을 줍니다. 특히 노인 환자에게는 위 점막의 병변을 개선하여 소화기 건강을 유지하는 데 중요한 역할을 합니다.",
                      "복약 시 주의 사항":
                        "타가틴정을 복용할 때는 졸음이 올 수 있으므로 운전이나 위험한 기계 조작을 피해야 합니다. 또한, 신장 기능이 저하된 환자는 용량을 조절해야 하며, 유당을 함유하고 있어 유당불내증이 있는 환자는 복용을 피해야 합니다. 이 약물은 다른 약물과 상호작용할 수 있으므로, 특히 쿠마린계 항응고제와 함께 복용할 경우 프로트롬빈 시간을 주의 깊게 관찰해야 합니다.",
                    },
                    키워드: {
                      "용법 및 용량": "1회 400mg, 하루 2회, 취침 시 800mg 가능",
                      "효능 및 효과":
                        "위염 개선, 궤양 치료, 역류성 식도염 완화",
                      "복약 시 주의 사항":
                        "졸음 주의, 신장 기능 저하 시 용량 조절, 유당불내증 주의",
                    },
                  },
                  productName: "타가틴정",
                  thicknessMm: "4.7",
                  formCodeName: "나정",
                  manufacturer: "위더스제약(주)",
                  similarity_score: 1,
                },
              ],
            },
            medicationInfo: "통증 완화를 위한 소염제",
            medicationTimes: ["AFTER_BREAKFAST", "AFTER_LUNCH", "AFTER_DINNER"],
            scheduledTimes: ["08:30", "13:30", "19:30"],
            isCompleted: false,
            completedAt: undefined,
          },
        ],
      },
      {
        id: "3",
        name: "박할아버지",
        age: 72,
        diagnosis: "심장병 관리",
        last_visit: "2024-12-30",
        status: "양호",
        note: "혈압이 안정적으로 유지되고 있습니다.",
        medication_schedule: [
          {
            id: 4,
            seniorId: 3,
            seniorName: "박할아버지",
            medicationName: "아스피린",
            startDate: "2025-01-01",
            endDate: "2025-01-31",
            description: {
              drug_candidates: [
                {
                  image:
                    "https://nedrug.mfds.go.kr/pbp/cmn/itemImageDownload/1Oi0vWfEzG0",
                  dosage: "",
                  category: "소화성궤양용제",
                  extraInfo: "시메티딘",
                  appearance: "이약은연녹색의원형정제이다.",
                  dosageForm: "원형",
                  description: {
                    상세: {
                      "용법 및 용량":
                        "노인 환자는 신장 기능이 저하될 수 있으므로, 일반 성인 용법인 1회 400mg을 하루 2회 또는 취침 시 800mg으로 투여할 수 있지만, 신장 기능에 따라 용량을 조절해야 합니다. 필요 시 1회 300mg을 하루 4회로 나누어 복용할 수 있으며, 최대 1일 2.4g을 초과하지 않도록 주의해야 합니다.",
                      "효능 및 효과":
                        "타가틴정은 위염, 위 및 십이지장 궤양, 역류성 식도염 등의 증상을 개선하는 데 도움을 줍니다. 특히 노인 환자에게는 위 점막의 병변을 개선하여 소화기 건강을 유지하는 데 중요한 역할을 합니다.",
                      "복약 시 주의 사항":
                        "타가틴정을 복용할 때는 졸음이 올 수 있으므로 운전이나 위험한 기계 조작을 피해야 합니다. 또한, 신장 기능이 저하된 환자는 용량을 조절해야 하며, 유당을 함유하고 있어 유당불내증이 있는 환자는 복용을 피해야 합니다. 이 약물은 다른 약물과 상호작용할 수 있으므로, 특히 쿠마린계 항응고제와 함께 복용할 경우 프로트롬빈 시간을 주의 깊게 관찰해야 합니다.",
                    },
                    키워드: {
                      "용법 및 용량": "1회 400mg, 하루 2회, 취침 시 800mg 가능",
                      "효능 및 효과":
                        "위염 개선, 궤양 치료, 역류성 식도염 완화",
                      "복약 시 주의 사항":
                        "졸음 주의, 신장 기능 저하 시 용량 조절, 유당불내증 주의",
                    },
                  },
                  productName: "타가틴정",
                  thicknessMm: "4.7",
                  formCodeName: "나정",
                  manufacturer: "위더스제약(주)",
                  similarity_score: 1,
                },
              ],
            },
            medicationInfo: "혈액 순환 개선을 위한 약물",
            medicationTimes: ["AFTER_BREAKFAST"],
            scheduledTimes: ["08:30"],
            isCompleted: false,
            completedAt: undefined,
          },
          {
            id: 5,
            seniorId: 3,
            seniorName: "박할아버지",
            medicationName: "아테놀롤",
            startDate: "2025-01-01",
            endDate: "2025-01-31",
            description: {
              drug_candidates: [
                {
                  image:
                    "https://nedrug.mfds.go.kr/pbp/cmn/itemImageDownload/1Oi0vWfEzG0",
                  dosage: "",
                  category: "소화성궤양용제",
                  extraInfo: "시메티딘",
                  appearance: "이약은연녹색의원형정제이다.",
                  dosageForm: "원형",
                  description: {
                    상세: {
                      "용법 및 용량":
                        "노인 환자는 신장 기능이 저하될 수 있으므로, 일반 성인 용법인 1회 400mg을 하루 2회 또는 취침 시 800mg으로 투여할 수 있지만, 신장 기능에 따라 용량을 조절해야 합니다. 필요 시 1회 300mg을 하루 4회로 나누어 복용할 수 있으며, 최대 1일 2.4g을 초과하지 않도록 주의해야 합니다.",
                      "효능 및 효과":
                        "타가틴정은 위염, 위 및 십이지장 궤양, 역류성 식도염 등의 증상을 개선하는 데 도움을 줍니다. 특히 노인 환자에게는 위 점막의 병변을 개선하여 소화기 건강을 유지하는 데 중요한 역할을 합니다.",
                      "복약 시 주의 사항":
                        "타가틴정을 복용할 때는 졸음이 올 수 있으므로 운전이나 위험한 기계 조작을 피해야 합니다. 또한, 신장 기능이 저하된 환자는 용량을 조절해야 하며, 유당을 함유하고 있어 유당불내증이 있는 환자는 복용을 피해야 합니다. 이 약물은 다른 약물과 상호작용할 수 있으므로, 특히 쿠마린계 항응고제와 함께 복용할 경우 프로트롬빈 시간을 주의 깊게 관찰해야 합니다.",
                    },
                    키워드: {
                      "용법 및 용량": "1회 400mg, 하루 2회, 취침 시 800mg 가능",
                      "효능 및 효과":
                        "위염 개선, 궤양 치료, 역류성 식도염 완화",
                      "복약 시 주의 사항":
                        "졸음 주의, 신장 기능 저하 시 용량 조절, 유당불내증 주의",
                    },
                  },
                  productName: "타가틴정",
                  thicknessMm: "4.7",
                  formCodeName: "나정",
                  manufacturer: "위더스제약(주)",
                  similarity_score: 1,
                },
              ],
            },
            medicationInfo: "혈압 조절을 위한 베타 차단제",
            medicationTimes: ["AFTER_BREAKFAST"],
            scheduledTimes: ["08:30"],
            isCompleted: false,
            completedAt: undefined,
          },
        ],
      },
      {
        id: "4",
        name: "최환자",
        age: 58,
        diagnosis: "천식 관리",
        last_visit: "2024-12-29",
        status: "주의",
        note: "기침이 심해져서 흡입기 사용법을 재교육했습니다.",
        medication_schedule: [
          {
            id: 6,
            seniorId: 4,
            seniorName: "최환자",
            medicationName: "살부타몰",
            startDate: "2025-01-01",
            endDate: "2025-01-31",
            description: {
              drug_candidates: [
                {
                  image:
                    "https://nedrug.mfds.go.kr/pbp/cmn/itemImageDownload/1Oi0vWfEzG0",
                  dosage: "",
                  category: "소화성궤양용제",
                  extraInfo: "시메티딘",
                  appearance: "이약은연녹색의원형정제이다.",
                  dosageForm: "원형",
                  description: {
                    상세: {
                      "용법 및 용량":
                        "노인 환자는 신장 기능이 저하될 수 있으므로, 일반 성인 용법인 1회 400mg을 하루 2회 또는 취침 시 800mg으로 투여할 수 있지만, 신장 기능에 따라 용량을 조절해야 합니다. 필요 시 1회 300mg을 하루 4회로 나누어 복용할 수 있으며, 최대 1일 2.4g을 초과하지 않도록 주의해야 합니다.",
                      "효능 및 효과":
                        "타가틴정은 위염, 위 및 십이지장 궤양, 역류성 식도염 등의 증상을 개선하는 데 도움을 줍니다. 특히 노인 환자에게는 위 점막의 병변을 개선하여 소화기 건강을 유지하는 데 중요한 역할을 합니다.",
                      "복약 시 주의 사항":
                        "타가틴정을 복용할 때는 졸음이 올 수 있으므로 운전이나 위험한 기계 조작을 피해야 합니다. 또한, 신장 기능이 저하된 환자는 용량을 조절해야 하며, 유당을 함유하고 있어 유당불내증이 있는 환자는 복용을 피해야 합니다. 이 약물은 다른 약물과 상호작용할 수 있으므로, 특히 쿠마린계 항응고제와 함께 복용할 경우 프로트롬빈 시간을 주의 깊게 관찰해야 합니다.",
                    },
                    키워드: {
                      "용법 및 용량": "1회 400mg, 하루 2회, 취침 시 800mg 가능",
                      "효능 및 효과":
                        "위염 개선, 궤양 치료, 역류성 식도염 완화",
                      "복약 시 주의 사항":
                        "졸음 주의, 신장 기능 저하 시 용량 조절, 유당불내증 주의",
                    },
                  },
                  productName: "타가틴정",
                  thicknessMm: "4.7",
                  formCodeName: "나정",
                  manufacturer: "위더스제약(주)",
                  similarity_score: 1,
                },
              ],
            },
            medicationInfo: "기관지 확장을 위한 흡입제",
            medicationTimes: ["BEFORE_BREAKFAST"],
            scheduledTimes: ["07:00"],
          },
          {
            id: 7,
            seniorId: 4,
            seniorName: "최환자",
            medicationName: "부데소니드",
            startDate: "2025-01-01",
            endDate: "2025-01-31",
            description: {
              drug_candidates: [
                {
                  image:
                    "https://nedrug.mfds.go.kr/pbp/cmn/itemImageDownload/1Oi0vWfEzG0",
                  dosage: "",
                  category: "소화성궤양용제",
                  extraInfo: "시메티딘",
                  appearance: "이약은연녹색의원형정제이다.",
                  dosageForm: "원형",
                  description: {
                    상세: {
                      "용법 및 용량":
                        "노인 환자는 신장 기능이 저하될 수 있으므로, 일반 성인 용법인 1회 400mg을 하루 2회 또는 취침 시 800mg으로 투여할 수 있지만, 신장 기능에 따라 용량을 조절해야 합니다. 필요 시 1회 300mg을 하루 4회로 나누어 복용할 수 있으며, 최대 1일 2.4g을 초과하지 않도록 주의해야 합니다.",
                      "효능 및 효과":
                        "타가틴정은 위염, 위 및 십이지장 궤양, 역류성 식도염 등의 증상을 개선하는 데 도움을 줍니다. 특히 노인 환자에게는 위 점막의 병변을 개선하여 소화기 건강을 유지하는 데 중요한 역할을 합니다.",
                      "복약 시 주의 사항":
                        "타가틴정을 복용할 때는 졸음이 올 수 있으므로 운전이나 위험한 기계 조작을 피해야 합니다. 또한, 신장 기능이 저하된 환자는 용량을 조절해야 하며, 유당을 함유하고 있어 유당불내증이 있는 환자는 복용을 피해야 합니다. 이 약물은 다른 약물과 상호작용할 수 있으므로, 특히 쿠마린계 항응고제와 함께 복용할 경우 프로트롬빈 시간을 주의 깊게 관찰해야 합니다.",
                    },
                    키워드: {
                      "용법 및 용량": "1회 400mg, 하루 2회, 취침 시 800mg 가능",
                      "효능 및 효과":
                        "위염 개선, 궤양 치료, 역류성 식도염 완화",
                      "복약 시 주의 사항":
                        "졸음 주의, 신장 기능 저하 시 용량 조절, 유당불내증 주의",
                    },
                  },
                  productName: "타가틴정",
                  thicknessMm: "4.7",
                  formCodeName: "나정",
                  manufacturer: "위더스제약(주)",
                  similarity_score: 1,
                },
              ],
            },
            medicationInfo: "천식 예방을 위한 스테로이드 흡입제",
            medicationTimes: ["AFTER_BREAKFAST", "AFTER_DINNER"],
            scheduledTimes: ["08:30", "19:30"],
            isCompleted: false,
            completedAt: undefined,
          },
        ],
      },
      {
        id: "5",
        name: "정환자",
        age: 45,
        diagnosis: "비만 관리",
        last_visit: "2024-12-28",
        status: "양호",
        note: "체중 감량이 순조롭게 진행되고 있습니다.",
        medication_schedule: [
          {
            id: 8,
            seniorId: 5,
            seniorName: "정환자",
            medicationName: "비타민D",
            startDate: "2025-01-01",
            endDate: "2025-01-31",
            description: {
              drug_candidates: [
                {
                  image:
                    "https://nedrug.mfds.go.kr/pbp/cmn/itemImageDownload/1Oi0vWfEzG0",
                  dosage: "",
                  category: "소화성궤양용제",
                  extraInfo: "시메티딘",
                  appearance: "이약은연녹색의원형정제이다.",
                  dosageForm: "원형",
                  description: {
                    상세: {
                      "용법 및 용량":
                        "노인 환자는 신장 기능이 저하될 수 있으므로, 일반 성인 용법인 1회 400mg을 하루 2회 또는 취침 시 800mg으로 투여할 수 있지만, 신장 기능에 따라 용량을 조절해야 합니다. 필요 시 1회 300mg을 하루 4회로 나누어 복용할 수 있으며, 최대 1일 2.4g을 초과하지 않도록 주의해야 합니다.",
                      "효능 및 효과":
                        "타가틴정은 위염, 위 및 십이지장 궤양, 역류성 식도염 등의 증상을 개선하는 데 도움을 줍니다. 특히 노인 환자에게는 위 점막의 병변을 개선하여 소화기 건강을 유지하는 데 중요한 역할을 합니다.",
                      "복약 시 주의 사항":
                        "타가틴정을 복용할 때는 졸음이 올 수 있으므로 운전이나 위험한 기계 조작을 피해야 합니다. 또한, 신장 기능이 저하된 환자는 용량을 조절해야 하며, 유당을 함유하고 있어 유당불내증이 있는 환자는 복용을 피해야 합니다. 이 약물은 다른 약물과 상호작용할 수 있으므로, 특히 쿠마린계 항응고제와 함께 복용할 경우 프로트롬빈 시간을 주의 깊게 관찰해야 합니다.",
                    },
                    키워드: {
                      "용법 및 용량": "1회 400mg, 하루 2회, 취침 시 800mg 가능",
                      "효능 및 효과":
                        "위염 개선, 궤양 치료, 역류성 식도염 완화",
                      "복약 시 주의 사항":
                        "졸음 주의, 신장 기능 저하 시 용량 조절, 유당불내증 주의",
                    },
                  },
                  productName: "타가틴정",
                  thicknessMm: "4.7",
                  formCodeName: "나정",
                  manufacturer: "위더스제약(주)",
                  similarity_score: 1,
                },
              ],
            },
            medicationInfo: "면역력 증진을 위한 비타민",
            medicationTimes: ["AFTER_BREAKFAST"],
            scheduledTimes: ["08:30"],
            isCompleted: false,
            completedAt: undefined,
          },
        ],
      },
    ];

    return mockPatientData.map((dto) => this.mapDtoToEntity(dto));
  }

  /**
   * Mock 보호자용 환자 데이터 반환
   */
  private getMockGuardianPatientData(): PatientData[] {
    const mockGuardianPatientData: PatientDataDto[] = [
      {
        id: "1",
        name: "김환자",
        age: 65,
        diagnosis: "당뇨 관리",
        last_visit: "2025-01-02",
        status: "위험",
        note: "혈당 수치가 불안정하여 주의가 필요합니다.",
        medication_schedule: [
          {
            id: 1,
            seniorId: 1,
            seniorName: "김환자",
            medicationName: "메트포르민",
            startDate: "2025-01-01",
            endDate: "2025-01-31",
            description: {
              drug_candidates: [
                {
                  image:
                    "https://nedrug.mfds.go.kr/pbp/cmn/itemImageDownload/1Oi0vWfEzG0",
                  dosage: "",
                  category: "소화성궤양용제",
                  extraInfo: "시메티딘",
                  appearance: "이약은연녹색의원형정제이다.",
                  dosageForm: "원형",
                  description: {
                    상세: {
                      "용법 및 용량":
                        "노인 환자는 신장 기능이 저하될 수 있으므로, 일반 성인 용법인 1회 400mg을 하루 2회 또는 취침 시 800mg으로 투여할 수 있지만, 신장 기능에 따라 용량을 조절해야 합니다. 필요 시 1회 300mg을 하루 4회로 나누어 복용할 수 있으며, 최대 1일 2.4g을 초과하지 않도록 주의해야 합니다.",
                      "효능 및 효과":
                        "타가틴정은 위염, 위 및 십이지장 궤양, 역류성 식도염 등의 증상을 개선하는 데 도움을 줍니다. 특히 노인 환자에게는 위 점막의 병변을 개선하여 소화기 건강을 유지하는 데 중요한 역할을 합니다.",
                      "복약 시 주의 사항":
                        "타가틴정을 복용할 때는 졸음이 올 수 있으므로 운전이나 위험한 기계 조작을 피해야 합니다. 또한, 신장 기능이 저하된 환자는 용량을 조절해야 하며, 유당을 함유하고 있어 유당불내증이 있는 환자는 복용을 피해야 합니다. 이 약물은 다른 약물과 상호작용할 수 있으므로, 특히 쿠마린계 항응고제와 함께 복용할 경우 프로트롬빈 시간을 주의 깊게 관찰해야 합니다.",
                    },
                    키워드: {
                      "용법 및 용량": "1회 400mg, 하루 2회, 취침 시 800mg 가능",
                      "효능 및 효과":
                        "위염 개선, 궤양 치료, 역류성 식도염 완화",
                      "복약 시 주의 사항":
                        "졸음 주의, 신장 기능 저하 시 용량 조절, 유당불내증 주의",
                    },
                  },
                  productName: "타가틴정",
                  thicknessMm: "4.7",
                  formCodeName: "나정",
                  manufacturer: "위더스제약(주)",
                  similarity_score: 1,
                },
              ],
            },
            medicationInfo: "혈당 조절을 위한 약물",
            medicationTimes: ["AFTER_BREAKFAST", "AFTER_DINNER"],
            scheduledTimes: ["08:30", "19:30"],
            isCompleted: false,
            completedAt: undefined,
          },
        ],
      },
      {
        id: "2",
        name: "이할머니",
        age: 78,
        diagnosis: "관절염 관리",
        last_visit: "2025-01-01",
        status: "주의",
        note: "관절 통증이 심해져서 약물 조정이 필요합니다.",
        medication_schedule: [
          {
            id: 2,
            seniorId: 2,
            seniorName: "이할머니",
            medicationName: "이부프로펜",
            startDate: "2025-01-01",
            endDate: "2025-01-31",
            description: {
              drug_candidates: [
                {
                  image:
                    "https://nedrug.mfds.go.kr/pbp/cmn/itemImageDownload/1Oi0vWfEzG0",
                  dosage: "",
                  category: "소화성궤양용제",
                  extraInfo: "시메티딘",
                  appearance: "이약은연녹색의원형정제이다.",
                  dosageForm: "원형",
                  description: {
                    상세: {
                      "용법 및 용량":
                        "노인 환자는 신장 기능이 저하될 수 있으므로, 일반 성인 용법인 1회 400mg을 하루 2회 또는 취침 시 800mg으로 투여할 수 있지만, 신장 기능에 따라 용량을 조절해야 합니다. 필요 시 1회 300mg을 하루 4회로 나누어 복용할 수 있으며, 최대 1일 2.4g을 초과하지 않도록 주의해야 합니다.",
                      "효능 및 효과":
                        "타가틴정은 위염, 위 및 십이지장 궤양, 역류성 식도염 등의 증상을 개선하는 데 도움을 줍니다. 특히 노인 환자에게는 위 점막의 병변을 개선하여 소화기 건강을 유지하는 데 중요한 역할을 합니다.",
                      "복약 시 주의 사항":
                        "타가틴정을 복용할 때는 졸음이 올 수 있으므로 운전이나 위험한 기계 조작을 피해야 합니다. 또한, 신장 기능이 저하된 환자는 용량을 조절해야 하며, 유당을 함유하고 있어 유당불내증이 있는 환자는 복용을 피해야 합니다. 이 약물은 다른 약물과 상호작용할 수 있으므로, 특히 쿠마린계 항응고제와 함께 복용할 경우 프로트롬빈 시간을 주의 깊게 관찰해야 합니다.",
                    },
                    키워드: {
                      "용법 및 용량": "1회 400mg, 하루 2회, 취침 시 800mg 가능",
                      "효능 및 효과":
                        "위염 개선, 궤양 치료, 역류성 식도염 완화",
                      "복약 시 주의 사항":
                        "졸음 주의, 신장 기능 저하 시 용량 조절, 유당불내증 주의",
                    },
                  },
                  productName: "타가틴정",
                  thicknessMm: "4.7",
                  formCodeName: "나정",
                  manufacturer: "위더스제약(주)",
                  similarity_score: 1,
                },
              ],
            },
            medicationInfo: "통증 완화를 위한 소염제",
            medicationTimes: ["AFTER_BREAKFAST", "AFTER_LUNCH", "AFTER_DINNER"],
            scheduledTimes: ["08:30", "13:30", "19:30"],
            isCompleted: false,
            completedAt: undefined,
          },
        ],
      },
      {
        id: "3",
        name: "박할아버지",
        age: 72,
        diagnosis: "심장병 관리",
        last_visit: "2024-12-30",
        status: "양호",
        note: "혈압이 안정적으로 유지되고 있습니다.",
        medication_schedule: [
          {
            id: 3,
            seniorId: 3,
            seniorName: "박할아버지",
            medicationName: "아스피린",
            startDate: "2025-01-01",
            endDate: "2025-01-31",
            description: {
              drug_candidates: [
                {
                  image:
                    "https://nedrug.mfds.go.kr/pbp/cmn/itemImageDownload/1Oi0vWfEzG0",
                  dosage: "",
                  category: "소화성궤양용제",
                  extraInfo: "시메티딘",
                  appearance: "이약은연녹색의원형정제이다.",
                  dosageForm: "원형",
                  description: {
                    상세: {
                      "용법 및 용량":
                        "노인 환자는 신장 기능이 저하될 수 있으므로, 일반 성인 용법인 1회 400mg을 하루 2회 또는 취침 시 800mg으로 투여할 수 있지만, 신장 기능에 따라 용량을 조절해야 합니다. 필요 시 1회 300mg을 하루 4회로 나누어 복용할 수 있으며, 최대 1일 2.4g을 초과하지 않도록 주의해야 합니다.",
                      "효능 및 효과":
                        "타가틴정은 위염, 위 및 십이지장 궤양, 역류성 식도염 등의 증상을 개선하는 데 도움을 줍니다. 특히 노인 환자에게는 위 점막의 병변을 개선하여 소화기 건강을 유지하는 데 중요한 역할을 합니다.",
                      "복약 시 주의 사항":
                        "타가틴정을 복용할 때는 졸음이 올 수 있으므로 운전이나 위험한 기계 조작을 피해야 합니다. 또한, 신장 기능이 저하된 환자는 용량을 조절해야 하며, 유당을 함유하고 있어 유당불내증이 있는 환자는 복용을 피해야 합니다. 이 약물은 다른 약물과 상호작용할 수 있으므로, 특히 쿠마린계 항응고제와 함께 복용할 경우 프로트롬빈 시간을 주의 깊게 관찰해야 합니다.",
                    },
                    키워드: {
                      "용법 및 용량": "1회 400mg, 하루 2회, 취침 시 800mg 가능",
                      "효능 및 효과":
                        "위염 개선, 궤양 치료, 역류성 식도염 완화",
                      "복약 시 주의 사항":
                        "졸음 주의, 신장 기능 저하 시 용량 조절, 유당불내증 주의",
                    },
                  },
                  productName: "타가틴정",
                  thicknessMm: "4.7",
                  formCodeName: "나정",
                  manufacturer: "위더스제약(주)",
                  similarity_score: 1,
                },
              ],
            },
            medicationInfo: "혈액 순환 개선을 위한 약물",
            medicationTimes: ["AFTER_BREAKFAST"],
            scheduledTimes: ["08:30"],
            isCompleted: false,
            completedAt: undefined,
          },
        ],
      },
      {
        id: "4",
        name: "최환자",
        age: 58,
        diagnosis: "천식 관리",
        last_visit: "2024-12-29",
        status: "주의",
        note: "기침이 심해져서 흡입기 사용법을 재교육했습니다.",
        medication_schedule: [
          {
            id: 4,
            seniorId: 4,
            seniorName: "최환자",
            medicationName: "살부타몰",
            startDate: "2025-01-01",
            endDate: "2025-01-31",
            description: {
              drug_candidates: [
                {
                  image:
                    "https://nedrug.mfds.go.kr/pbp/cmn/itemImageDownload/1Oi0vWfEzG0",
                  dosage: "",
                  category: "소화성궤양용제",
                  extraInfo: "시메티딘",
                  appearance: "이약은연녹색의원형정제이다.",
                  dosageForm: "원형",
                  description: {
                    상세: {
                      "용법 및 용량":
                        "노인 환자는 신장 기능이 저하될 수 있으므로, 일반 성인 용법인 1회 400mg을 하루 2회 또는 취침 시 800mg으로 투여할 수 있지만, 신장 기능에 따라 용량을 조절해야 합니다. 필요 시 1회 300mg을 하루 4회로 나누어 복용할 수 있으며, 최대 1일 2.4g을 초과하지 않도록 주의해야 합니다.",
                      "효능 및 효과":
                        "타가틴정은 위염, 위 및 십이지장 궤양, 역류성 식도염 등의 증상을 개선하는 데 도움을 줍니다. 특히 노인 환자에게는 위 점막의 병변을 개선하여 소화기 건강을 유지하는 데 중요한 역할을 합니다.",
                      "복약 시 주의 사항":
                        "타가틴정을 복용할 때는 졸음이 올 수 있으므로 운전이나 위험한 기계 조작을 피해야 합니다. 또한, 신장 기능이 저하된 환자는 용량을 조절해야 하며, 유당을 함유하고 있어 유당불내증이 있는 환자는 복용을 피해야 합니다. 이 약물은 다른 약물과 상호작용할 수 있으므로, 특히 쿠마린계 항응고제와 함께 복용할 경우 프로트롬빈 시간을 주의 깊게 관찰해야 합니다.",
                    },
                    키워드: {
                      "용법 및 용량": "1회 400mg, 하루 2회, 취침 시 800mg 가능",
                      "효능 및 효과":
                        "위염 개선, 궤양 치료, 역류성 식도염 완화",
                      "복약 시 주의 사항":
                        "졸음 주의, 신장 기능 저하 시 용량 조절, 유당불내증 주의",
                    },
                  },
                  productName: "타가틴정",
                  thicknessMm: "4.7",
                  formCodeName: "나정",
                  manufacturer: "위더스제약(주)",
                  similarity_score: 1,
                },
              ],
            },
            medicationInfo: "기관지 확장을 위한 흡입제",
            medicationTimes: ["BEFORE_BREAKFAST"],
            scheduledTimes: ["07:00"],
          },
        ],
      },
      {
        id: "5",
        name: "정환자",
        age: 45,
        diagnosis: "비만 관리",
        last_visit: "2024-12-28",
        status: "양호",
        note: "체중 감량이 순조롭게 진행되고 있습니다.",
        medication_schedule: [
          {
            id: 5,
            seniorId: 5,
            seniorName: "정환자",
            medicationName: "비타민D",
            startDate: "2025-01-01",
            endDate: "2025-01-31",
            description: {
              drug_candidates: [
                {
                  image:
                    "https://nedrug.mfds.go.kr/pbp/cmn/itemImageDownload/1Oi0vWfEzG0",
                  dosage: "",
                  category: "소화성궤양용제",
                  extraInfo: "시메티딘",
                  appearance: "이약은연녹색의원형정제이다.",
                  dosageForm: "원형",
                  description: {
                    상세: {
                      "용법 및 용량":
                        "노인 환자는 신장 기능이 저하될 수 있으므로, 일반 성인 용법인 1회 400mg을 하루 2회 또는 취침 시 800mg으로 투여할 수 있지만, 신장 기능에 따라 용량을 조절해야 합니다. 필요 시 1회 300mg을 하루 4회로 나누어 복용할 수 있으며, 최대 1일 2.4g을 초과하지 않도록 주의해야 합니다.",
                      "효능 및 효과":
                        "타가틴정은 위염, 위 및 십이지장 궤양, 역류성 식도염 등의 증상을 개선하는 데 도움을 줍니다. 특히 노인 환자에게는 위 점막의 병변을 개선하여 소화기 건강을 유지하는 데 중요한 역할을 합니다.",
                      "복약 시 주의 사항":
                        "타가틴정을 복용할 때는 졸음이 올 수 있으므로 운전이나 위험한 기계 조작을 피해야 합니다. 또한, 신장 기능이 저하된 환자는 용량을 조절해야 하며, 유당을 함유하고 있어 유당불내증이 있는 환자는 복용을 피해야 합니다. 이 약물은 다른 약물과 상호작용할 수 있으므로, 특히 쿠마린계 항응고제와 함께 복용할 경우 프로트롬빈 시간을 주의 깊게 관찰해야 합니다.",
                    },
                    키워드: {
                      "용법 및 용량": "1회 400mg, 하루 2회, 취침 시 800mg 가능",
                      "효능 및 효과":
                        "위염 개선, 궤양 치료, 역류성 식도염 완화",
                      "복약 시 주의 사항":
                        "졸음 주의, 신장 기능 저하 시 용량 조절, 유당불내증 주의",
                    },
                  },
                  productName: "타가틴정",
                  thicknessMm: "4.7",
                  formCodeName: "나정",
                  manufacturer: "위더스제약(주)",
                  similarity_score: 1,
                },
              ],
            },
            medicationInfo: "면역력 증진을 위한 비타민",
            medicationTimes: ["AFTER_BREAKFAST"],
            scheduledTimes: ["08:30"],
            isCompleted: false,
            completedAt: undefined,
          },
        ],
      },
    ];

    return mockGuardianPatientData.map((dto) => this.mapDtoToEntity(dto));
  }

  /**
   * DTO를 Entity로 변환
   */
  private mapDtoToEntity(dto: PatientDataDto): PatientData {
    return {
      id: dto.id,
      name: dto.name,
      age: dto.age,
      diagnosis: dto.diagnosis,
      lastVisit: dto.last_visit,
      status: dto.status,
      note: dto.note,
      medicationSchedule:
        dto.medication_schedule?.map((med) => ({
          id: med.id,
          seniorId: med.seniorId,
          seniorName: med.seniorName,
          medicationName: med.medicationName,
          startDate: med.startDate,
          endDate: med.endDate,
          description: med.description,
          medicationInfo: med.medicationInfo,
          medicationTimes: med.medicationTimes || [],
          scheduledTimes: med.scheduledTimes || [],
          isCompleted: med.isCompleted,
          completedAt: med.completedAt,
        })) || [],
    };
  }

  /**
   * 보호자용 환자 데이터 조회
   */
  async getPatientsForGuardian(guardianId?: string): Promise<PatientData[]> {
    try {
      const response = await patientApi.getPatientsForGuardian(
        guardianId || "mock-guardian-id"
      );
      return response.map((dto: PatientDataDto) => this.mapDtoToEntity(dto));
    } catch (error) {
      console.warn("Patients for guardian API not available, using mock data");
      return this.getMockGuardianPatientData();
    }
  }

  /**
   * 환자 목록 조회
   */
  async getPatients(filters?: {
    nurseId?: string;
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<{
    patients: Patient[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    try {
      const params: any = {};

      // 페이징 파라미터는 명시적으로 전달된 경우에만 포함
      if (filters?.page !== undefined) {
        params.page = filters.page;
      }
      if (filters?.limit !== undefined) {
        params.limit = filters.limit;
      }

      // 필터 파라미터들
      if (filters?.nurseId) {
        params.nurse_id = filters.nurseId;
      }
      if (filters?.search) {
        params.search = filters.search;
      }

      const response = await patientApi.getPatients(params);

      return {
        patients: response.data.map((dto) => PatientMapper.toEntity(dto)),
        total: response.total,
        page: response.page,
        totalPages: response.total_pages,
      };
    } catch (error) {
      // API가 없는 경우 목업 데이터 반환
      console.warn("Patients API not available, using mock data");

      // 전체 환자 페이지 데이터
      const mockPatients: any[] = [
        {
          id: "1",
          name: "김환자웅",
          age: 65,
          gender: "male",
          phone_number: "010-1234-5678",
          address: "서울시 강남구",
          nurse_id: "nurse-user-1",
          created_at: new Date("2024-01-15").toISOString(),
          updated_at: new Date("2024-01-20").toISOString(),
          emergency_contact: "010-1234-9999",
          medical_history: ["고혈압", "당뇨"],
          allergies: ["페니실린"],
        },
        {
          id: "2",
          name: "이할머니",
          age: 78,
          gender: "female",
          phone_number: "010-9876-5432",
          address: "서울시 서초구",
          nurse_id: "nurse-user-1",
          created_at: new Date("2024-01-10").toISOString(),
          updated_at: new Date("2024-01-18").toISOString(),
          emergency_contact: "010-9876-1111",
          medical_history: ["관절염"],
          allergies: [],
        },
        {
          id: "3",
          name: "박할아버지",
          age: 72,
          gender: "male",
          phone_number: "010-5555-1234",
          address: "서울시 송파구",
          nurse_id: "nurse-user-1",
          created_at: new Date("2024-01-08").toISOString(),
          updated_at: new Date("2024-01-19").toISOString(),
          emergency_contact: "010-5555-9999",
          medical_history: ["심장병"],
          allergies: ["아스피린"],
        },
        {
          id: "4",
          name: "최환자",
          age: 58,
          gender: "female",
          phone_number: "010-7777-8888",
          address: "서울시 마포구",
          nurse_id: "nurse-user-1",
          created_at: new Date("2024-01-12").toISOString(),
          updated_at: new Date("2024-01-21").toISOString(),
          emergency_contact: "010-7777-1111",
          medical_history: ["천식"],
          allergies: ["황사"],
        },
        {
          id: "5",
          name: "정환자",
          age: 45,
          gender: "male",
          phone_number: "010-9999-0000",
          address: "서울시 영등포구",
          nurse_id: "nurse-user-1",
          created_at: new Date("2024-01-05").toISOString(),
          updated_at: new Date("2024-01-17").toISOString(),
          emergency_contact: "010-9999-2222",
          medical_history: ["비만"],
          allergies: [],
        },
        {
          id: "6",
          name: "한환자",
          age: 68,
          gender: "male",
          phone_number: "010-1111-2222",
          address: "서울시 강북구",
          nurse_id: "nurse-user-1",
          created_at: new Date("2024-01-03").toISOString(),
          updated_at: new Date("2024-01-16").toISOString(),
          emergency_contact: "010-1111-3333",
          medical_history: ["고혈압"],
          allergies: ["항생제"],
        },
        {
          id: "7",
          name: "조할머니",
          age: 82,
          gender: "female",
          phone_number: "010-2222-3333",
          address: "서울시 노원구",
          nurse_id: "nurse-user-1",
          created_at: new Date("2024-01-02").toISOString(),
          updated_at: new Date("2024-01-15").toISOString(),
          emergency_contact: "010-2222-4444",
          medical_history: ["치매"],
          allergies: [],
        },
        {
          id: "8",
          name: "윤환자",
          age: 55,
          gender: "female",
          phone_number: "010-3333-4444",
          address: "서울시 도봉구",
          nurse_id: "nurse-user-1",
          created_at: new Date("2024-01-01").toISOString(),
          updated_at: new Date("2024-01-14").toISOString(),
          emergency_contact: "010-3333-5555",
          medical_history: ["갑상선질환"],
          allergies: ["요오드"],
        },
        {
          id: "9",
          name: "임할아버지",
          age: 75,
          gender: "male",
          phone_number: "010-4444-5555",
          address: "서울시 성북구",
          nurse_id: "nurse-user-1",
          created_at: new Date("2023-12-30").toISOString(),
          updated_at: new Date("2024-01-13").toISOString(),
          emergency_contact: "010-4444-6666",
          medical_history: ["폐질환"],
          allergies: ["먼지"],
        },
        {
          id: "10",
          name: "강환자",
          age: 62,
          gender: "male",
          phone_number: "010-5555-6666",
          address: "서울시 중랑구",
          nurse_id: "nurse-user-1",
          created_at: new Date("2023-12-29").toISOString(),
          updated_at: new Date("2024-01-12").toISOString(),
          emergency_contact: "010-5555-7777",
          medical_history: ["당뇨"],
          allergies: ["설탕"],
        },
        {
          id: "11",
          name: "신할머니",
          age: 71,
          gender: "female",
          phone_number: "010-6666-7777",
          address: "서울시 광진구",
          nurse_id: "nurse-user-1",
          created_at: new Date("2023-12-28").toISOString(),
          updated_at: new Date("2024-01-11").toISOString(),
          emergency_contact: "010-6666-8888",
          medical_history: ["관절염"],
          allergies: [],
        },
        {
          id: "12",
          name: "오환자",
          age: 49,
          gender: "male",
          phone_number: "010-7777-9999",
          address: "서울시 동대문구",
          nurse_id: "nurse-user-1",
          created_at: new Date("2023-12-27").toISOString(),
          updated_at: new Date("2024-01-10").toISOString(),
          emergency_contact: "010-7777-0000",
          medical_history: ["고지혈증"],
          allergies: [],
        },
        {
          id: "13",
          name: "전할아버지",
          age: 79,
          gender: "male",
          phone_number: "010-8888-0000",
          address: "서울시 중구",
          nurse_id: "nurse-user-1",
          created_at: new Date("2023-12-26").toISOString(),
          updated_at: new Date("2024-01-09").toISOString(),
          emergency_contact: "010-8888-1111",
          medical_history: ["심장병"],
          allergies: ["아스피린"],
        },
        {
          id: "14",
          name: "고환자",
          age: 53,
          gender: "female",
          phone_number: "010-9999-1111",
          address: "서울시 용산구",
          nurse_id: "nurse-user-1",
          created_at: new Date("2023-12-25").toISOString(),
          updated_at: new Date("2024-01-08").toISOString(),
          emergency_contact: "010-9999-2222",
          medical_history: ["천식"],
          allergies: ["꽃가루"],
        },
        {
          id: "15",
          name: "문할머니",
          age: 76,
          gender: "female",
          phone_number: "010-0000-2222",
          address: "서울시 서대문구",
          nurse_id: "nurse-user-1",
          created_at: new Date("2023-12-24").toISOString(),
          updated_at: new Date("2024-01-07").toISOString(),
          emergency_contact: "010-0000-3333",
          medical_history: ["고혈압"],
          allergies: [],
        },
        {
          id: "16",
          name: "양환자",
          age: 67,
          gender: "male",
          phone_number: "010-1111-3333",
          address: "서울시 마포구",
          nurse_id: "nurse-user-1",
          created_at: new Date("2023-12-23").toISOString(),
          updated_at: new Date("2024-01-06").toISOString(),
          emergency_contact: "010-1111-4444",
          medical_history: ["당뇨"],
          allergies: ["인슐린"],
        },
        {
          id: "17",
          name: "백할아버지",
          age: 81,
          gender: "male",
          phone_number: "010-2222-4444",
          address: "서울시 영등포구",
          nurse_id: "nurse-user-1",
          created_at: new Date("2023-12-22").toISOString(),
          updated_at: new Date("2024-01-05").toISOString(),
          emergency_contact: "010-2222-5555",
          medical_history: ["치매"],
          allergies: [],
        },
        {
          id: "18",
          name: "남환자",
          age: 59,
          gender: "female",
          phone_number: "010-3333-5555",
          address: "서울시 강남구",
          nurse_id: "nurse-user-1",
          created_at: new Date("2023-12-21").toISOString(),
          updated_at: new Date("2024-01-04").toISOString(),
          emergency_contact: "010-3333-6666",
          medical_history: ["갑상선질환"],
          allergies: ["요오드"],
        },
        {
          id: "19",
          name: "구환자",
          age: 73,
          gender: "male",
          phone_number: "010-4444-6666",
          address: "서울시 서초구",
          nurse_id: "nurse-user-1",
          created_at: new Date("2023-12-20").toISOString(),
          updated_at: new Date("2024-01-03").toISOString(),
          emergency_contact: "010-4444-7777",
          medical_history: ["폐질환"],
          allergies: ["담배연기"],
        },
        {
          id: "20",
          name: "장할머니",
          age: 85,
          gender: "female",
          phone_number: "010-5555-7777",
          address: "서울시 송파구",
          nurse_id: "nurse-user-1",
          created_at: new Date("2023-12-19").toISOString(),
          updated_at: new Date("2024-01-02").toISOString(),
          emergency_contact: "010-5555-8888",
          medical_history: ["관절염"],
          allergies: [],
        },
      ];

      let filteredPatients = mockPatients;

      // 간호사 필터 적용
      if (filters?.nurseId) {
        filteredPatients = filteredPatients.filter(
          (p) => p.nurse_id === filters.nurseId
        );
      }

      // 검색 필터 적용
      if (filters?.search) {
        const searchTerm = filters.search.toLowerCase();
        filteredPatients = filteredPatients.filter(
          (p) =>
            p.name.toLowerCase().includes(searchTerm) ||
            p.phone_number.includes(searchTerm) ||
            p.address.toLowerCase().includes(searchTerm)
        );
      }

      // 페이징 로직 - 명시적으로 전달된 경우에만 적용
      if (filters?.page !== undefined && filters?.limit !== undefined) {
        const page = filters.page;
        const limit = filters.limit;
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;

        return {
          patients: filteredPatients
            .slice(startIndex, endIndex)
            .map((dto) => PatientMapper.toEntity(dto)),
          total: filteredPatients.length,
          page: page,
          totalPages: Math.ceil(filteredPatients.length / limit),
        };
      } else {
        // 페이징 없이 전체 데이터 반환
        return {
          patients: filteredPatients.map((dto) => PatientMapper.toEntity(dto)),
          total: filteredPatients.length,
          page: 1,
          totalPages: 1,
        };
      }
    }
  }

  /**
   * 특정 환자 조회
   */
  async getPatient(patientId: string): Promise<Patient> {
    try {
      const response = await patientApi.getPatient(patientId);
      return PatientMapper.toEntity(response);
    } catch (error) {
      // API가 없는 경우 목업 데이터 반환
      console.warn("Patient API not available, using mock data");

      // patientId에 따라 다른 mock 데이터 반환
      const mockPatients: any[] = [
        {
          id: "1",
          name: "김환자",
          age: 65,
          gender: "male",
          phone_number: "010-1234-5678",
          address: "서울시 강남구 테헤란로 123",
          nurse_id: "nurse-user-1",
          created_at: new Date("2024-01-15").toISOString(),
          updated_at: new Date("2024-01-20").toISOString(),
          emergency_contact: "010-1234-9999",
          medical_history: ["당뇨", "고혈압"],
          allergies: ["페니실린"],
        },
        {
          id: "2",
          name: "이할머니",
          age: 78,
          gender: "female",
          phone_number: "010-9876-5432",
          address: "서울시 서초구 서초대로 456",
          nurse_id: "nurse-user-1",
          created_at: new Date("2024-01-10").toISOString(),
          updated_at: new Date("2024-01-18").toISOString(),
          emergency_contact: "010-9876-1111",
          medical_history: ["관절염"],
          allergies: [],
        },
        {
          id: "3",
          name: "박할아버지",
          age: 72,
          gender: "male",
          phone_number: "010-5555-1234",
          address: "서울시 송파구 올림픽로 789",
          nurse_id: "nurse-user-1",
          created_at: new Date("2024-01-08").toISOString(),
          updated_at: new Date("2024-01-19").toISOString(),
          emergency_contact: "010-5555-9999",
          medical_history: ["심장병"],
          allergies: ["아스피린"],
        },
        {
          id: "4",
          name: "최환자",
          age: 58,
          gender: "female",
          phone_number: "010-7777-8888",
          address: "서울시 마포구 와우산로 321",
          nurse_id: "nurse-user-1",
          created_at: new Date("2024-01-12").toISOString(),
          updated_at: new Date("2024-01-21").toISOString(),
          emergency_contact: "010-7777-1111",
          medical_history: ["천식"],
          allergies: ["황사"],
        },
        {
          id: "5",
          name: "정환자",
          age: 45,
          gender: "male",
          phone_number: "010-9999-0000",
          address: "서울시 영등포구 여의대로 654",
          nurse_id: "nurse-user-1",
          created_at: new Date("2024-01-05").toISOString(),
          updated_at: new Date("2024-01-17").toISOString(),
          emergency_contact: "010-9999-2222",
          medical_history: ["비만"],
          allergies: [],
        },
      ];

      // patientId에 해당하는 환자 찾기
      const mockPatient =
        mockPatients.find((p) => p.id === patientId) || mockPatients[0];

      return PatientMapper.toEntity(mockPatient);
    }
  }

  /**
   * 환자 생성
   */
  async createPatient(patientData: CreatePatientRequestDto): Promise<Patient> {
    try {
      const response = await patientApi.createPatient(patientData);
      return PatientMapper.toEntity(response);
    } catch (error) {
      throw new Error("Failed to create patient");
    }
  }

  /**
   * 환자 정보 업데이트
   */
  async updatePatient(
    patientId: string,
    patientData: UpdatePatientRequestDto
  ): Promise<Patient> {
    try {
      const response = await patientApi.updatePatient(patientId, patientData);
      return PatientMapper.toEntity(response);
    } catch (error) {
      throw new Error("Failed to update patient");
    }
  }

  /**
   * 환자 삭제
   */
  async deletePatient(patientId: string): Promise<void> {
    try {
      await patientApi.deletePatient(patientId);
    } catch (error) {
      throw new Error("Failed to delete patient");
    }
  }

  /**
   * 활력 징후 조회
   */
  async getPatientVitalSign(patientId: number, date: Date): Promise<VitalSign> {
    try {
      const response = await patientApi.getVitalSign(patientId, {
        date: formatDate(date),
      });
      return {
        ...response,
        updateAt: parseDateTime(response.updateAt),
        createdAt: parseDateTime(response.createdAt),
        updatedAt: parseDateTime(response.updatedAt),
      };
    } catch (error) {
      throw new Error("Failed to get patient vital signs");
    }
  }

  /**
   * 활력 징후 수정 (지정 날짜)
   */
  async updateVitalSign(
    patientId: number,
    date: Date,
    data: {
      systolic?: number;
      diastolic?: number;
      bloodGlucose?: number;
      temperature?: number;
    }
  ): Promise<VitalSign> {
    try {
      const response = await patientApi.updateVitalSign(
        patientId,
        { date: formatDate(date) },
        data
      );
      return {
        ...response,
        updateAt: parseDateTime(response.updateAt),
        createdAt: parseDateTime(response.createdAt),
        updatedAt: parseDateTime(response.updatedAt),
      };
    } catch (error) {
      throw new Error("Failed to update patient vital sign");
    }
  }
  /**
   * 특정 날짜 활력 징후 조회
   */
  async getPatientVitalSignsByRange(
    patientId: number,
    params: {
      startDate: Date;
      endDate: Date;
    }
  ): Promise<VitalSign[]> {
    try {
      const response = await patientApi.getVitalSignsByRange(patientId, {
        startDate: formatDate(params.startDate),
        endDate: formatDate(params.endDate),
      });
      return response.map((dto) => ({
        ...dto,
        updateAt: parseDateTime(dto.updateAt),
        createdAt: parseDateTime(dto.createdAt),
        updatedAt: parseDateTime(dto.updatedAt),
      }));
    } catch (error) {
      throw new Error("Failed to get patient vital signs");
    }
  }

  /**
   * 환자 관찰 일지 조회
   */
  async getPatientObservationRecord(
    significantId: number
  ): Promise<ObservationRecord> {
    try {
      const response = await patientApi.getPatientObservationRecord(
        significantId
      );
      return PatientMapper.observationRecordDtoToEntity(response);
    } catch (error) {
      throw new Error("Failed to get patient observation record");
    }
  }

  /**
   * 환자 관찰 일지 목록 조회
   */
  async getPatientObservationRecords(
    seniorId: number,
    filters: {
      page: number;
      size: number;
      startDate: Date;
      endDate: Date;
    }
  ): Promise<OffsetPaginated<ObservationRecord[]>> {
    try {
      const response = await patientApi.getPatientObservationRecords(
        seniorId,
        {
          startDate: formatDate(filters.startDate),
          endDate: formatDate(filters.endDate),
        },
        {
          page: filters.page ?? 1,
          size: filters.size ?? 10,
        }
      );
      return {
        pageInfo: response.pageInfo,
        data:
          response.result?.map((dto) =>
            PatientMapper.observationRecordDtoToEntity(dto)
          ) ?? [],
      };
    } catch (error) {
      throw new Error("Failed to get patient observation records");
    }
  }

  /**
   * 환자 관찰 일지 추가
   */
  async addPatientObservationRecord(
    patientId: number,
    data: ObservationRecord
  ): Promise<ObservationRecord> {
    try {
      const requestDto = PatientMapper.observationRecordToAddRequestDto(data);
      const response = await patientApi.addPatientObservationRecord(
        patientId,
        requestDto
      );
      return PatientMapper.observationRecordDtoToEntity(response);
    } catch (error) {
      throw new Error("Failed to add patient observation record");
    }
  }

  /**
   * 환자 관찰 일지 수정
   */
  async updatePatientObservationRecord(
    recordId: number,
    data: ObservationRecord
  ): Promise<ObservationRecord> {
    try {
      const requestDto =
        PatientMapper.observationRecordToUpdateRequestDto(data);
      const response = await patientApi.updatePatientObservationRecord(
        recordId,
        requestDto
      );
      const updatedData = {
        ...data,
        content: response.content,
      } satisfies ObservationRecord;
      return updatedData;
    } catch (error) {
      throw new Error("Failed to update patient observation record");
    }
  }

  /**
   * 환자 관찰 일지 삭제
   */
  async deletePatientObservationRecord(recordId: number): Promise<void> {
    try {
      await patientApi.deletePatientObservationRecord(recordId);
    } catch (error) {
      throw new Error("Failed to delete patient observation record");
    }
  }

  /**
   * 환자 통계 조회
   */
  async getPatientStats(nurseId?: string): Promise<{
    totalPatients: number;
    newPatientsThisMonth: number;
    averageAge: number;
    genderDistribution: { male: number; female: number };
  }> {
    try {
      const params = nurseId ? { nurse_id: nurseId } : {};
      const response = await patientApi.getPatientStats(params);

      return {
        totalPatients: response.total_patients,
        newPatientsThisMonth: response.new_patients_this_month,
        averageAge: response.average_age,
        genderDistribution: response.gender_distribution,
      };
    } catch (error) {
      // API가 없는 경우 목업 데이터 반환
      console.warn("Patient stats API not available, using mock data");

      return {
        totalPatients: 3,
        newPatientsThisMonth: 1,
        averageAge: 68.3,
        genderDistribution: { male: 2, female: 1 },
      };
    }
  }

  /**
   * 환자 검색
   */
  async searchPatients(query: string, nurseId?: string): Promise<Patient[]> {
    try {
      const params = {
        q: query,
        ...(nurseId && { nurse_id: nurseId }),
      };

      const response = await patientApi.searchPatients(params);
      return response.map((dto) => PatientMapper.toEntity(dto));
    } catch (error) {
      // getPatients 메서드의 검색 기능 활용
      const result = await this.getPatients({ search: query, nurseId });
      return result.patients;
    }
  }

  /**
   * Mock Significant 데이터 생성
   */
  private getMockSignificantData(): PatientList[] {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const mockData = [
      {
        significantId: 1,
        senior: {
          id: 1,
          name: "김환자",
          gender: "MALE" as const,
          note: "혈당 수치가 불안정하여 주의가 필요합니다.",
          age: 65,
        },
        content:
          "혈당 수치가 200mg/dL로 높게 측정되었습니다. 식이조절과 운동이 필요합니다.",
        level: 3,
        levelText: "위험" as const,
        createdAt: today.toISOString(),
        lastHospitalVisit: "2025-01-02 09:30:00",
        nurse: {
          id: 1,
          name: "박간호사",
          email: "nurse.park@hospital.com",
          phoneNumber: "010-1234-5678",
        },
        guardian: {
          id: 1,
          name: "김아들",
          email: "kim.son@email.com",
          phoneNumber: "010-9876-5432",
        },
      },
      {
        significantId: 2,
        senior: {
          id: 2,
          name: "이할머니",
          gender: "FEMALE" as const,
          note: "관절 통증이 심해져서 약물 조정이 필요합니다.",
          age: 78,
        },
        content: "무릎 관절 통증 호소, 진통제 효과가 제한적입니다.",
        level: 2,
        levelText: "주의" as const,
        createdAt: yesterday.toISOString(),
        lastHospitalVisit: "2025-01-01 13:00:00",
        nurse: {
          id: 2,
          name: "김간호사",
          email: "nurse.kim@hospital.com",
          phoneNumber: "010-2345-6789",
        },
        guardian: {
          id: 2,
          name: "이딸",
          email: "lee.daughter@email.com",
          phoneNumber: "010-8765-4321",
        },
      },
      {
        significantId: 3,
        senior: {
          id: 3,
          name: "박할아버지",
          gender: "MALE" as const,
          note: "혈압이 안정적으로 유지되고 있습니다.",
          age: 72,
        },
        content:
          "혈압 측정 결과 정상 범위 내에서 안정적으로 유지되고 있습니다.",
        level: 1,
        levelText: "양호" as const,
        createdAt: new Date(
          today.getTime() - 2 * 24 * 60 * 60 * 1000
        ).toISOString(), // 2일 전
        lastHospitalVisit: "2024-12-30 15:00:00",
        nurse: {
          id: 3,
          name: "이간호사",
          email: "nurse.lee@hospital.com",
          phoneNumber: "010-3456-7890",
        },
        guardian: {
          id: 3,
          name: "박아들",
          email: "park.son@email.com",
          phoneNumber: "010-7654-3210",
        },
      },
    ];

    return mockData;
  }

  /**
   * Mock 오늘 복약 내역 데이터 생성 (새로운 API 응답 구조)
   */
  private getMockTodayMedicationSchedules(): TodayMedicationSchedule[] {
    const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD

    return [
      {
        schedulesId: 1,
        seniorId: 1,
        seniorName: "박할아버지",
        medicationName: "아스피린",
        medicationsId: 7,
        medicationPhotoPath: null,
        medicatedAt: null,
        medicationTime: "AFTER_BREAKFAST",
        scheduledTime: "08:30",
        medicationDate: today,
      },
      {
        schedulesId: 1,
        seniorId: 1,
        seniorName: "박할아버지",
        medicationName: "아스피린",
        medicationsId: 8,
        medicationPhotoPath: null,
        medicatedAt: null,
        medicationTime: "BEFORE_DINNER",
        scheduledTime: "18:00",
        medicationDate: today,
      },
      {
        schedulesId: 2,
        seniorId: 2,
        seniorName: "이할머니",
        medicationName: "혈압약",
        medicationsId: 9,
        medicationPhotoPath: null,
        medicatedAt: null,
        medicationTime: "BEFORE_BREAKFAST",
        scheduledTime: "07:00",
        medicationDate: today,
      },
      {
        schedulesId: 2,
        seniorId: 2,
        seniorName: "이할머니",
        medicationName: "혈압약",
        medicationsId: 10,
        medicationPhotoPath: null,
        medicatedAt: null,
        medicationTime: "AFTER_DINNER",
        scheduledTime: "19:30",
        medicationDate: today,
      },
      {
        schedulesId: 3,
        seniorId: 3,
        seniorName: "김환자",
        medicationName: "당뇨약",
        medicationsId: 11,
        medicationPhotoPath: null,
        medicatedAt: null,
        medicationTime: "BEFORE_LUNCH",
        scheduledTime: "12:00",
        medicationDate: today,
      },
      {
        schedulesId: 3,
        seniorId: 3,
        seniorName: "김환자",
        medicationName: "당뇨약",
        medicationsId: 12,
        medicationPhotoPath: null,
        medicatedAt: null,
        medicationTime: "BEDTIME",
        scheduledTime: "21:00",
        medicationDate: today,
      },
    ];
  }

  /**
   * 간호사 담당 환자들 조회 (필요없어진듯)
   */
  async getSeniorEmployees(): Promise<SeniorEmployee[]> {
    try {
      const response = await patientApi.getSeniorEmployees({
        page: 1,
        size: 99999,
      });
      return (
        response.result?.map((dto) =>
          PatientMapper.seniorEmployeeToEntity(dto)
        ) ?? []
      );
    } catch (error) {
      throw new Error("Failed to get senior employees");
    }
  }
  /**
   * 모든 환자의 최근 관찰 기록 조회
   */
  async getRecentObservationRecord(): Promise<ObservationRecords[]> {
    try {
      const response = await patientApi.getRecentObservationRecord();
      return response.map((dto) =>
        PatientMapper.observationRecordsToEntity(dto)
      );
    } catch (error) {
      console.warn("API not available, using mock data:", error);
      return this.getMockRecentObservationRecord();
    }
  }

  private getMockRecentObservationRecord(): ObservationRecords[] {
    return [
      {
        id: 1,
        senior: {
          id: 1,
          name: "김환자",
          gender: "MALE",
          note: "혈당 수치가 불안정하여 주의가 필요합니다.",
          age: 65,
        },
        content:
          "혈당 수치가 200mg/dL로 높게 측정되었습니다. 식이조절과 운동이 필요합니다.",
        level: "HIGH",
        createdAt: new Date(2025, 8, 13, 10, 0, 0),
        updatedAt: new Date(2025, 8, 13, 10, 0, 0),
        isDeleted: false,
        nurse: {
          id: 1,
          name: "박간호사",
          email: "nurse.park@hospital.com",
          phoneNumber: "010-1234-5678",
        },
        guardian: {
          id: 1,
          name: "김아들",
          email: "kim.son@email.com",
          phoneNumber: "010-9876-5432",
        },
        lastHospitalVisit: new Date(2025, 8, 13, 10, 0, 0),
      },
    ];
  }

  /**
   * 환자 메모 조회
   */
  async getPatientMemo(patientId: number): Promise<PatientMemo> {
    const response = await patientApi.getPatientMemo(patientId);
    return { patientId: response.seniorId, note: response.note };
  }

  /**
   * 환자 메모 업데이트
   */
  async updatePatientMemo(
    patientId: number,
    memo: PatientMemo
  ): Promise<PatientMemo> {
    const response = await patientApi.updatePatientMemo(patientId, {
      note: memo.note,
    });
    return { patientId: response.seniorId, note: response.note };
  }
}
