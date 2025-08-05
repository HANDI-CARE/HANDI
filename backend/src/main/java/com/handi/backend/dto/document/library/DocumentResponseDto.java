package com.handi.backend.dto.document.library;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.handi.backend.entity.Seniors;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class DocumentResponseDto {
    private Integer id;

    private Integer SeniorId;

    private String documentName;

    private String originalPhotoPaths;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime uploadedAt;

    @Schema(description = "파일 확장자", example = "pdf")
    private String fileExtension;
}
