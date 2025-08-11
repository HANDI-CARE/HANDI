export interface PatientDocument {
  id: number;
  patientId: number;
  patientName: string;
  name: string;
  originalPhotoPaths: string;
  imageUrls: string[];
  uploadedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface PatientDocumentList {
  data: PatientDocument[];
  pageInfo: {
    page: number;
    size: number;
    totalElements: number;
    totalPages: number;
    first: boolean;
    last: boolean;
    hasNext: boolean;
    hasPrevious: boolean;
    empty: boolean;
  };
}
