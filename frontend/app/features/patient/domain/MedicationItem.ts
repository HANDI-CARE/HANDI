export interface MedicationItem {
  name: string;
  startDate: Date;
  endDate: Date;
  createdAt: Date;
  /**
   * 복약 주의사항.
   *
   * 이미지 인식이 진행 중이어서 아직 정보가 등록되지 않았을 때는 `null`.
   */
  description: string | null;

  /**
   * 약물 정보.
   *
   * 이미지 인식이 진행 중이어서 아직 정보가 등록되지 않았을 때는 `null`.
   */
  info: string | null;
  schedule: MedicationScheduleTime[];
  takenSchedules: MedicationScheduleTime[];
}

export type MedicationScheduleTime =
  | "BEFORE_BREAKFAST"
  | "AFTER_BREAKFAST"
  | "BEFORE_LUNCH"
  | "AFTER_LUNCH"
  | "BEFORE_DINNER"
  | "AFTER_DINNER"
  | "BEDTIME";
