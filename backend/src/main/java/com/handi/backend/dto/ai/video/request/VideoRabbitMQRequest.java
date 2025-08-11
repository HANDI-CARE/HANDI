package com.handi.backend.dto.ai.video.request;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class VideoRabbitMQRequest {
    private String type;
    private VideoSummaryRequest data;
}
