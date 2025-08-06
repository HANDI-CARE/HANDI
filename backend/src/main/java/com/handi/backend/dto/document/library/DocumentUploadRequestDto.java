package com.handi.backend.dto.document.library;

import com.handi.backend.dto.ai.document.WordBox;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class DocumentUploadRequestDto {
    private String fileName;
    private MultipartFile file;
//    private List<WordBox> word_boxes;
}
