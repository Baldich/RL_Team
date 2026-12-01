package com.tecnocampus.LS2.protube_back.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "playlist_entries", uniqueConstraints = @UniqueConstraint(
        name = "uk_playlist_video", columnNames = {"playlist_id", "video_id"}))
public class PlaylistEntry {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "playlist_id", nullable = false)
    private Playlist playlist;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "video_id", nullable = false)
    private Video video;

    protected PlaylistEntry() {}

    PlaylistEntry(Playlist playlist, Video video) {
        this.playlist = playlist;
        this.video = video;
    }

    public Video getVideo() { return video; }
}
