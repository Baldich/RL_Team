package com.tecnocampus.LS2.protube_back.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tecnocampus.LS2.protube_back.PostgresTestSupport;
import com.tecnocampus.LS2.protube_back.domain.Comment;
import com.tecnocampus.LS2.protube_back.domain.User;
import com.tecnocampus.LS2.protube_back.domain.Video;
import com.tecnocampus.LS2.protube_back.dto.RegistrationResponse;
import com.tecnocampus.LS2.protube_back.repository.CommentLikeRepository;
import com.tecnocampus.LS2.protube_back.repository.CommentRepository;
import com.tecnocampus.LS2.protube_back.repository.UserRepository;
import com.tecnocampus.LS2.protube_back.repository.VideoRepository;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {"pro_tube.load_initial_data=false", "pro_tube.store.dir=./"})
@AutoConfigureMockMvc
@Transactional
class LibraryIntegrationTest extends PostgresTestSupport {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper mapper;
    @Autowired UserRepository users;
    @Autowired VideoRepository videos;
    @Autowired EntityManager entityManager;
    @Autowired CommentRepository comments;
    @Autowired CommentLikeRepository likes;

    User viewer;
    User creator;
    Video first;
    Video second;

    @BeforeEach
    void setUp() {
        viewer = users.save(new User("library-viewer@example.com", "hash"));
        creator = new User("library-creator@example.com", "hash");
        creator.updateProfile("Creator", "", "");
        creator = users.save(creator);
        first = videos.save(new Video("Science short", "first.webp", "first.mp4", null, creator,
                "A science demo", "Education", List.of("Physics", "physics"), 10_000L));
        second = videos.save(new Video("Science talk", "second.webp", "second.mp4", null, viewer,
                "Another science demo", "Education", List.of("Physics"), 45_000L));
        videos.save(new Video("Science song", "song.webp", "song.mp4", null, creator,
                "A science song", "Music", List.of("Concert")));
        videos.incrementViewCount(first.getId());
        reload();
    }

    @Test
    void createsPrivatePlaylistsAndPersistsOrderedVideosWithoutDuplicates() throws Exception {
        mvc.perform(get("/api/playlists")).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/playlists").with(as(viewer)).contentType("application/json")
                .content("{\"name\":\"Watch later\"}")).andExpect(status().isForbidden());
        mvc.perform(post("/api/playlists").with(as(viewer)).with(csrf()).contentType("application/json")
                .content("{\"name\":\"   \"}")).andExpect(status().isBadRequest());
        var result = mvc.perform(post("/api/playlists").with(as(viewer)).with(csrf()).contentType("application/json")
                .content(mapper.writeValueAsString(java.util.Map.of("name", "  Watch later  ", "videoId", second.getId()))))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.name").value("Watch later")).andReturn();
        long id = mapper.readTree(result.getResponse().getContentAsString()).path("id").asLong();
        String path = "/api/playlists/" + id;
        String entry = path + "/videos/" + first.getId();
        reload();
        mvc.perform(get("/api/playlists").with(as(creator))).andExpect(jsonPath("$", hasSize(0)));
        mvc.perform(put(entry).with(as(creator)).with(csrf())).andExpect(status().isNotFound());
        // A rejected service operation marks the test transaction for rollback but reads/writes can still be checked.
        mvc.perform(put(entry).with(as(viewer)).with(csrf())).andExpect(status().isOk());
        reload();
        mvc.perform(put(entry).with(as(viewer)).with(csrf())).andExpect(jsonPath("$.videos", hasSize(2)));
        reload();
        mvc.perform(get("/api/playlists").with(as(viewer)))
                .andExpect(jsonPath("$[0].videos[0].title").value("Science talk"))
                .andExpect(jsonPath("$[0].videos[1].title").value("Science short"));
        mvc.perform(delete(entry).with(as(viewer)).with(csrf())).andExpect(jsonPath("$.videos", hasSize(1)));
        reload();
        mvc.perform(delete(path).with(as(viewer)).with(csrf())).andExpect(status().isNoContent());
        reload();
        mvc.perform(get("/api/playlists").with(as(viewer))).andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void managesChannelSubscriptionsWithoutExposingOtherAccounts() throws Exception {
        String path = "/api/subscriptions/" + creator.getId();
        mvc.perform(get(path)).andExpect(status().isUnauthorized());
        mvc.perform(put(path).with(as(viewer))).andExpect(status().isForbidden());
        mvc.perform(get(path).with(as(viewer))).andExpect(jsonPath("$.subscribed").value(false));
        mvc.perform(put(path).with(as(viewer)).with(csrf())).andExpect(jsonPath("$.subscribed").value(true));
        mvc.perform(put(path).with(as(viewer)).with(csrf())).andExpect(jsonPath("$.subscribed").value(true));
        reload();
        mvc.perform(get(path).with(as(viewer))).andExpect(jsonPath("$.subscribed").value(true));
        mvc.perform(get("/api/subscriptions").with(as(viewer))).andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].displayName").value("Creator"))
                .andExpect(jsonPath("$[0].email").doesNotExist());
        mvc.perform(get("/api/subscriptions").with(as(creator))).andExpect(jsonPath("$", hasSize(0)));
        mvc.perform(delete(path).with(as(viewer)).with(csrf())).andExpect(jsonPath("$.subscribed").value(false));
        mvc.perform(get(path).with(as(viewer))).andExpect(jsonPath("$.subscribed").value(false));
        mvc.perform(put(path).with(as(creator)).with(csrf())).andExpect(status().isBadRequest());
        mvc.perform(put("/api/subscriptions/" + Long.MAX_VALUE).with(as(viewer)).with(csrf()))
                .andExpect(status().isNotFound());
    }

    @Test
    void sortsSearchResultsBeforePaginationAndKeepsUnknownDurationsLast() throws Exception {
        mvc.perform(get("/api/videos").param("q", "science demo").param("sort", "MOST_VIEWED").param("size", "1"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.totalElements").value(2))
                .andExpect(jsonPath("$.totalPages").value(2)).andExpect(jsonPath("$.content[0].title").value("Science short"));
        mvc.perform(get("/api/videos").param("q", "science demo")
                        .param("sort", "MOST_VIEWED").param("size", "1").param("page", "1"))
                .andExpect(jsonPath("$.content[0].title").value("Science talk"));
        mvc.perform(get("/api/videos").param("q", "science demo").param("sort", "NEWEST"))
                .andExpect(jsonPath("$.content[0].title").value("Science talk"));
        mvc.perform(get("/api/videos").param("channelId", creator.getId().toString()))
                .andExpect(jsonPath("$.totalElements").value(2));
        mvc.perform(get("/api/videos").param("q", "science").param("sort", "LONGEST").param("size", "1"))
                .andExpect(jsonPath("$.totalElements").value(3))
                .andExpect(jsonPath("$.content[0].title").value("Science talk"));
        mvc.perform(get("/api/videos").param("q", "science").param("sort", "LONGEST").param("size", "1").param("page", "1"))
                .andExpect(jsonPath("$.content[0].title").value("Science short"));
        mvc.perform(get("/api/videos").param("q", "science").param("sort", "LONGEST").param("size", "1").param("page", "2"))
                .andExpect(jsonPath("$.content[0].title").value("Science song"));
        mvc.perform(get("/api/videos").param("q", "science").param("sort", "SHORTEST"))
                .andExpect(jsonPath("$.content[0].title").value("Science short"))
                .andExpect(jsonPath("$.content[1].title").value("Science talk"))
                .andExpect(jsonPath("$.content[2].title").value("Science song"));
        mvc.perform(get("/api/videos").param("sort", "unsupported")).andExpect(status().isBadRequest());
        mvc.perform(get("/api/videos").param("channelId", "0")).andExpect(status().isBadRequest());
    }

    @Test
    void channelAnalyticsReportOnlyTheOwnersVideoActivity() throws Exception {
        var comment = comments.save(new Comment(first, viewer, "Great talk", 1L, 0));
        likes.insertIfAbsent(first.getId(), "local-" + comment.getId(), viewer.getId());
        videos.incrementViewCount(second.getId());
        reload();

        mvc.perform(get("/api/analytics")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/analytics").with(as(creator))).andExpect(status().isOk())
                .andExpect(jsonPath("$.videos", hasSize(2)))
                .andExpect(jsonPath("$.videos[1].title").value("Science short"))
                .andExpect(jsonPath("$.videos[1].views").value(1))
                .andExpect(jsonPath("$.videos[1].comments").value(1))
                .andExpect(jsonPath("$.videos[1].likes").value(1))
                .andExpect(jsonPath("$.totalViews").value(1))
                .andExpect(jsonPath("$.totalComments").value(1))
                .andExpect(jsonPath("$.totalLikes").value(1));
    }

    private void reload() {
        entityManager.flush();
        entityManager.clear();
    }

    private static RequestPostProcessor as(User user) {
        return authentication(new UsernamePasswordAuthenticationToken(
                new RegistrationResponse(user.getId(), user.getEmail()), null, List.of()));
    }
}
