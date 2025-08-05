package com.handi.backend.dto.medication;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.web.multipart.MultipartFile;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class MedicationUploadRequestDto {
    private Integer seniorId;

    private MultipartFile multipartFile;
}
