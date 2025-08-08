export interface Hospital {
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

export interface CreateHospitalRequest {
  patientName: string;
  hospital: string;
  department: string;
  doctor: string;
  dateTime: string;
  status: "위험" | "주의" | "양호";
  note?: string;
}

export interface UpdateHospitalRequest {
  id: string;
  patientName?: string;
  hospital?: string;
  department?: string;
  doctor?: string;
  dateTime?: string;
  status?: "위험" | "주의" | "양호";
  note?: string;
}
