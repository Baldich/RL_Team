package com.tecnocampus.LS2.protube_back.dto;

import java.util.List;

public record PlaylistResponse(long id, String name, List<VideoSummaryResponse> videos) {}
