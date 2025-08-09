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
