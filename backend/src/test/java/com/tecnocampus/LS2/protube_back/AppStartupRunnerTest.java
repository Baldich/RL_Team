package com.tecnocampus.LS2.protube_back;

import com.tecnocampus.LS2.protube_back.services.VideoImportService;
import com.tecnocampus.LS2.protube_back.services.VideoDurationService;
import org.junit.jupiter.api.Test;
import java.nio.file.Path;
import static org.mockito.Mockito.*;

class AppStartupRunnerTest {
    @Test
    void importIsControlledByExistingInitialDataFlag() {
        var importer = mock(VideoImportService.class);
        var durations = mock(VideoDurationService.class);
        new AppStartupRunner(importer, durations, "./", false).run(null);
        verifyNoInteractions(importer);
        verify(durations).fillMissing(Path.of("./"));
        clearInvocations(durations);
        new AppStartupRunner(importer, durations, "./", true).run(null);
        var order = inOrder(importer, durations);
        order.verify(importer).importVideos(Path.of("./"));
        order.verify(durations).fillMissing(Path.of("./"));
    }
}
