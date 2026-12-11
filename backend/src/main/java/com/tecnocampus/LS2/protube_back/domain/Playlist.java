package com.tecnocampus.LS2.protube_back.domain;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "playlists", indexes = @Index(name = "ix_playlists_owner", columnList = "owner_id"))
public class Playlist {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "owner_id", nullable = false)
    private User owner;

    @Column(nullable = false, length = 100)
    private String name;

    @OneToMany(mappedBy = "playlist", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("id ASC")
    private List<PlaylistEntry> entries = new ArrayList<>();

    protected Playlist() {}

    public Playlist(User owner, String name) {
        this.owner = owner;
        this.name = name;
    }

    public Long getId() { return id; }
    public String getName() { return name; }

    public List<Video> getVideos() {
        return entries.stream().map(PlaylistEntry::getVideo).toList();
    }

    public void addVideo(Video video) {
        if (entries.stream().noneMatch(entry -> entry.getVideo().getId().equals(video.getId()))) {
            entries.add(new PlaylistEntry(this, video));
        }
    }

    public void removeVideo(long videoId) {
        entries.removeIf(entry -> entry.getVideo().getId() == videoId);
    }
}
