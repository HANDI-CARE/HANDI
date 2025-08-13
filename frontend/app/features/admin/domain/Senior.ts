export type SeniorGender = "MALE" | "FEMALE";

export interface Senior {
  id: number;
  organizationId: number;
  organizationName: string;
  name: string;
  birthDate: Date;
  gender: SeniorGender;
  admissionDate: Date;
  dischargeDate: Date;
  note: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  age: number;
}
