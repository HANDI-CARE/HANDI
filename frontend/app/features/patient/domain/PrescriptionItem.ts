export interface PrescriptionItem {
  id: number;
  seniorId: number;
  seniorName: string;
  medicationName: string;
  startDate: Date;
  endDate: Date;
  description: {
    [key: string]: string[];
  };
  medicationTimes: string[];
  createdAt: Date;
  updatedAt: Date;
}
