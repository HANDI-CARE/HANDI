/**
 * 환자 활력 징후.
 */
export interface VitalSign {
  id: number;
  seniorId: number;
  seniorName: string;
  systolic?: number;
  diastolic?: number;
  bloodGlucose?: number;
  temperature?: number;
  height: number;
  weight: number;
  updateAt: Date;
  createdAt: Date;
  updatedAt: Date;
}
