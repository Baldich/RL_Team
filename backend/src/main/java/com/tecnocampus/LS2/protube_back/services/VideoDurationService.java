package com.tecnocampus.LS2.protube_back.services;

import com.tecnocampus.LS2.protube_back.repository.VideoRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.InvalidPathException;
import java.nio.file.LinkOption;
import java.nio.file.Path;

@Service
public class VideoDurationService {
    private static final Logger LOG = LoggerFactory.getLogger(VideoDurationService.class);
    private final VideoRepository videos;
    private final VideoProcessor processor;

    public VideoDurationService(VideoRepository videos, VideoProcessor processor) {
        this.videos = videos;
        this.processor = processor;
    }

    public void fillMissing(Path store) {
        Path root = store.toAbsolutePath().normalize();
        for (var video : videos.findByDurationMillisIsNull()) {
            if (Thread.currentThread().isInterrupted()) break;
            Long duration = readDuration(root, video);
            if (duration != null) videos.recordMissingDuration(video.getId(), duration);
        }
    }

    private Long readDuration(Path root, VideoRepository.VideoFile video) {
        try {
            Path file = root.resolve(video.getVideoPath()).normalize();
            if (!root.equals(file.getParent()) || !Files.isRegularFile(file, LinkOption.NOFOLLOW_LINKS)) return null;
            return processor.readDuration(file);
        } catch (IOException | InvalidPathException | UploadException exception) {
            LOG.warn("Unable to read duration for video {}.", video.getId());
            return null;
        }
    }
}
