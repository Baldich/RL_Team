package com.tecnocampus.LS2.protube_back.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Pattern;

public record PlaylistRequest(
        @NotBlank @Size(max = 100) @Pattern(regexp = "[^\\x00]*") String name,
        @Positive Long videoId) {
    public PlaylistRequest {
        if (name != null) name = name.strip();
    }
}
