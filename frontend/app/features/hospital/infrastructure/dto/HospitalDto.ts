export interface AllSchedulesDto {
  id: number;
  nurse: {
    id: number;
    name: string;
    email: string;
    phoneNumber: string;
  };
  guardian: {
    id: number;
    name: string;
    email: string;
    phoneNumber: string;
  };
  senior: {
    id: number;
    name: string;
    gender: "MALE" | "FEMALE";
    note: string;
    age: number;
  };
  meetingTime: string;
  status: "PENDING" | "CONDUCTED" | "CANCELLED";
  title: string;
  meetingType: "withEmployee" | "withDoctor";
  content: string;
  classification: string | null;
  hospitalName: string | null;
  doctorName: string | null;
  startedAt: string;
  endedAt: string;
}

export type AllSchedulesResponseDto = AllSchedulesDto[];
