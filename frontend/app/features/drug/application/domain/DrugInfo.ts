export interface DrugInfo {
  productName: string;
  extraInfo: string;
  dosage: string;
  manufacturer: string;
  appearance: string;
  dosageForm: string;
  description: {
    상세: {
      [key: string]: string;
    };
    키워드: {
      [key: string]: string;
    };
  } | null;
  image: string;
  category: string;
  formCodeName: string;
  thicknessMm: string;
  similarity_score: number;
}
