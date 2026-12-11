package com.tecnocampus.LS2.protube_back.dto;

import com.tecnocampus.LS2.protube_back.domain.Video;

public record VideoSummaryResponse(Long id, String title, String thumbnailPath) {
    public static VideoSummaryResponse from(Video video) {
        return new VideoSummaryResponse(video.getId(), video.getTitle(), video.getThumbnailPath());
    }
}
