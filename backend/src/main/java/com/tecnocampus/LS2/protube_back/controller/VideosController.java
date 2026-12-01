package com.tecnocampus.LS2.protube_back.controller;

import com.tecnocampus.LS2.protube_back.dto.ApiError;
import com.tecnocampus.LS2.protube_back.dto.RegistrationResponse;
import com.tecnocampus.LS2.protube_back.dto.VideoCommentRequest;
import com.tecnocampus.LS2.protube_back.dto.VideoCommentResponse;
import com.tecnocampus.LS2.protube_back.dto.VideoDetailResponse;
import com.tecnocampus.LS2.protube_back.dto.VideoMetadataResponse;
import com.tecnocampus.LS2.protube_back.dto.VideoPageResponse;
import com.tecnocampus.LS2.protube_back.dto.VideoUpdateRequest;
import com.tecnocampus.LS2.protube_back.dto.VideoSort;
import com.tecnocampus.LS2.protube_back.services.VideoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/videos")
public class VideosController {
    private final VideoService videos;
    public VideosController(VideoService videos) { this.videos = videos; }

    @GetMapping
    public VideoPageResponse getFilteredVideos(@RequestParam(defaultValue = "0") int page,
                                               @RequestParam(defaultValue = "12") int size,
                                               @RequestParam(defaultValue = "") String q,
                                               @RequestParam(defaultValue = "") String category,
                                               @RequestParam(defaultValue = "") String tag,
                                               @RequestParam(defaultValue = "RELEVANCE") VideoSort sort,
                                               @RequestParam(required = false) Long channelId) {
        if (category.length() > 120 || tag.length() > 50 || category.indexOf(0) >= 0 || tag.indexOf(0) >= 0
                || (channelId != null && channelId < 1)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid video filters.");
        }
        if (category.isBlank() && tag.isBlank() && sort == VideoSort.RELEVANCE && channelId == null) {
            return getVideos(page, size, q);
        }
        validateSearch(page, size, q);
        return videos.getFilteredVideos(q, category, tag, sort, channelId, page, size);
    }

    public VideoPageResponse getVideos(int page, int size, String q) {
        validateSearch(page, size, q);
        return q == null || q.isBlank()
                ? videos.getVideos(page, size)
                : videos.getVideos(q, page, size);
    }

    private static void validateSearch(int page, int size, String q) {
        if (page < 0 || size < 1 || size > 100) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Page must be nonnegative and size between 1 and 100.");
        }
        if (q != null && (q.length() > 200 || q.indexOf(0) >= 0)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Search query must contain at most 200 characters.");
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<VideoDetailResponse> getVideo(@PathVariable long id,
            @AuthenticationPrincipal RegistrationResponse user) {
        var detail = user == null ? videos.getVideoDetails(id) : videos.getVideoDetails(id, user.id());
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(detail);
    }

    @PutMapping("/{id}")
    public VideoMetadataResponse updateMetadata(@PathVariable long id,
                                                 @AuthenticationPrincipal RegistrationResponse user,
                                                 @Valid @RequestBody VideoUpdateRequest request) {
        if (user == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Please log in to edit videos.");
        return videos.updateMetadata(id, user.id(), request);
    }

    @PostMapping("/{id}/comments")
    public ResponseEntity<VideoCommentResponse> addComment(@PathVariable long id,
                                                         Authentication authentication,
                                                         @Valid @RequestBody VideoCommentRequest request) {
        if (authentication == null || !(authentication.getPrincipal() instanceof RegistrationResponse user)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Please log in to comment.");
        }
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(videos.addComment(id, user.id(), request.text()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiError> invalidComment(MethodArgumentNotValidException exception) {
        Map<String, String> errors = new LinkedHashMap<>();
        exception.getBindingResult().getFieldErrors().forEach(error ->
                errors.putIfAbsent(error.getField(), error.getDefaultMessage()));
        return ResponseEntity.badRequest().body(new ApiError("Check the comment text.", errors));
    }
}
