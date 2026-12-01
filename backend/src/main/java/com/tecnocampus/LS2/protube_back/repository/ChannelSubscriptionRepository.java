package com.tecnocampus.LS2.protube_back.repository;

import com.tecnocampus.LS2.protube_back.domain.ChannelSubscription;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ChannelSubscriptionRepository extends JpaRepository<ChannelSubscription, Long> {
    @EntityGraph(attributePaths = "channel")
    List<ChannelSubscription> findBySubscriber_IdOrderByIdDesc(long subscriberId);

    boolean existsBySubscriber_IdAndChannel_Id(long subscriberId, long channelId);

    @Modifying
    @Query(value = """
            insert into channel_subscriptions (subscriber_id, channel_id)
            values (:subscriberId, :channelId)
            on conflict (subscriber_id, channel_id) do nothing
            """, nativeQuery = true)
    void subscribe(long subscriberId, long channelId);

    @Modifying
    @Query("delete from ChannelSubscription s where s.subscriber.id = :subscriberId and s.channel.id = :channelId")
    void unsubscribe(long subscriberId, long channelId);
}
