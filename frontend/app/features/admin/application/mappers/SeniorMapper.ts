import type { Senior } from "../../domain/Senior";
import type { SeniorDto } from "../../infrastructure/dto/AdminDto";

export class SeniorMapper {
  static toEntity(dto: SeniorDto): Senior {
    return {
      id: dto.id,
      organizationId: dto.organizationId,
      organizationName: dto.organizationName,
      name: dto.name,
      birthDate: new Date(dto.birthDate),
      gender: dto.gender,
      admissionDate: new Date(dto.admissionDate),
      dischargeDate: new Date(dto.dischargeDate),
      note: dto.note,
      isActive: dto.isActive,
      createdAt: new Date(dto.createdAt),
      updatedAt: new Date(dto.updatedAt),
      age: dto.age,
    };
  }

  static toEntityList(dtos: SeniorDto[]): Senior[] {
    return dtos.map((d) => this.toEntity(d));
  }
}
