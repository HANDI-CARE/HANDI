export interface HospitalDto {
  id: number;
  seniorId: number;
  patientName: string;
  hospitalName: string;
  department: string;
  appointmentTime: string;
  status: "SCHEDULED" | "COMPLETED" | "CANCELLED";
  note?: string;
  doctorName?: string;
}

export interface HospitalTypeDto {
  id: string;
  patientName: string;
  hospital: string;
  department: string;
  doctor: string;
  dateTime: string;
  status: "위험" | "주의" | "양호";
  note?: string;
}

export interface CreateHospitalRequestDto {
  patientName: string;
  hospital: string;
  department: string;
  doctor: string;
  dateTime: string;
  status: "위험" | "주의" | "양호";
  note?: string;
}

export interface UpdateHospitalRequestDto {
  id: string;
  patientName?: string;
  hospital?: string;
  department?: string;
  doctor?: string;
  dateTime?: string;
  status?: "위험" | "주의" | "양호";
  note?: string;
}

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

export interface AllSchedulesResponseDto {
  allHospital: AllSchedulesDto[];
}
