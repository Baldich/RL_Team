package com.tecnocampus.LS2.protube_back.services;

import com.tecnocampus.LS2.protube_back.domain.Playlist;
import com.tecnocampus.LS2.protube_back.domain.Video;
import com.tecnocampus.LS2.protube_back.dto.PlaylistRequest;
import com.tecnocampus.LS2.protube_back.dto.PlaylistResponse;
import com.tecnocampus.LS2.protube_back.dto.VideoSummaryResponse;
import com.tecnocampus.LS2.protube_back.repository.PlaylistRepository;
import com.tecnocampus.LS2.protube_back.repository.UserRepository;
import com.tecnocampus.LS2.protube_back.repository.VideoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@Transactional
public class PlaylistService {
    private final PlaylistRepository playlists;
    private final UserRepository users;
    private final VideoRepository videos;

    public PlaylistService(PlaylistRepository playlists, UserRepository users, VideoRepository videos) {
        this.playlists = playlists;
        this.users = users;
        this.videos = videos;
    }

    @Transactional(readOnly = true)
    public List<PlaylistResponse> list(long ownerId) {
        return playlists.findByOwner_IdOrderByIdDesc(ownerId).stream().map(PlaylistService::response).toList();
    }

    public PlaylistResponse create(long ownerId, PlaylistRequest request) {
        var owner = users.findById(ownerId).orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        var playlist = new Playlist(owner, request.name());
        if (request.videoId() != null) playlist.addVideo(findVideo(request.videoId()));
        return response(playlists.save(playlist));
    }

    public PlaylistResponse addVideo(long ownerId, long playlistId, long videoId) {
        var playlist = findOwned(ownerId, playlistId);
        playlist.addVideo(findVideo(videoId));
        return response(playlist);
    }

    public PlaylistResponse removeVideo(long ownerId, long playlistId, long videoId) {
        var playlist = findOwned(ownerId, playlistId);
        playlist.removeVideo(videoId);
        return response(playlist);
    }

    public void delete(long ownerId, long playlistId) {
        playlists.delete(findOwned(ownerId, playlistId));
    }

    private Playlist findOwned(long ownerId, long playlistId) {
        return playlists.findOwnedForUpdate(playlistId, ownerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Playlist not found."));
    }

    private Video findVideo(long videoId) {
        return videos.findById(videoId).orElseThrow(() -> new VideoNotFoundException(videoId));
    }

    private static PlaylistResponse response(Playlist playlist) {
        return new PlaylistResponse(playlist.getId(), playlist.getName(),
                playlist.getVideos().stream().map(VideoSummaryResponse::from).toList());
    }
}
