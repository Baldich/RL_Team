package com.tecnocampus.LS2.protube_back.controller;

import com.tecnocampus.LS2.protube_back.dto.PlaylistRequest;
import com.tecnocampus.LS2.protube_back.dto.PlaylistResponse;
import com.tecnocampus.LS2.protube_back.dto.RegistrationResponse;
import com.tecnocampus.LS2.protube_back.services.PlaylistService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/playlists")
public class PlaylistController {
    private final PlaylistService playlists;

    public PlaylistController(PlaylistService playlists) {
        this.playlists = playlists;
    }

    @GetMapping
    public List<PlaylistResponse> list(@AuthenticationPrincipal RegistrationResponse user) {
        return playlists.list(user.id());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PlaylistResponse create(@AuthenticationPrincipal RegistrationResponse user, @Valid @RequestBody PlaylistRequest request) {
        return playlists.create(user.id(), request);
    }

    @PutMapping("/{id}/videos/{videoId}")
    public PlaylistResponse addVideo(@AuthenticationPrincipal RegistrationResponse user, @PathVariable long id,
                                     @PathVariable long videoId) {
        return playlists.addVideo(user.id(), id, videoId);
    }

    @DeleteMapping("/{id}/videos/{videoId}")
    public PlaylistResponse removeVideo(@AuthenticationPrincipal RegistrationResponse user, @PathVariable long id,
                                        @PathVariable long videoId) {
        return playlists.removeVideo(user.id(), id, videoId);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal RegistrationResponse user, @PathVariable long id) {
        playlists.delete(user.id(), id);
    }
}
