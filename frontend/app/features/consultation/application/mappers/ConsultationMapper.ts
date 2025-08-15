import type { 
  RegisterEmployeeScheduleRequest,
  EmployeeScheduleResponse 
} from "../../domain/Consultation";
import type { 
  RegisterEmployeeScheduleRequestDto,
  EmployeeScheduleResponseDto 
} from "../../infrastructure/dto/ConsultationDto";
import { formatDateTime, parseDateTime } from "../../../../shared/utils/dateUtils";

export class ConsultationMapper {
  static toEntity(dto: RegisterEmployeeScheduleRequestDto): RegisterEmployeeScheduleRequest {
    return {
      checkedTime: dto.checkedTime.map((time) => parseDateTime(time)),
    };
  }

  static toDto(entity: RegisterEmployeeScheduleRequest): RegisterEmployeeScheduleRequestDto {
    return {
      checkedTime: entity.checkedTime.map((time) => formatDateTime(time)),
    };
  }

  // 간호사가 선택한 상담 일정 응답 DTO를 domain으로 변환
  static toEmployeeScheduleEntity(dto: EmployeeScheduleResponseDto): EmployeeScheduleResponse {
    return {
      checkedTime: dto.checkedTime.map((time) => parseDateTime(time)),
    };
  }

  // 간호사가 선택한 상담 일정 domain을 DTO로 변환
  static toEmployeeScheduleDto(entity: EmployeeScheduleResponse): EmployeeScheduleResponseDto {
    return {
      checkedTime: entity.checkedTime.map((time) => formatDateTime(time)),
    };
  }
}