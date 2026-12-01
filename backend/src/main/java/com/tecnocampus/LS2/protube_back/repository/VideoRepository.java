package com.tecnocampus.LS2.protube_back.repository;

import com.tecnocampus.LS2.protube_back.domain.Video;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

public interface VideoRepository extends JpaRepository<Video, Long> {
    String SEARCH_DOCUMENT = "to_tsvector('simple', coalesce(v.title, '') || ' ' || coalesce(v.description, ''))";
    String SEARCH_QUERY = "websearch_to_tsquery('simple', :query)";
    String RANKED_DOCUMENT = "setweight(to_tsvector('simple', coalesce(v.title, '')), 'A')"
            + " || setweight(to_tsvector('simple', coalesce(v.description, '')), 'D')";
    String FILTERS = " from videos v where (:query = '' or " + SEARCH_DOCUMENT + " @@ " + SEARCH_QUERY + ")"
            + " and (:category = '' or lower(v.category) = lower(:category))"
            + " and (:tag = '' or exists (select 1 from video_tags t"
            + " where t.video_id = v.id and lower(t.tag) = lower(:tag)))"
            + " and (:channelId = 0 or v.owner_id = :channelId)";
    boolean existsBySourceId(Long sourceId);
    List<Video> findByOwner_IdOrderByIdDesc(Long ownerId);

    @Modifying
    @Transactional
    @Query("update Video v set v.viewCount = v.viewCount + 1 where v.id = :videoId")
    int incrementViewCount(@Param("videoId") long videoId);

    default Page<Video> search(String query, Pageable pageable) {
        return searchFiltered(query, "", "", "RELEVANCE", 0, pageable);
    }

    @Query(value = "select v.*" + FILTERS
            + " order by case when :sort = 'MOST_VIEWED' then v.view_count end desc,"
            + " case when :sort = 'RELEVANCE' and :query <> '' then ts_rank("
            + RANKED_DOCUMENT + ", " + SEARCH_QUERY + ") end desc, v.id desc",
            countQuery = "select count(*)" + FILTERS, nativeQuery = true)
    Page<Video> searchFiltered(String query, String category, String tag, String sort, long channelId, Pageable pageable);
}
