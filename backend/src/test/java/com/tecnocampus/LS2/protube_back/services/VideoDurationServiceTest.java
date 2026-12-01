package com.tecnocampus.LS2.protube_back.services;

import com.tecnocampus.LS2.protube_back.repository.VideoRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

import static org.mockito.Mockito.*;

class VideoDurationServiceTest {
    @TempDir Path store;

    @Test
    void fillsExistingDurationsAndSkipsMissingUnsafeOrUnreadableFiles() throws Exception {
        var videos = mock(VideoRepository.class);
        var processor = mock(VideoProcessor.class);
        Path legacy = Files.createFile(store.resolve("legacy.mp4"));
        Path corrupt = Files.createFile(store.resolve("corrupt.mp4"));
        var missingDurations = List.of(
                video(1L, "../outside.mp4"), video(2L, "missing.mp4"),
                video(3L, "corrupt.mp4"), video(4L, "legacy.mp4"));
        when(videos.findByDurationMillisIsNull()).thenReturn(missingDurations);
        when(processor.readDuration(corrupt)).thenThrow(new IOException());
        when(processor.readDuration(legacy)).thenReturn(2175L);

        new VideoDurationService(videos, processor).fillMissing(store);

        verify(videos).findByDurationMillisIsNull();
        verify(videos).recordMissingDuration(4L, 2175L);
        verifyNoMoreInteractions(videos);
        verify(processor).readDuration(corrupt);
        verify(processor).readDuration(legacy);
        verifyNoMoreInteractions(processor);
    }

    private static VideoRepository.VideoFile video(long id, String path) {
        var video = mock(VideoRepository.VideoFile.class);
        when(video.getId()).thenReturn(id);
        when(video.getVideoPath()).thenReturn(path);
        return video;
    }
}
