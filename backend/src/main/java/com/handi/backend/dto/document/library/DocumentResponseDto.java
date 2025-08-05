package com.handi.backend.dto.document.library;


import com.handi.backend.dto.senior.significant.Senior;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class DocumentResponseDto {
    private Integer documentId;

    private Senior senior;

    private String documentName;

    private String originalPhotoPaths;

    private String uploadedAt;
}
