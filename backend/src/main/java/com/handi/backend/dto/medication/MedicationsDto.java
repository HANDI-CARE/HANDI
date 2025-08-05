package com.handi.backend.dto.medication;

import com.handi.backend.entity.MedicationSchedules;
import com.handi.backend.enums.MedicationTime;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class MedicationsDto {

   private Integer id;
   private String medicationPhotoPath;
   private String medicatedAt;
   private MedicationTime medicationTime;
   private String medicationDate;

}
